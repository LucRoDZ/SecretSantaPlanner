import { expect, test, type Browser, type Page } from "@playwright/test";
import { createGroupViaUi, en, register, uniquePseudo } from "./helpers";

type Player = { page: Page; pseudo: string };

async function newUser(browser: Browser, prefix: string): Promise<Player> {
  const page = await (await browser.newContext()).newPage();
  const pseudo = uniquePseudo(prefix);
  await register(page, pseudo);
  return { page, pseudo };
}

const GROUP_URL = /\/groups\/[0-9a-f-]{36}$/;
const REVEAL_URL = /\/groups\/[0-9a-f-]{36}\/reveal$/;

/** Opens the gift and returns the receiver's name read on the card (S09 -> S10 -> S11). */
async function openGift(page: Page): Promise<string> {
  await expect(page).toHaveURL(REVEAL_URL);
  await page.getByRole("button", { name: en.reveal.tapToOpen }).click();
  const name = page.getByRole("heading", { level: 2 });
  await expect(name).toBeVisible();
  return (await name.innerText()).trim();
}

test("section 15: three friends draw names and each opens a gift", async ({ browser }) => {
  const [a, b, c] = [
    await newUser(browser, "da"),
    await newUser(browser, "db"),
    await newUser(browser, "dc"),
  ];

  // A creates the group; B and C join with the link.
  const groupId = await createGroupViaUi(a.page, "Book club");
  const code = (await (await a.page.request.get(`/api/groups/${groupId}`)).json())
    .invite_code as string;

  // The invite screen is where creation ends; the waiting room is one step on.
  await a.page.goto(`/groups/${groupId}`);
  await expect(a.page).toHaveURL(GROUP_URL);

  // Under 3 people the draw button is disabled and says how many are missing.
  await expect(
    a.page.getByRole("button", { name: en.draw.needMorePeople.replace("{count}", "2") }),
  ).toBeDisabled();

  for (const p of [b, c]) {
    await p.page.goto(`/join/${code}`);
    await p.page.getByRole("button", { name: en.join.submit }).click();
    await expect(p.page).toHaveURL(GROUP_URL);
  }

  // A starts the draw once the polling shows 3 people.
  const start = a.page.getByRole("button", { name: en.draw.start });
  await expect(start).toBeEnabled({ timeout: 8_000 });
  await start.click();
  await a.page.getByRole("dialog").getByRole("button", { name: en.draw.confirm }).click();

  // B and C, who did not reload, switch to the gift scene within 6 seconds (F21).
  await expect(b.page).toHaveURL(REVEAL_URL, { timeout: 6_000 });
  await expect(c.page).toHaveURL(REVEAL_URL, { timeout: 6_000 });

  // Everyone opens their gift: three different receivers, nobody draws themselves.
  const receivers = new Map<string, string>();
  for (const p of [a, b, c]) receivers.set(p.pseudo, await openGift(p.page));
  const pseudos = [a, b, c].map((p) => p.pseudo);
  for (const [giver, receiver] of receivers) {
    expect(pseudos).toContain(receiver);
    expect(receiver).not.toBe(giver);
  }
  expect(new Set(receivers.values()).size).toBe(3);

  // "Got it" goes back to the group (S12); the organiser sees the progress, without names.
  await a.page.getByRole("button", { name: en.reveal.gotIt }).click();
  await expect(a.page).toHaveURL(GROUP_URL);
  await expect(a.page.getByText(en.draw.allOpened)).toBeVisible({ timeout: 8_000 });
  await b.page.getByRole("button", { name: en.reveal.gotIt }).click();
  await expect(b.page.getByRole("link", { name: en.draw.seeAgain })).toBeVisible();

  // A cancels the draw: B sees the banner, then A draws again and B gets a closed gift.
  await a.page.getByRole("button", { name: en.draw.cancel }).click();
  await a.page.getByRole("dialog").getByRole("button", { name: en.draw.cancelConfirm }).click();
  await expect(b.page.getByText(en.draw.cancelledBanner)).toBeVisible({ timeout: 8_000 });

  await a.page.getByRole("button", { name: en.draw.start }).click();
  await a.page.getByRole("dialog").getByRole("button", { name: en.draw.confirm }).click();
  await expect(b.page).toHaveURL(REVEAL_URL, { timeout: 6_000 });
  const again = await openGift(b.page);
  expect(pseudos).toContain(again);
  expect(again).not.toBe(b.pseudo);
});
