import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // No real auth server or credentials in E2E: unauthenticated session.
  await page.route("**/api/auth/get-session*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: "null",
    });
  });
});

test("homepage renders the app shell", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/PixelMart/);
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeAttached();
  await expect(page.locator("#main-content")).toBeVisible();
});

test("explore lists mocked approved products and shows an empty state", async ({ page }) => {
  await page.goto("/explore");
  await expect(page.getByRole("heading", { name: "Dashboard UI Kit" })).toBeVisible();

  await page.goto("/explore?search=zzz-no-match");
  await expect(page.getByText("No products match your filters")).toBeVisible();
});

test("signup rejects weak passwords with inline guidance", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Name").fill("Test Buyer");
  await page.getByLabel("Email address").fill("buyer@example.com");
  await page.getByRole("textbox", { name: "Password", exact: true }).fill("abc");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText(/at least 6 characters/i).first()).toBeVisible();
  await expect(page).toHaveURL(/\/signup/);
});

test("login rejects an invalid email before submitting", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email address").fill("not-an-email");
  await page.getByRole("textbox", { name: "Password", exact: true }).fill("Secret1");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test("protected dashboard redirects unauthenticated visitors to login", async ({ page }) => {
  await page.goto("/dashboard/buyer");
  await expect(page).toHaveURL(/\/login\?returnTo=/, { timeout: 15_000 });
});
