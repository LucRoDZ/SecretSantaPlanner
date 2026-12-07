import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { apiCreateGroup, apiJoin, apiRegister, en, register, STRONG_PASSWORD, uniquePseudo } from "./helpers";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
// Light only since phase 7 (D41): the dark scheme is gone.
const SCHEMES = ["light"] as const;

async function expectNoViolations(page: Page, label: string) {
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    // Let transitions (sheet slide, theme switch) settle before measuring colours.
    await page.waitForTimeout(500);
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const summary = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
    expect(summary, `${label} (${scheme})`).toEqual([]);
  }
}

test("public screens have no violation", async ({ page }) => {
  for (const [url, ready] of [
    ["/", "main"],
    ["/login", "main"],
    ["/register", "main"],
    ["/privacy", "main"],
    ["/join/ZZZZZZZZZZ", "main"],
  ] as const) {
    await page.goto(url);
    await expect(page.locator(ready).first()).toBeVisible();
    await expectNoViolations(page, url);
  }
});

test("account screens: empty list, new group, settings", async ({ page }) => {
  await register(page, uniquePseudo("ax"));
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await expectNoViolations(page, "/groups empty");
  await page.goto("/groups/new");
  await expect(page.getByLabel(en.groupForm.nameLabel)).toBeVisible();
  await expectNoViolations(page, "/groups/new");
  await page.goto("/settings");
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await expectNoViolations(page, "/settings");
});

