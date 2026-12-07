import { expect, test } from "@playwright/test";
import { STRONG_PASSWORD, en, logIn, pngSquare, uniquePseudo } from "./helpers";

test("account lifecycle: register with a photo, log out and in, change password, delete", async ({
  page,
}) => {
  const pseudo = uniquePseudo("camille");
  const newPassword = "harbor-violin-pebble-77";

  // Register with a cropped photo (S02).
  await page.goto("/register");
  await page.getByLabel(en.auth.pseudoLabel).fill(pseudo);
  await page.getByLabel(en.auth.passwordLabel, { exact: true }).fill(STRONG_PASSWORD);
  await expect(page.getByText(en.password.strength4).or(page.getByText(en.password.strength3))).toBeVisible();
  await page.getByLabel(en.auth.passwordConfirmLabel).fill(STRONG_PASSWORD);
  await page.getByLabel(en.register.photoAdd).first().setInputFiles({
    name: "me.png",
    mimeType: "image/png",
    buffer: pngSquare(),
  });
  await page.getByRole("button", { name: en.register.cropConfirm }).click();
  await page.getByRole("button", { name: en.register.submit }).click();
  await expect(page).toHaveURL(/\/groups$/);

  // Profile shows the pseudo and the processed photo (S14).
  await page.goto("/settings");
  await expect(page.getByText(pseudo)).toBeVisible();
  const photo = page.locator('img[src^="/api/media/avatars/"]').first();
  await expect(photo).toBeVisible();
  expect((await page.request.get((await photo.getAttribute("src"))!)).headers()["content-type"]).toBe(
    "image/webp",
  );

  // Log out, then log in again (S03).
  await page.getByRole("button", { name: en.settings.logout }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/settings");
  await expect(page).toHaveURL(/\/login\?next=%2Fsettings/);
  await logIn(page, pseudo);
  await expect(page).toHaveURL(/\/settings$/);

  // Change password.
  await page.getByRole("button", { name: en.settings.passwordRow }).click();
  await page.getByLabel(en.settings.currentPasswordLabel).fill(STRONG_PASSWORD);
  await page.getByLabel(en.settings.newPasswordLabel).fill(newPassword);
  await page.getByRole("button", { name: en.settings.passwordSubmit }).click();
  await expect(page.getByText(en.settings.passwordSaved, { exact: true })).toBeVisible();

  // Delete the account.
  await page.getByRole("button", { name: en.settings.deleteRow }).click();
  await page.getByLabel(en.settings.deletePasswordLabel).fill(newPassword);
  await page.getByRole("button", { name: en.settings.deleteConfirm }).last().click();
  await expect(page).toHaveURL(/\/$/);

  // The account is gone.
  await logIn(page, pseudo, newPassword);
  await expect(page.getByText("Wrong username or password.")).toBeVisible();
});

test("wrong credentials show the generic message", async ({ page }) => {
  await logIn(page, uniquePseudo("nobody"), "not-the-right-one-1");
  await expect(page.getByText("Wrong username or password.")).toBeVisible();
});
