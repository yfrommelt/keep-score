import { devices, expect, test } from "@playwright/test";

const installButton = { name: "Installer l'application" };

test("the button opens the browser prompt, then disappears", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Historique" })).toBeVisible();
  await expect(page.getByRole("button", installButton)).toBeHidden();

  // Headless Chromium never fires this event by itself
  await page.evaluate(() => {
    const event = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(event, {
      prompt: async () => {
        document.title = "prompted";
        return { outcome: "accepted" };
      },
    });
    window.dispatchEvent(event);
  });
  await page.getByRole("button", installButton).click();
  await expect(page).toHaveTitle("prompted");
  await expect(page.getByRole("button", installButton)).toBeHidden();
});

test.describe("on iPhone", () => {
  test.use({ userAgent: devices["iPhone 15"].userAgent });

  test("the button explains how to install", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", installButton).click();
    await expect(page.getByRole("dialog")).toContainText(
      "Sur l'écran d'accueil",
    );
  });

  test("the button is absent once installed", async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, "standalone", { value: true }),
    );
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Historique" }),
    ).toBeVisible();
    await expect(page.getByRole("button", installButton)).toBeHidden();
  });
});

test("the manifest has a maskable icon", async ({ request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  const icon = manifest.icons.find(
    (i: { purpose?: string }) => i.purpose === "maskable",
  );
  expect(icon).toBeDefined();
  const response = await request.get(`/${icon.src}`);
  expect(response.headers()["content-type"]).toBe("image/png");
});
