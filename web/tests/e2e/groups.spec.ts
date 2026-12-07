import { expect, test, type Browser, type Page } from "@playwright/test";
import { createGroupViaUi, en, logIn, register, STRONG_PASSWORD, uniquePseudo } from "./helpers";

async function newUser(browser: Browser, prefix: string) {
  const page = await (await browser.newContext()).newPage();
  const pseudo = uniquePseudo(prefix);
  await register(page, pseudo);
  return { page, pseudo };
}

/** Reads the invite code through the API with the page's session (admin only). */
async function inviteCode(page: Page, groupId: string): Promise<string> {
  const res = await page.request.get(`/api/groups/${groupId}`);
  expect(res.ok()).toBe(true);
  const code = (await res.json()).invite_code as string;
  expect(code).toBeTruthy();
  return code;
}

async function joinWithLink(page: Page, code: string) {
  await page.goto(`/join/${code}`);
  await page.getByRole("button", { name: en.join.submit }).click();
  await expect(page).toHaveURL(/\/groups\/[0-9a-f-]{36}$/);
}

function participants(page: Page) {
  return page.getByRole("heading", { name: en.waitingRoom.participants }).locator("..");
}

test("groups: create, invite, join, leave, remove, regenerate, privacy", async ({ browser }) => {
  // A creates a group through the steps, lands on the "ready" screen, then in the waiting room.
  const a = await newUser(browser, "ga");
  const groupId = await createGroupViaUi(a.page, "Flat 4B");
  await expect(a.page.getByRole("heading", { name: en.invite.title })).toBeVisible();
  await a.page.getByRole("link", { name: en.invite.seeGroup }).click();
  await expect(a.page).toHaveURL(new RegExp(`/groups/${groupId}$`));
  await expect(a.page.getByRole("heading", { name: "Flat 4B" })).toBeVisible();
  const code = await inviteCode(a.page, groupId);

  // B opens the link as a visitor, creates an account from it and comes back to the link.
  const bPage = await (await browser.newContext()).newPage();
  const bPseudo = uniquePseudo("gb");
  await bPage.goto(`/join/${code}`);
  await expect(bPage.getByText("Flat 4B")).toBeVisible();
  await bPage.getByRole("link", { name: en.join.createAccount }).click();
  await bPage.getByLabel(en.auth.pseudoLabel).fill(bPseudo);
  await bPage.getByLabel(en.auth.passwordLabel, { exact: true }).fill(STRONG_PASSWORD);
  await bPage.getByLabel(en.auth.passwordConfirmLabel).fill(STRONG_PASSWORD);
  await bPage.getByRole("button", { name: en.register.submit }).click();
  await expect(bPage).toHaveURL(new RegExp(`/join/${code}$`));
  await expect(bPage.getByLabel(en.join.displayNameLabel)).toHaveValue(bPseudo);
  await joinWithLink(bPage, code);

  // C joins too; A sees both without reloading (5 s polling).
  const c = await newUser(browser, "gc");
  await joinWithLink(c.page, code);
  await expect(participants(a.page).getByText(bPseudo)).toBeVisible({ timeout: 8_000 });
  await expect(participants(a.page).getByText(c.pseudo)).toBeVisible({ timeout: 8_000 });

  // B leaves, then rejoins with the same link.
  await bPage.getByRole("button", { name: en.waitingRoom.leave }).click();
  await bPage
    .getByRole("dialog")
    .getByRole("button", { name: en.waitingRoom.leaveConfirm })
    .click();
  await expect(bPage).toHaveURL(/\/groups$/);
  await joinWithLink(bPage, code);

  // A removes C.
  await a.page.reload();
  await a.page.getByRole("button", { name: `Remove ${c.pseudo}` }).click();
  await a.page
    .getByRole("dialog")
    .getByRole("button", { name: en.waitingRoom.removeConfirm })
    .click();
  await expect(participants(a.page).getByText(c.pseudo)).toBeHidden();

  // A makes a new link: the old one is refused.
  await a.page.goto(`/groups/${groupId}/settings`);
  await a.page.getByRole("button", { name: en.groupSettings.regenerate }).click();
  await a.page
    .getByRole("dialog")
    .getByRole("button", { name: en.groupSettings.regenerateConfirm })
    .click();
  await expect(a.page.getByText(en.groupSettings.regenerated, { exact: true }).first()).toBeVisible();
  expect(await inviteCode(a.page, groupId)).not.toBe(code);
  await c.page.goto(`/join/${code}`);
  await expect(c.page.getByText(en.join.notFoundTitle)).toBeVisible();

  // C, no longer a member, gets "not found" on the group URL (RG20), and the API says 404.
  await c.page.goto(`/groups/${groupId}`);
  await expect(c.page.getByText(en.waitingRoom.notFoundTitle)).toBeVisible();
  expect((await c.page.request.get(`/api/groups/${groupId}`)).status()).toBe(404);

  // Logging in again keeps working for B (session unaffected by the group changes).
  await bPage.context().clearCookies();
  await bPage.goto("/login");
  await logIn(bPage, bPseudo);
  await expect(bPage).toHaveURL(/\/groups$/);
  await expect(bPage.getByText("Flat 4B")).toBeVisible();
});
