import { expect, test } from "@playwright/test";

test("conserve les biomes affichés après placement", async ({ page }) => {
  // Given
  await page.goto("/");

  const apercuActuel = page
    .locator("aside [aria-label^='Aperçu du tétromino']")
    .first();
  const casesApercu = apercuActuel.locator(".case-biome");

  await expect(casesApercu).toHaveCount(4);

  const titresApercu = await casesApercu.evaluateAll((cases) =>
    cases.map((caseTetromino) => caseTetromino.getAttribute("title") ?? ""),
  );
  const biomesApercu = titresApercu.map((titre) =>
    titre.replace("Biome : ", ""),
  );

  const grille = page.getByRole("region", { name: "Grille interactive" });

  // When
  await grille.click();

  const casesPlacees = page.getByTestId("tetromino-place");
  await expect(casesPlacees).toHaveCount(4);

  const titresPlaces = await casesPlacees.evaluateAll((cases) =>
    cases.map((caseTetromino) => caseTetromino.getAttribute("title") ?? ""),
  );
  const biomesPlaces = titresPlaces.map((titre) => titre.split(" — biome ")[1]);

  // Then
  expect(biomesPlaces).toEqual(biomesApercu);
});