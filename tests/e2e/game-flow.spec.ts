import { expect, test, type Page } from "@playwright/test";

async function startGame(
  page: Page,
  names: string[],
  mode: "Boutons" | "Saisie libre" = "Boutons",
) {
  await page.goto("/");
  await page.getByRole("link", { name: "Nouvelle partie" }).first().click();
  for (let i = 2; i < names.length; i++) {
    await page.getByRole("button", { name: "Ajouter un joueur" }).click();
  }
  for (const [i, name] of names.entries()) {
    await page.getByLabel(`Nom du joueur ${i + 1}`).fill(name);
  }
  await page.getByText(mode, { exact: true }).click();
  await page.getByRole("button", { name: "Commencer la partie" }).click();
  await expect(page.getByRole("article")).toHaveCount(names.length);
}

const card = (page: Page, name: string) => page.getByRole("article", { name });
const score = (page: Page, name: string) =>
  card(page, name).getByTestId("score");
const rounds = (page: Page, name: string) =>
  card(page, name).getByTestId("rounds");
const tap = (page: Page, name: string, button: string) =>
  card(page, name).getByRole("button", { name: button, exact: true }).click();

test("consecutive taps form one round, a pause starts another", async ({
  page,
}) => {
  await startGame(page, ["Lolo", "Yoyo"]);
  await expect(card(page, "Lolo").locator(".score-buttons button")).toHaveText([
    "-10",
    "-5",
    "-1",
    "+1",
    "+5",
    "+10",
  ]);
  await tap(page, "Lolo", "+10");
  await tap(page, "Lolo", "+5");
  await tap(page, "Yoyo", "-1");
  await expect(score(page, "Lolo")).toHaveText("15");
  await expect(score(page, "Yoyo")).toHaveText("-1");
  await expect(rounds(page, "Lolo")).toHaveText("15");

  await expect(card(page, "Lolo").getByTestId("pending")).toBeHidden();
  await tap(page, "Lolo", "+1");
  await expect(score(page, "Lolo")).toHaveText("16");
  await expect(rounds(page, "Lolo")).toHaveText("151");
});

test("a pending round can be cancelled", async ({ page }) => {
  await startGame(page, ["Lolo", "Yoyo"]);
  await tap(page, "Lolo", "+10");
  await tap(page, "Lolo", "Annuler le coup en cours");
  await expect(score(page, "Lolo")).toHaveText("0");
  await expect(rounds(page, "Lolo")).toHaveText("");
});

test("scores survive an immediate reload and show in the history", async ({
  page,
}) => {
  await startGame(page, ["Lolo", "Yoyo"]);
  await tap(page, "Lolo", "+10");
  await expect(score(page, "Lolo")).toHaveText("10");
  await page.reload();
  await expect(score(page, "Lolo")).toHaveText("10");

  await page.getByRole("link", { name: "Retour" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: "Lolo" }).getByText("10"),
  ).toBeVisible();
});

test("free entry uses the keypad with a sign", async ({ page }) => {
  await startGame(page, ["Lolo", "Yoyo"], "Saisie libre");
  const keypad = page.getByRole("dialog");

  await tap(page, "Lolo", "Ajouter des points");
  await keypad.getByRole("button", { name: "4", exact: true }).click();
  await keypad.getByRole("button", { name: "2", exact: true }).click();
  await keypad.getByRole("button", { name: "Valider" }).click();
  await expect(score(page, "Lolo")).toHaveText("42");

  await tap(page, "Lolo", "Retirer des points");
  await page.keyboard.type("50");
  await page.keyboard.press("Enter");
  await expect(score(page, "Lolo")).toHaveText("-8");
});

test("player menu: undo, add zero, edit a round and rename", async ({
  page,
}) => {
  await startGame(page, ["Lolo", "Yoyo"]);
  await tap(page, "Lolo", "+10");
  await tap(page, "Lolo", "Menu de Lolo");
  await tap(page, "Lolo", "Annuler le dernier coup");
  await expect(score(page, "Lolo")).toHaveText("0");

  await tap(page, "Lolo", "Menu de Lolo");
  await tap(page, "Lolo", "Ajouter zéro");
  await expect(rounds(page, "Lolo")).toHaveText("0");

  await tap(page, "Lolo", "Menu de Lolo");
  await tap(page, "Lolo", "Modifier");
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Nom", { exact: true }).fill("Lola");
  await dialog.getByLabel("Coup 1", { exact: true }).fill("-7");
  await dialog.getByRole("button", { name: "Enregistrer" }).click();
  await expect(score(page, "Lola")).toHaveText("-7");
});

