import { expect, test } from "@playwright/test";
import en from "../../src/messages/en.json";

test("home page shows the main message and both account actions", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(en.home.titleLine1);
  await expect(page.getByRole("link", { name: en.home.createAccount })).toHaveAttribute(
    "href",
    "/register",
  );
  await expect(page.getByRole("link", { name: en.home.logIn })).toHaveAttribute("href", "/login");
});

test("API health is reachable through the web origin", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toEqual({ status: "ok", db: "ok" });
});
