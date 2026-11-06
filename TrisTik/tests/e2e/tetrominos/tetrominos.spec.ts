import { expect, test } from "@playwright/test";

test("tourne et place le tétromino en conservant ses biomes", async ({ page }) => {
  // Given
  await page.goto("/");

  const apercuActuel = page
    .locator("aside [aria-label^='Aperçu du tétromino']")
    .first();
  const etiquetteTetromino = await apercuActuel.getAttribute("aria-label");
  const typeTetromino = etiquetteTetromino?.replace(
    "Aperçu du tétromino ",
    "",
  );
  const casesApercu = apercuActuel.locator(".case-biome");

  await expect(casesApercu).toHaveCount(4);

  const positionsInitiales = await casesApercu.evaluateAll((cases) =>
    cases
      .map((caseTetromino) => {
        const style = (caseTetromino as HTMLElement).style;
        return `${style.gridColumn},${style.gridRow}`;
      })
      .sort(),
  );

  // When
  await page.getByRole("button", { name: "Tourner dans le sens horaire" }).click();

  const positionsTournees = await casesApercu.evaluateAll((cases) =>
    cases
      .map((caseTetromino) => {
        const style = (caseTetromino as HTMLElement).style;
        return `${style.gridColumn},${style.gridRow}`;
      })
      .sort(),
  );
  const titresApercu = await casesApercu.evaluateAll((cases) =>
    cases.map((caseTetromino) => caseTetromino.getAttribute("title") ?? ""),
  );
  const biomesApercu = titresApercu.map((titre) =>
    titre.replace("Biome : ", ""),
  );

  await page.getByRole("region", { name: "Grille interactive" }).click();

  const casesPlacees = page.getByTestId("tetromino-place");
  await expect(casesPlacees).toHaveCount(4);

  const titresPlaces = await casesPlacees.evaluateAll((cases) =>
    cases.map((caseTetromino) => caseTetromino.getAttribute("title") ?? ""),
  );
  const typesPlaces = titresPlaces.map((titre) => titre.split(" — biome ")[0]);
  const biomesPlaces = titresPlaces.map((titre) => titre.split(" — biome ")[1]);

  // Then
  expect(typeTetromino).toBeTruthy();
  expect(positionsTournees).toHaveLength(4);
  if (typeTetromino === "O") {
    expect(positionsTournees).toEqual(positionsInitiales);
  } else {
    expect(positionsTournees).not.toEqual(positionsInitiales);
  }
  expect(typesPlaces).toEqual(Array(4).fill(`Tétromino ${typeTetromino}`));
  expect(biomesPlaces).toEqual(biomesApercu);
});

test("une tentative de placement sans contact ne pose pas de pièce et ne change pas le score", async ({ page }) => {
  await page.goto("/");

  const grille = page.getByRole("region", { name: "Grille interactive" });
  const casesPlacees = page.getByTestId("tetromino-place");

  await expect(page.getByText("0 pts", { exact: true })).toBeVisible();
  await grille.click();

  await expect(casesPlacees).toHaveCount(4);
  await expect(page.getByText("1 pts", { exact: true })).toBeVisible();

  await grille.click({ position: { x: 16, y: 16 } });

  await expect(casesPlacees).toHaveCount(4);
  await expect(page.getByText("1 pts", { exact: true })).toBeVisible();
});