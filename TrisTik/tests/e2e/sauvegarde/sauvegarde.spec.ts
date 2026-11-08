import { readFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";

test("exporte la partie en un clic", async ({ page }) => {
  await page.goto("/");

  const telechargementAttendu = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exporter la partie" }).click();

  const telechargement = await telechargementAttendu;
  expect(telechargement.suggestedFilename()).toBe("sauvegarde-tristik.json");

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

test("exporte sous un nom choisi avec le File Picker", async ({ page }) => {
  await page.addInitScript(() => {
    const fenetre = window as Window & {
      nomFichierChoisi?: string;
      contenuFichierChoisi?: string;
    };

    Object.defineProperty(window, "showSaveFilePicker", {
      configurable: true,
      value: async (options: { suggestedName: string }) => {
        fenetre.nomFichierChoisi = options.suggestedName;

        return {
          createWritable: async () => ({
            write: async (contenu: string) => {
              fenetre.contenuFichierChoisi = contenu;
            },
            close: async () => {},
          }),
        };
      },
    });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Exporter sous..." }).click();

  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as Window & { contenuFichierChoisi?: string })
            .contenuFichierChoisi,
      ),
    )
    .toContain('"version": 1');

  const nomFichier = await page.evaluate(
    () => (window as Window & { nomFichierChoisi?: string }).nomFichierChoisi,
  );
  expect(nomFichier).toBe("sauvegarde-tristik.json");
});

test("propose un téléchargement nommé sans File Picker", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "showSaveFilePicker", {
      configurable: true,
      value: undefined,
    });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Exporter sous..." }).click();
  await page
    .getByRole("textbox", { name: "Nom du fichier" })
    .fill("partie-test");

  const telechargementAttendu = page.waitForEvent("download");
  await page.getByRole("button", { name: "Enregistrer" }).click();

  const telechargement = await telechargementAttendu;
  expect(telechargement.suggestedFilename()).toBe("partie-test.json");
});

test("exporte la partie après un placement", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("region", { name: "Grille interactive" }).click();
  await expect(page.getByTestId("tetromino-place")).toHaveCount(4);

  const telechargementAttendu = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exporter la partie" }).click();

  const telechargement = await telechargementAttendu;
  expect(telechargement.suggestedFilename()).toBe("sauvegarde-tristik.json");
  const cheminFichier = await telechargement.path();
  if (!cheminFichier) {
    throw new Error("Le fichier de sauvegarde doit être téléchargé");
  }

  const sauvegarde: unknown = JSON.parse(await readFile(cheminFichier, "utf8"));
  expect(
    (sauvegarde as { tetrominosPlaces: unknown[] }).tetrominosPlaces,
  ).toHaveLength(1);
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

test("importe une partie en déposant un fichier JSON", async ({ page }) => {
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

  const transfert = await page.evaluateHandle((donnees) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(
      new File([JSON.stringify(donnees)], "partie-test.json", {
        type: "application/json",
      }),
    );
    return dataTransfer;
  }, sauvegarde);

  await page
    .getByRole("region", { name: "Zone de dépôt pour importer une partie" })
    .dispatchEvent("drop", { dataTransfer: transfert });

  await expect(page.getByText("42 pts")).toBeVisible();
});
