import { test, expect } from '@playwright/test';

test.describe('Appliquer un code promo dans mon panier', () => {
  test('Appliquer un code promo valide', async ({ page }) => {
    await page.goto('/user/login').catch(() => page.goto('/login'));
    await page.fill('input[placeholder="Email"]', 'test@example.com');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="username"]', 'test');
    await page.press('button.btn_full');
    await expect(page.locator('.alert, body')).toContainText('Code promo appliqué avec succès');

    // Simulate code promo application
    const codePromo = 'TEST-APPLI-20';
    await page.fill('input[placeholder="Code promo"]', codePromo);
    await page.press('button[type="submit"]');
    await expect(page.locator('.alert, body')).toContainText(`Prix du panier réduit de 20% avec le code promo ${codePromo}`);
  });

  test('Afficher l\'erreur pour un code promo expiré ou invalide', async ({ page }) => {
    await page.goto('/user/login').catch(() => page.goto('/login'));
    await page.fill('input[placeholder="Email"]', 'test@example.com');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="username"]', 'test');
    await page.press('button.btn_full');
    await expect(page.locator('.alert, body')).toContainText('Code promo appliqué avec succès');

    // Simulate code promo invalid or expired
    const codePromo = 'TEST-APPLI-INVALID';
    await page.fill('input[placeholder="Code promo"]', codePromo);
    await page.press('button[type="submit"]');
    await expect(page.locator('.alert, body')).toContainText('Code promo invalide ou expiré');
  });

  test('Réinitialiser le prix après suppression du code promo', async ({ page }) => {
    await page.goto('/user/login').catch(() => page.goto('/login'));
    await page.fill('input[placeholder="Email"]', 'test@example.com');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="username"]', 'test');
    await page.press('button.btn_full');

    // Simulate code promo application
    const codePromo = 'TEST-APPLI-20';
    await page.fill('input[placeholder="Code promo"]', codePromo);
    await page.press('button[type="submit"]');
    await expect(page.locator('.alert, body')).toContainText(`Prix du panier réduit de 20% avec le code promo ${codePromo}`);

    // Simulate code promo removal
    await page.fill('input[placeholder="Code promo"]', '');
    await page.press('button[type="submit"]');
    await expect(page.locator('.alert, body')).toContainText('Prix du panier réinitialisé');
  });
});