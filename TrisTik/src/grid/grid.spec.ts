import { expect, test } from '@playwright/test';

test.describe('grille interactive', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('affiche les coordonnées au survol du centre', async ({ page }) => {
    // Given
    const grille = page.getByRole('region', { name: 'Grille interactive' });
    const cadre = await grille.boundingBox();
    expect(cadre).not.toBeNull();
    if (!cadre) throw new Error('La grille doit avoir une position visible');

    const centreX = cadre.x + cadre.width / 2;
    const centreY = cadre.y + cadre.height / 2;
    const coordonnees = page.getByRole('status');
    const titre = page.getByRole('heading', { name: 'TrisTik' });

    // When
    await page.mouse.move(centreX, centreY);

    // Then
    await expect(titre).toBeVisible();
    await expect(grille).toBeVisible();
    await expect(coordonnees).toHaveText(/Colonne A\s+·\s+Ligne 0/);
  });

  test('affiche les coordonnées négatives au survol', async ({ page }) => {
    // Given
    const grille = page.getByRole('region', { name: 'Grille interactive' });
    const cadre = await grille.boundingBox();
    expect(cadre).not.toBeNull();
    if (!cadre) throw new Error('La grille doit avoir une position visible');

    const centreX = cadre.x + cadre.width / 2;
    const centreY = cadre.y + cadre.height / 2;
    const coordonnees = page.getByRole('status');

    // When
    await page.mouse.move(centreX - 50, centreY - 50);

    // Then
    await expect(coordonnees).toHaveText(/Colonne −A\s+·\s+Ligne −1/);
  });

  test('déplace la vue avec les flèches', async ({ page }) => {
    // Given
    const grille = page.getByRole('region', { name: 'Grille interactive' });
    const cadre = await grille.boundingBox();
    expect(cadre).not.toBeNull();
    if (!cadre) throw new Error('La grille doit avoir une position visible');

    await page.mouse.move(cadre.x + cadre.width / 2, cadre.y + cadre.height / 2);
    const coordonnees = page.getByRole('status');
    const positionInitiale = await coordonnees.innerText();

    // When
    await page.keyboard.down('ArrowRight');
    await page.keyboard.down('ArrowDown');

    // Then
    try {
      await expect(coordonnees).not.toHaveText(positionInitiale);
    } finally {
      await page.keyboard.up('ArrowDown');
      await page.keyboard.up('ArrowRight');
    }
  });

  test('zoome avec Maj et la flèche vers le haut', async ({ page }) => {
    // Given
    const grille = page.getByRole('region', { name: 'Grille interactive' });
    const surface = grille.getByTestId('grid-surface');
    const lireTailleCase = () =>
      surface.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).getPropertyValue('--taille-case')),
      );
    const tailleInitiale = await lireTailleCase();

    // When
    await page.keyboard.down('Shift');
    await page.keyboard.down('ArrowUp');

    // Then
    try {
      await expect.poll(lireTailleCase).toBeGreaterThan(tailleInitiale);
    } finally {
      await page.keyboard.up('ArrowUp');
      await page.keyboard.up('Shift');
    }
  });

  test('dézoome avec Maj et la flèche vers le bas', async ({ page }) => {
    // Given
    const grille = page.getByRole('region', { name: 'Grille interactive' });
    const surface = grille.getByTestId('grid-surface');
    const lireTailleCase = () =>
      surface.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).getPropertyValue('--taille-case')),
      );
    const tailleInitiale = await lireTailleCase();

    // When
    await page.keyboard.down('Shift');
    await page.keyboard.down('ArrowDown');

    // Then
    try {
      await expect.poll(lireTailleCase).toBeLessThan(tailleInitiale);
    } finally {
      await page.keyboard.up('ArrowDown');
      await page.keyboard.up('Shift');
    }
  });

  test('déplace la vue par glisser-déposer', async ({ page }) => {
    // Given
    const grille = page.getByRole('region', { name: 'Grille interactive' });
    const cadre = await grille.boundingBox();
    expect(cadre).not.toBeNull();
    if (!cadre) throw new Error('La grille doit avoir une position visible');

    const centreX = cadre.x + cadre.width / 2;
    const centreY = cadre.y + cadre.height / 2;
    const coordonnees = page.getByRole('status');
    await page.mouse.move(centreX, centreY);
    const positionInitiale = await coordonnees.innerText();

    // When
    await page.mouse.down();
    await page.mouse.move(centreX + 80, centreY, { steps: 5 });
    await page.mouse.up();
    await page.mouse.move(centreX, centreY);

    // Then
    await expect(coordonnees).not.toHaveText(positionInitiale);
  });
});