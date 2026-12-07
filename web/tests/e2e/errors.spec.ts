import { expect, test } from "@playwright/test";
import {
  apiClient,
  apiCreateGroup,
  apiJoin,
  apiRegister,
  en,
  logIn,
  randomIp,
  register,
  uniquePseudo,
} from "./helpers";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const CSRF = { "X-Requested-With": "fetch" };

test("join link of a drawn group shows the closed state, without a join button", async ({
  browser,
  playwright,
}) => {
  const admin = await apiRegister(playwright, BASE, uniquePseudo("ea"));
  const { id, code } = await apiCreateGroup(admin);
  for (const prefix of ["eb", "ec"]) {
    const member = await apiRegister(playwright, BASE, uniquePseudo(prefix));
    expect((await apiJoin(member, code, "Friend")).status()).toBe(200);
  }
  expect((await admin.post(`/api/groups/${id}/draw`)).status()).toBe(200);

  const page = await (await browser.newContext()).newPage();
  await register(page, uniquePseudo("ed"));
  await page.goto(`/join/${code}`);
  await expect(page.getByText(en.join.drawn)).toBeVisible();
  await expect(page.getByRole("button", { name: en.join.submit })).toHaveCount(0);
});

test("join link of a full group shows the full state", async ({ browser, playwright }) => {
  const admin = await apiRegister(playwright, BASE, uniquePseudo("fa"));
  const { code } = await apiCreateGroup(admin);
  const base = uniquePseudo("f").slice(0, 16);
  // The admin is member 1; 49 more make 50.
  for (let i = 0; i < 49; i++) {
    const member = await apiRegister(playwright, BASE, `${base}${String(i).padStart(2, "0")}`);
    expect((await apiJoin(member, code, `Friend ${i}`)).status()).toBe(200);
    await member.dispose();
  }

  const page = await (await browser.newContext()).newPage();
  await register(page, uniquePseudo("fz"));
  await page.goto(`/join/${code}`);
  await expect(page.getByText(en.join.full.replace("{max}", "50"))).toBeVisible();
  await expect(page.getByRole("button", { name: en.join.submit })).toHaveCount(0);
});

test("an invalid join link shows the not-found state", async ({ page }) => {
  await page.goto("/join/xxxxxxxxxxxx");
  await expect(page.getByText(en.join.notFoundTitle)).toBeVisible();
});

test("too many failed logins show the rate-limit message in the form", async ({
  browser,
  playwright,
}) => {
  const ip = randomIp();
  const api = await apiClient(playwright, BASE, ip);
  let limited = false;
  for (let i = 0; i < 110 && !limited; i++) {
    const res = await api.post("/api/auth/login", {
      data: { pseudo: "nobody-here", password: "wrong-password-1" },
    });
    limited = res.status() === 429;
  }
  expect(limited).toBe(true);

  const context = await browser.newContext({ extraHTTPHeaders: { "X-Forwarded-For": ip } });
  const page = await context.newPage();
  await page.goto("/login");
  await logIn(page, "nobody-here", "wrong-password-1");
  await expect(page.getByText(en.login.tooManyTries)).toBeVisible();
});

test("double-clicking the draw confirmation draws once, with no error", async ({
  browser,
  playwright,
}) => {
  const page = await (await browser.newContext()).newPage();
  await register(page, uniquePseudo("ga"));
  const created = await page.request.post("/api/groups", {
    data: { name: "Double click" },
    headers: CSRF,
  });
  const { id, invite_code: code } = await created.json();
  for (const prefix of ["gb", "gc"]) {
    const member = await apiRegister(playwright, BASE, uniquePseudo(prefix));
    expect((await apiJoin(member, code, "Friend")).status()).toBe(200);
  }

  await page.goto(`/groups/${id}`);
  const start = page.getByRole("button", { name: en.draw.start });
  await expect(start).toBeEnabled({ timeout: 8_000 });
  await start.click();
  await page.getByRole("dialog").getByRole("button", { name: en.draw.confirm }).dblclick();

  await expect(page).toHaveURL(/\/groups\/[0-9a-f-]{36}\/reveal$/);
  // No error surfaced from a second POST: the sheet's error slot (role=alert) never appeared.
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("alert").filter({ hasText: /\S/ })).toHaveCount(0);
  const group = await (await page.request.get(`/api/groups/${id}`)).json();
  expect(group.status).toBe("drawn");

  const again = await page.request.post(`/api/groups/${id}/draw`, { headers: CSRF });
  expect(again.status()).toBe(409);
  expect((await again.json()).error.code).toBe("GROUP_DRAWN");
});

test("an expired session sends the user to the login page with a notice", async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await register(page, uniquePseudo("xa"));
  const created = await page.request.post("/api/groups", {
    data: { name: "Expiry" },
    headers: CSRF,
  });
  const { id } = await created.json();
  await page.goto(`/groups/${id}`);
  await expect(page.getByRole("heading", { name: "Expiry" })).toBeVisible();

  // The session dies while the page is open: the next poll gets a 401 (a hard reload would only add ?next=).
  await context.addCookies([{ name: "santa_session", value: "bogus", url: BASE }]);
  await expect(page).toHaveURL(/\/login\?.*expired=1/, { timeout: 15_000 });
  await expect(page.getByText(en.login.sessionExpired)).toBeVisible();
});
