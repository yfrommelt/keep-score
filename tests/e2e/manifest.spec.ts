import { expect, test } from "@playwright/test";

test("the manifest has a maskable icon", async ({ request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  const icon = manifest.icons.find(
    (i: { purpose?: string }) => i.purpose === "maskable",
  );
  expect(icon).toBeDefined();
  const response = await request.get(`/${icon.src}`);
  expect(response.headers()["content-type"]).toBe("image/png");
});