test("group screens: waiting room, settings, join, leave sheet, gift, card, after opening", async ({
  browser,
  playwright,
  baseURL,
}) => {
  const base = baseURL!;
  const admin = await apiRegister(playwright, base, uniquePseudo("aa"));
  const { code } = await apiCreateGroup(admin, "Axe club");

  // A signed-in visitor joins, sees the waiting room as a member and opens the leave sheet.
  const adminCtx = await browser.newContext();
  const ap = await adminCtx.newPage();
  const adminPseudo = uniquePseudo("ab");
  await register(ap, adminPseudo);
  await ap.goto(`/join/${code}`);
  await expectNoViolations(ap, "join (signed in)");
  await ap.getByRole("button", { name: en.join.submit }).click();
  await expect(ap).toHaveURL(/\/groups\/[0-9a-f-]{36}$/);
  await expect(ap.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await expectNoViolations(ap, "waiting room (member)");
  await ap.getByRole("button", { name: en.waitingRoom.leave }).click();
  await expect(ap.getByRole("dialog")).toBeVisible();
  await expectNoViolations(ap, "leave sheet");

  // Admin-side screens through a browser logged in as the group admin.
  const adminPage = await (await browser.newContext()).newPage();
  const adminUser = uniquePseudo("ac");
  await register(adminPage, adminUser);
  const res = await adminPage.request.post("/api/groups", {
    data: { name: "Admin club" },
    headers: { "X-Requested-With": "fetch" },
  });
  const created = await res.json();
  const id2 = created.id as string;
  const code2 = created.invite_code as string;
  await adminPage.goto(`/groups/${id2}`);
  await expect(adminPage.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await expectNoViolations(adminPage, "/groups with a group");
  await expectNoViolations(adminPage, "waiting room (admin)");
  await adminPage.goto(`/groups/${id2}/settings`);
  await expect(adminPage.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await expectNoViolations(adminPage, "group settings");

  // Two more members join, then the draw: gift scene, card, after opening.
  for (const n of ["ad", "ae"]) {
    const c = await apiRegister(playwright, base, uniquePseudo(n));
    await apiJoin(c, code2, uniquePseudo(n));
  }
  await adminPage.goto(`/groups/${id2}`);
  await adminPage.getByRole("button", { name: en.draw.start }).click();
  await adminPage.getByRole("dialog").getByRole("button", { name: en.draw.confirm }).click();
  await expect(adminPage).toHaveURL(/\/reveal$/);
  await expectNoViolations(adminPage, "gift scene");
  await adminPage.getByRole("button", { name: en.reveal.tapToOpen }).click();
  await expect(adminPage.getByRole("heading", { level: 2 })).toBeVisible();
  await expectNoViolations(adminPage, "gift card");
  await adminPage.getByRole("button", { name: en.reveal.gotIt }).click();
  await expect(adminPage).toHaveURL(/\/groups\/[0-9a-f-]{36}$/);
  await expect(adminPage.getByRole("link", { name: en.draw.seeAgain })).toBeVisible();
  await expectNoViolations(adminPage, "after opening");
});

test("keyboard only: register then create a group, focus always visible", async ({ page }) => {
  /** The focused element, or a wrapper that shows focus-within, draws a ring only while focused: an
   * outline, or a box-shadow that differs from the one it has unfocused (a permanent shadow does not count). */
  const focusVisible = async (step: string) => {
    const result = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const chain: Element[] = [];
      for (let n: Element | null = el; n && n !== document.body && n.matches(":focus-within"); n = n.parentElement) {
        chain.push(n);
      }
      const focused = chain.map((n) => {
        const s = getComputedStyle(n);
        return { outline: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0, shadow: s.boxShadow };
      });
      let visible = focused.some((f) => f.outline);
      if (!visible && focused.some((f) => f.shadow !== "none")) {
        // Shadow only: it counts if it is not there at rest (a permanent shadow is no focus ring).
        el.blur();
        const resting = chain.map((n) => getComputedStyle(n).boxShadow);
        el.focus(); // after keyboard navigation, programmatic focus still matches :focus-visible
        visible = focused.some((f, i) => f.shadow !== "none" && f.shadow !== resting[i]);
      }
      // Chromium's native calendar button inside a date field is a tab stop whose focus ring the browser
      // draws itself; the host input then reports no :focus at all.
      const nativePicker = (el as HTMLInputElement).type === "date" && !el.matches(":focus");
      return { visible: visible || nativePicker, tag: el.tagName, id: el.id };
    });
    expect(result, `${step}: something has focus`).not.toBeNull();
    expect(result!.visible, `${step}: focus ring on ${JSON.stringify(result)}`).toBe(true);
  };

  /** Presses Tab until the locator has focus, checking the ring at each stop. */
  const tabTo = async (target: Locator, step: string) => {
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
      await focusVisible(`${step} #${i}`);
      if (await target.evaluate((el) => el === document.activeElement)) return;
    }
    throw new Error(`${step}: never reached`);
  };

  const pseudo = uniquePseudo("ak");
  await page.goto("/register");
  await expect(page.getByLabel(en.auth.pseudoLabel)).toBeVisible();
  await tabTo(page.getByLabel(en.auth.pseudoLabel), "pseudo");
  await page.keyboard.type(pseudo);
  await tabTo(page.getByLabel(en.auth.passwordLabel, { exact: true }), "password");
  await page.keyboard.type(STRONG_PASSWORD);
  await tabTo(page.getByLabel(en.auth.passwordConfirmLabel), "confirm");
  await page.keyboard.type(STRONG_PASSWORD);
  await page.keyboard.press("Shift+Tab");
  await focusVisible("shift-tab back");
  await tabTo(page.getByRole("button", { name: en.register.submit }), "submit");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/groups$/);

  await tabTo(page.getByLabel(en.groups.newGroup), "new group");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/groups\/new$/);
  await page.getByLabel(en.groupForm.nameLabel).focus();
  await focusVisible("group name");
  await page.keyboard.type("Keyboard club");
  await tabTo(page.getByRole("button", { name: en.create.continue }), "continue");
  await page.keyboard.press("Enter");
  await tabTo(page.getByRole("button", { name: en.groups.newSubmit }), "create");
  await page.keyboard.press("Space");
  await expect(page).toHaveURL(/\/groups\/[0-9a-f-]{36}\/invite$/);
});
