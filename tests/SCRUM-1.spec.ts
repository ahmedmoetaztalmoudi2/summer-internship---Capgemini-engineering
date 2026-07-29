import { test, expect } from '@playwright/test';

test.describe('Se connecter à mon compte', () => {
    test('Connexion réussie', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.fill('input[placeholder="Email"]', 'test@example.com');
        await page.fill('input[name="email"]', 'test@example.com');
        await page.fill('input[name="username"]', 'test@example.com');
        await page.type('input[name="password"]', 'password123');
        await page.click(button.btn_full);
        expect(await page.locator('.alert, body')).toContainText('Bienvenue sur votre tableau de bord!');
    });

    test('Connexion échouée avec un message d\'erreur', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.fill('input[placeholder="Email"]', 'test@example.com');
        await page.fill('input[name="email"]', 'test@example.com');
        await page.fill('input[name="username"]', 'test@example.com');
        await page.type('input[name="password"]', 'wrongpassword');
        await page.click(button.btn_full);
        expect(await page.locator('.alert, body')).toContainText('Identifiants invalides');
    });

    test('Connexion échouée avec un message générique', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.fill('input[placeholder="Email"]', 'test@example.com');
        await page.fill('input[name="email"]', 'test@example.com');
        await page.fill('input[name="username"]', 'test@example.com');
        await page.type('input[name="password"]', 'wrongpassword');
        await page.click(button.btn_full);
        expect(await page.locator('.alert, body')).toContainText('Identifiants invalides');
    });

    test.describe('Tentatives d\' connexion échouées', () => {
        const examples = [
            { tentative: 1, message: 'Identifiants invalides' },
            { tentative: 2, message: 'Identifiants invalides' },
            { tentative: 3, message: 'Identifiants invalides' },
            { tentative: 4, message: 'Identifiants invalides' },
            { tentative: 5, message: 'Identifiants invalides' },
        ];

        examples.forEach(({ tentative, message }) => {
            test(`Connexion échouée avec ${tentative} tentative(s)`, async ({ page }) => {
                await page.goto('/user/login').catch(() => page.goto('/login'));
                await page.fill('input[placeholder="Email"]', 'test@example.com');
                await page.fill('input[name="email"]', 'test@example.com');
                await page.fill('input[name="username"]', 'test@example.com');
                await page.type('input[name="password"]', `wrong${tentative}password`);
                await page.click(button.btn_full);
                expect(await page.locator('.alert, body')).toContainText(message);
            });
        });
    });
});