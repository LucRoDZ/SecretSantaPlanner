import { expect, test } from "@playwright/test";

test("manifest is valid and its icons are served", async ({ request }) => {
  const res = await request.get("/manifest.webmanifest");
  expect(res.status()).toBe(200);
  const manifest = await res.json();
  expect(manifest.name).toBe("Santa Planner");
  expect(manifest.start_url).toBe("/groups");
  expect(manifest.display).toBe("standalone");
  const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
  expect(sizes).toContain("192x192");
  expect(sizes).toContain("512x512");
  for (const icon of manifest.icons) {
    expect((await request.get(icon.src)).status()).toBe(200);
  }
});

test("service worker is served, registers, and never caches the API", async ({ page, request }) => {
  expect((await request.get("/sw.js")).status()).toBe(200);
  await page.goto("/login");
  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(scope).toContain("/");
  await page.evaluate(() => fetch("/api/health").catch(() => null));
  const urls = await page.evaluate(async () => {
    const out: string[] = [];
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const req of await cache.keys()) out.push(req.url);
    }
    return out;
  });
  expect(urls.length).toBeGreaterThan(0);
  expect(urls.filter((u) => u.includes("/api/"))).toEqual([]);
});
