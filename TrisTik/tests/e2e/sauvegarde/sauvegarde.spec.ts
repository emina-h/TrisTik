import { readFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";

test("exporte la partie en JSON avec le nom choisi", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "showSaveFilePicker", {
      configurable: true,
      value: undefined,
    });
  });

  await page.goto("/");

  const telechargementAttendu = page.waitForEvent("download");

  await page.getByRole("button", { name: "Exporter la partie" }).click();
  await page
    .getByRole("textbox", { name: "Nom du fichier" })
    .fill("partie-test");
  await page.getByRole("button", { name: "Enregistrer" }).click();

  const telechargement = await telechargementAttendu;
  expect(telechargement.suggestedFilename()).toBe("partie-test.json");

  const cheminFichier = await telechargement.path();
  if (!cheminFichier) {
    throw new Error("Le fichier de sauvegarde doit être téléchargé");
  }

  const sauvegarde: unknown = JSON.parse(await readFile(cheminFichier, "utf8"));

  expect(sauvegarde).toMatchObject({
    version: 1,
    rotation: 0,
    tetrominosPlaces: [],
    scoreTotal: 0,
    dernierScore: null,
  });
  expect(sauvegarde).toHaveProperty("dateSauvegarde");
  expect(sauvegarde).toHaveProperty("prochains");
  expect((sauvegarde as { prochains: unknown[] }).prochains).toHaveLength(4);
});

test("importe une partie depuis un fichier JSON", async ({ page }) => {
  await page.goto("/");

  const sauvegarde = {
    version: 1,
    dateSauvegarde: "2026-11-06T00:00:00.000Z",
    prochains: ["I", "O", "T", "S"].map((type, index) => ({
      id: `tetromino-${index}`,
      type,
      biomes: ["noir", "rouge", "vert", "jaune"],
    })),
    rotation: 2,
    tetrominosPlaces: [],
    scoreTotal: 42,
    dernierScore: null,
  };

  await page.locator('input[type="file"]').setInputFiles({
    name: "partie-test.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(sauvegarde)),
  });

  await expect(page.getByText("42 pts")).toBeVisible();
});
