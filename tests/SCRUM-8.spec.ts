import { test, expect } from '@playwright/test';

test.describe('Créer un compte utilisateur', () => {
    test('Création d\'un compte avec un email valide et un mot de passe', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.fill('input[placeholder="Email"], input[name="email"], input[name="username"]', 'test@example.com');
        await page.fill('input[placeholder="Mot de passe"], input[name="password"], input[name="confirm_password"]', 'test1234');
        await page.click('button.btn_full, button[type="submit"], button:has-text("SE CONNECTER")');
        await expect(await page.locator('.alert, body')).toContainText('Vous êtes maintenant connecté');
    });

    test('Création d\'un compte avec un email déjà existant', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.fill('input[placeholder="Email"], input[name="email"], input[name="username"]', 'test@example.com');
        await page.fill('input[placeholder="Mot de passe"], input[name="password"], input[name="confirm_password"]', 'test1234');
        await page.click('button.btn_full, button[type="submit"], button:has-text("SE CONNECTER")');
        await expect(await page.locator('.alert, body')).toContainText('Un compte existe déjà avec cet email');
    });

    test('Création d\'un compte avec un mot de passe trop court', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.fill('input[placeholder="Email"], input[name="email"], input[name="username"]', 'test@example.com');
        await page.fill('input[placeholder="Mot de passe"], input[name="password"], input[name="confirm_password"]', 'test123');
        await page.click('button.btn_full, button[type="submit"], button:has-text("SE CONNECTER")');
        await expect(await page.locator('.alert, body')).toContainText('Le mot de passe doit contenir au moins 8 caractères');
    });
});