// e2e/publish-flow.spec.js
//
// Section 4.1's device-diversity principle, and Section 4.2's chosen
// headless-browser testing strategy, applied directly: the same user
// journey is run once per viewport, not just once at an arbitrary
// default size.
//
// Everything goes through the real UI. Budget: the auth rate limiter
// allows 5 register/login requests per 10 minutes per IP, and this
// suite must pass with it ON. Mobile and tablet register (1 request
// each); desktop registers, then logs out and back in (2 requests).
// Total: 4. Adding auth steps here means re-checking that budget.

import { test, expect, devices } from "@playwright/test";

const PASSWORD = "correcthorse";
const DISPLAY_NAME = "E2E Tester";

// Registers through the UI, publishes a post, and checks it in the feed.
async function registerAndPublish(page, viewportName) {
  // A per-run suffix keeps repeated runs against the same dev
  // database from colliding on email or post title.
  const runId = Date.now();
  const email = `e2e-${viewportName}-${runId}@example.com`;
  const title = `Hello from ${viewportName} (${runId})`;

  // Register; success signs in and lands on the feed.
  await page.goto("http://localhost:5173/register");
  await page.getByLabel("Display name").fill(DISPLAY_NAME);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page).toHaveURL("http://localhost:5173/");
  await expect(page.getByText(`Signed in as ${DISPLAY_NAME}`)).toBeVisible();

  // Publish. Asserting navigation first, then a real post heading,
  // keeps this from passing on text left in an unsubmitted input.
  await page.getByRole("link", { name: "Write", exact: true }).click();
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Body").fill("Published end to end.");
  await page.getByRole("button", { name: "Publish" }).click();

  await expect(page).toHaveURL("http://localhost:5173/");
  const post = page.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: title }),
  });
  await expect(post).toBeVisible();
  await expect(post.getByText(`By ${DISPLAY_NAME}`)).toBeVisible();

  return { email };
}

const viewports = [
  { name: "mobile", viewport: devices["iPhone 13"].viewport },
  { name: "tablet", viewport: devices["iPad Pro 11"].viewport },
];

for (const viewport of viewports) {
  test.describe(`publish flow — ${viewport.name}`, () => {
    test.use({ viewport: viewport.viewport });

    test("a new user can register and publish a post", async ({ page }) => {
      await registerAndPublish(page, viewport.name);
    });
  });
}

test.describe("publish flow — desktop", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("a new user can register, publish, log out and log back in", async ({ page }) => {
    const { email } = await registerAndPublish(page, "desktop");

    // Log out: the nav switches back to the signed-out links.
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Write", exact: true })).toHaveCount(0);

    // Log back in with the same credentials.
    await page.getByRole("link", { name: "Log in" }).click();
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Log In" }).click();

    await expect(page).toHaveURL("http://localhost:5173/");
    await expect(page.getByText(`Signed in as ${DISPLAY_NAME}`)).toBeVisible();
  });
});
