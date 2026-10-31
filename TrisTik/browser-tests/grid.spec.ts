import { expect, test } from '@playwright/test';

test.describe('grille interactive', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('annonce la grille et affiche les coordonnées survolées', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'TrisTik' })).toBeVisible();

    const grille = page.getByRole('region', { name: 'Grille interactive' });
    await expect(grille).toBeVisible();
    const cadre = await grille.boundingBox();
    expect(cadre).not.toBeNull();
    if (!cadre) throw new Error('La grille doit avoir une position visible');

    const centreX = cadre.x + cadre.width / 2;
    const centreY = cadre.y + cadre.height / 2;
    const coordonnees = page.getByRole('status');

    await page.mouse.move(centreX, centreY);
    await expect(coordonnees).toHaveText(/Colonne A\s+·\s+Ligne 0/);

    await page.mouse.move(centreX - 50, centreY - 50);
    await expect(coordonnees).toHaveText(/Colonne −A\s+·\s+Ligne −1/);
  });

  test('déplace la vue avec les flèches', async ({ page }) => {
    const grille = page.getByRole('region', { name: 'Grille interactive' });
    const cadre = await grille.boundingBox();
    expect(cadre).not.toBeNull();
    if (!cadre) throw new Error('La grille doit avoir une position visible');

    await page.mouse.move(cadre.x + cadre.width / 2, cadre.y + cadre.height / 2);
    const coordonnees = page.getByRole('status');
    const positionInitiale = await coordonnees.innerText();

    await page.keyboard.down('ArrowRight');
    await page.keyboard.down('ArrowDown');
    try {
      await expect(coordonnees).not.toHaveText(positionInitiale);
    } finally {
      await page.keyboard.up('ArrowDown');
      await page.keyboard.up('ArrowRight');
    }
  });

  test('zoome et dézoome avec Maj et les flèches verticales', async ({ page }) => {
    const grille = page.getByRole('region', { name: 'Grille interactive' });
    const surface = grille.getByTestId('grid-surface');
    const lireTailleCase = () =>
      surface.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).getPropertyValue('--taille-case')),
      );
    const tailleInitiale = await lireTailleCase();

    await page.keyboard.down('Shift');
    try {
      await page.keyboard.down('ArrowUp');
      await expect.poll(lireTailleCase).toBeGreaterThan(tailleInitiale);
      await page.keyboard.up('ArrowUp');

      const tailleZoomee = await lireTailleCase();
      await page.keyboard.down('ArrowDown');
      await expect.poll(lireTailleCase).toBeLessThan(tailleZoomee);
      await page.keyboard.up('ArrowDown');
    } finally {
      await page.keyboard.up('Shift');
    }
  });

  test('déplace la vue par glisser-déposer', async ({ page }) => {
    const grille = page.getByRole('region', { name: 'Grille interactive' });
    const cadre = await grille.boundingBox();
    expect(cadre).not.toBeNull();
    if (!cadre) throw new Error('La grille doit avoir une position visible');

    const centreX = cadre.x + cadre.width / 2;
    const centreY = cadre.y + cadre.height / 2;
    const coordonnees = page.getByRole('status');
    await page.mouse.move(centreX, centreY);
    const positionInitiale = await coordonnees.innerText();

    await page.mouse.down();
    await page.mouse.move(centreX + 80, centreY, { steps: 5 });
    await page.mouse.up();
    await page.mouse.move(centreX, centreY);

    await expect(coordonnees).not.toHaveText(positionInitiale);
  });
});