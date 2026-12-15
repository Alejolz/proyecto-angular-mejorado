import { expect, test } from '@playwright/test';

test.describe('Portada: botón principal', () => {
  test('se ve completo al cargar, sin desplazarse', async ({ page }, testInfo) => {
    await page.goto('/');
    const cta = page.locator('.hero').getByRole('link', { name: 'Ver carta de ejemplo', exact: true });

    await expect(cta).toBeVisible();
    await expect(cta).toBeInViewport({ ratio: 1 });

    // Captura de la primera pantalla para adjuntar en la PR.
    await page.screenshot({ path: `e2e/screenshots/${testInfo.project.name}.png` });
  });

  test('lleva a la carta de ejemplo de Sabor Verde', async ({ page }) => {
    await page.goto('/');
    const cta = page.locator('.hero').getByRole('link', { name: 'Ver carta de ejemplo', exact: true });

    await expect(cta).toHaveAttribute('href', '/r/sabor-verde');
    await cta.click();

    await expect(page).toHaveURL(/\/r\/sabor-verde$/);
    await expect(page.locator('.brand-copy strong')).toContainText('Sabor Verde');
  });
});