test("sorting, adding and removing a player during the game", async ({
  page,
}) => {
  await startGame(page, ["Lolo", "Yoyo", "Zaza"]);
  await tap(page, "Zaza", "+10");
  await tap(page, "Yoyo", "+5");
  await page.getByRole("button", { name: /^Tri/ }).click();
  await expect(page.getByRole("article").first()).toHaveAccessibleName("Zaza");
  await page.getByRole("button", { name: /^Tri/ }).click();
  await expect(page.getByRole("article").first()).toHaveAccessibleName("Lolo");

  await page.getByRole("button", { name: "Options de la partie" }).click();
  await page.getByRole("button", { name: "Ajouter un joueur" }).click();
  await page.getByRole("dialog").getByLabel("Nom", { exact: true }).fill("Bob");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Enregistrer" })
    .click();
  await expect(page.getByRole("article")).toHaveCount(4);

  await tap(page, "Bob", "Menu de Bob");
  await tap(page, "Bob", "Modifier");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Retirer de la partie" }).click();
  await expect(page.getByRole("article")).toHaveCount(3);
});

test("custom buttons and start score", async ({ page }) => {
  await page.goto("/#/nouvelle");
  await page.getByLabel("Score de départ").fill("100");
  await page.getByLabel("Bouton 6").fill("25");
  await page.getByRole("button", { name: "Commencer la partie" }).click();
  await tap(page, "Joueur 1", "+25");
  await expect(score(page, "Joueur 1")).toHaveText("125");
});

test("chart, replay and delete", async ({ page }) => {
  await startGame(page, ["Lolo", "Yoyo"]);
  await tap(page, "Lolo", "+10");
  await page.getByRole("link", { name: "Graphique" }).click();
  await expect(page.getByRole("img", { name: /Évolution/ })).toBeVisible();
  await expect(page.getByRole("row", { name: "Lolo 1 10" })).toBeVisible();
  await page.getByRole("link", { name: "Retour" }).click();

  await page.getByRole("button", { name: "Options de la partie" }).click();
  await page
    .getByRole("button", { name: "Rejouer avec les mêmes joueurs" })
    .click();
  await expect(score(page, "Lolo")).toHaveText("0");

  await page.getByRole("link", { name: "Retour" }).click();
  await expect(page.getByRole("heading", { name: "Historique" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Options de la partie" })
    .first()
    .click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Supprimer la partie" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
});

test("the app loads, saves and reloads without network", async ({
  page,
  context,
}) => {
  const external: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://localhost")) external.push(r.url());
  });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();

  await startGame(page, ["Lolo", "Yoyo"]);
  await tap(page, "Lolo", "+10");
  await expect(score(page, "Lolo")).toHaveText("10");
  await page.reload();
  await expect(score(page, "Lolo")).toHaveText("10");
  expect(
    await page.evaluate(() => document.fonts.load("700 20px Lato")),
  ).not.toHaveLength(0);
  expect(external).toEqual([]);
});

test("the manifest is valid and its icons exist", async ({ page, request }) => {
  await page.goto("/");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest = await (await request.get(href!)).json();
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(
    expect.arrayContaining(["192x192", "512x512"]),
  );
  for (const icon of manifest.icons) {
    const response = await request.get(`/${icon.src}`);
    expect(response.headers()["content-type"]).toBe("image/png");
  }
});

test("an unknown game shows a way back", async ({ page }) => {
  await page.goto("/#/partie/999");
  await expect(page.getByText("Cette partie n'existe pas")).toBeVisible();
});

for (const mode of ["Boutons", "Saisie libre"] as const) {
  test(`nothing overlaps on a small screen: ${mode}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/#/nouvelle");
    await page.getByLabel("Score de départ").fill("-1234");
    await page.getByText(mode, { exact: true }).click();
    await page.getByRole("button", { name: "Ajouter un joueur" }).click();
    await page.getByRole("button", { name: "Commencer la partie" }).click();
    if (mode === "Boutons") {
      await tap(page, "Joueur 1", "+10");
      await expect(card(page, "Joueur 1").getByTestId("pending")).toBeVisible();
    }

    const overlaps = await card(page, "Joueur 1").evaluate((article) => {
      const parts = [
        ...article.querySelectorAll(
          "header, .score-area button, [data-testid=score], [data-testid=rounds]",
        ),
      ].map((el) => ({ el, box: el.getBoundingClientRect() }));
      return parts.flatMap((a, i) =>
        parts
          .slice(i + 1)
          .filter(
            (b) =>
              a.box.left < b.box.right - 1 &&
              b.box.left < a.box.right - 1 &&
              a.box.top < b.box.bottom - 1 &&
              b.box.top < a.box.bottom - 1,
          )
          .map((b) => `${a.el.textContent} / ${b.el.textContent}`),
      );
    });
    expect(overlaps).toEqual([]);

    const [first, second] = await Promise.all(
      ["Joueur 1", "Joueur 2"].map((name) => card(page, name).boundingBox()),
    );
    expect(second!.y).toBe(first!.y);
  });
}
