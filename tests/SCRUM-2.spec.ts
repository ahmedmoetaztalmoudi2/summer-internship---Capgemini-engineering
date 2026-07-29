import { test, expect } from '@playwright/test';

test.describe('Réinitialiser le mot de passe par email', () => {
  test('Demander un lien de réinitialisation envoyé par email', async ({ page }) => {
    await page.goto('/user/login').catch(() => page.goto('/login'));
    await page.fill('input[placeholder="Email"]', 'test@example.com');
    await page.click('button.btn_full');
    await expect(page.locator('.alert, body')).toContainText('Un email de réinitialisation vous a été envoyé.');
  });

  test.describe('Vérifier la validité du lien de réinitialisation', () => {
    test('Lien de réinitialisation envoyé à un utilisateur', async ({ page }) => {
      await page.goto('/user/login').catch(() => page.goto('/login'));
      await page.fill('input[placeholder="Email"]', 'test@example.com');
      await page.click('button.btn_full');
      const emailLink = await page.locator('a[href*="reset-password"]');
      expect(emailLink).toBeVisible();
    });

    test('Lien de réinitialisation expire après 24 heures', async ({ page }) => {
      await page.goto('/user/login').catch(() => page.goto('/login'));
      await page.fill('input[placeholder="Email"]', 'test@example.com');
      await page.click('button.btn_full');
      const emailLink = await page.locator('a[href*="reset-password"]');
      expect(emailLink).toBeVisible();
      await page.waitForTimeout(86400); // 24 hours
      await page.click(emailLink);
      expect(await page.locator('.alert, body')).toContainText('L\'expiraton du lien de réinitialisation a été atteinte.');
    });

    test('Lien de réinitialisation déjà utilisé', async ({ page }) => {
      await page.goto('/user/login').catch(() => page.goto('/login'));
      await page.fill('input[placeholder="Email"]', 'test@example.com');
      await page.click('button.btn_full');
      const emailLink = await page.locator('a[href*="reset-password"]');
      expect(emailLink).toBeVisible();
      await page.click(emailLink);
      await page.fill('input[name="new-password"]', 'new-password');
      await page.click('button[type="submit"]');
      await expect(page.locator('.alert, body')).toContainText('Le lien de réinitialisation a déjà été utilisé.');
    });

    test('Nouveau mot de passe respecte la politique minimale', async ({ page }) => {
      await page.goto('/user/login').catch(() => page.goto('/login'));
      await page.fill('input[placeholder="Email"]', 'test@example.com');
      await page.click('button.btn_full');
      const emailLink = await page.locator('a[href*="reset-password"]');
      expect(emailLink).toBeVisible();
      await page.click(emailLink);
      await page.fill('input[name="new-password"]', 'short');
      await page.click('button[type="submit"]');
      await expect(page.locator('.alert, body')).toContainText('Le nouveau mot de passe doit être au moins 8 caractères long.');
    });
  });
});