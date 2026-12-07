import { deflateSync } from "node:zlib";
import { expect, type APIRequestContext, type Page, type PlaywrightWorkerArgs } from "@playwright/test";
import en from "../../src/messages/en.json";

export { en };

/** A strong password that zxcvbn scores 4. */
export const STRONG_PASSWORD = "lantern-otter-mosaic-41";

/** Unique, valid pseudo (3-20 chars) per test run. */
export function uniquePseudo(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1e3)}`.slice(0, 20);
}

/** A real PNG (solid red square) built in memory, so tests need no fixture file. */
export function pngSquare(size = 64): Buffer {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf: Buffer) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 2; // RGB
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(size * 3, Buffer.from([200, 16, 46]))]);
  const pixels = Buffer.concat(Array.from({ length: size }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

export async function register(page: Page, pseudo: string, password = STRONG_PASSWORD) {
  await page.goto("/register");
  await page.getByLabel(en.auth.pseudoLabel).fill(pseudo);
  await page.getByLabel(en.auth.passwordLabel, { exact: true }).fill(password);
  await page.getByLabel(en.auth.passwordConfirmLabel).fill(password);
  await page.getByRole("button", { name: en.register.submit }).click();
  await expect(page).toHaveURL(/\/groups$/);
}

/** Fills the login form; opens /login first unless the page is already on it (keeps ?next=). */
export async function logIn(page: Page, pseudo: string, password = STRONG_PASSWORD) {
  if (!new URL(page.url(), "http://x").pathname.startsWith("/login")) await page.goto("/login");
  await page.getByLabel(en.auth.pseudoLabel).fill(pseudo);
  await page.getByLabel(en.auth.passwordLabel, { exact: true }).fill(password);
  await page.getByRole("button", { name: en.login.submit }).click();
}

/** A random private IP, so a test gets its own rate-limit bucket through X-Forwarded-For. */
export function randomIp(): string {
  const n = () => 1 + Math.floor(Math.random() * 253);
  return `10.${n()}.${n()}.${n()}`;
}

/** An API client with its own IP and cookie jar; sends the CSRF header the API requires. */
export function apiClient(
  playwright: PlaywrightWorkerArgs["playwright"],
  baseURL: string,
  ip = randomIp(),
): Promise<APIRequestContext> {
  return playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { "X-Forwarded-For": ip, "X-Requested-With": "fetch" },
  });
}

/** Registers an account through the API; the returned client is logged in. */
export async function apiRegister(
  playwright: PlaywrightWorkerArgs["playwright"],
  baseURL: string,
  pseudo: string,
  password = STRONG_PASSWORD,
): Promise<APIRequestContext> {
  const client = await apiClient(playwright, baseURL);
  const res = await client.post("/api/auth/register", { multipart: { pseudo, password } });
  expect(res.status()).toBe(201);
  return client;
}

/** Creates a group through the API and returns its id and invite code. */
export async function apiCreateGroup(client: APIRequestContext, name = "Test group") {
  const res = await client.post("/api/groups", { data: { name } });
  expect(res.status()).toBe(201);
  const body = await res.json();
  return { id: body.id as string, code: body.invite_code as string };
}

/** Creates a group through the creation steps (no budget) and returns its id from the "ready" URL. */
export async function createGroupViaUi(page: Page, name: string): Promise<string> {
  await page.goto("/groups/new");
  await page.getByLabel(en.groupForm.nameLabel).fill(name);
  await page.getByRole("button", { name: en.create.continue }).click();
  await page.getByRole("button", { name: en.groups.newSubmit }).click();
  await expect(page).toHaveURL(/\/groups\/[0-9a-f-]{36}\/invite$/);
  return page.url().split("/").slice(-2)[0];
}

export async function apiJoin(client: APIRequestContext, code: string, displayName: string) {
  return client.post(`/api/invites/${code}/join`, { data: { display_name: displayName } });
}
