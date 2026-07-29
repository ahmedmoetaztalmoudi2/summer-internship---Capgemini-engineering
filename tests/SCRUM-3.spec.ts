import { test, expect } from '@playwright/test';

test.describe('Rechercher un produit par mot-clé', () => {
    test('Recherche d'un mot-clé existant', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.fill('input[placeholder="Email"]', 'test@example.com');
        await page.fill('input[name="email"]', 'test@example.com');
        await page.fill('input[name="username"]', 'test');
        await page.click('button.btn_full');
        await expect(page.locator('.alert, body')).toContainText('Connexion réussie');
    });

    test('Recherche avec des fautes mineures', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.fill('input[placeholder="Email"]', 'test@example.com');
        await page.fill('input[name="email"]', 'test@example.com');
        await page.fill('input[name="username"]', 'test');
        await page.click('button.btn_full');
        await expect(page.locator('.alert, body')).toContainText('Connexion réussie');

        test.each([
            { motClé: 'chaussure' },
            { motClé: 'chaussurE' }
        ])('Recherche avec un mot-clé existant', async ({ motClé }) => {
            await page.fill('input[placeholder="Rechercher"]', motClé);
            await expect(page.locator('.search-results')).toContainText(motClé);
        });
    });

    test('Recherche sans résultat', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.fill('input[placeholder="Email"]', 'test@example.com');
        await page.fill('input[name="email"]', 'test@example.com');
        await page.fill('input[name="username"]', 'test');
        await page.click('button.btn_full');
        await expect(page.locator('.alert, body')).toContainText('Connexion réussie');

        await page.fill('input[placeholder="Rechercher"]', 'mauvaise recherche');
        await expect(page.locator('.search-results')).not.toContainText('');
        await expect(page.locator('.search-results')).toContainText('Aucun résultat trouvé. Vous pouvez essayer de rechercher avec une phrase plus précise.');
    });

    test('Recherche rapide', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.fill('input[placeholder="Email"]', 'test@example.com');
        await page.fill('input[name="email"]', 'test@example.com');
        await page.fill('input[name="username"]', 'test');
        await page.click('button.btn_full');

        await page.fill('input[placeholder="Rechercher"]', 'Chaussure');
        await expect(page.locator('.search-results')).not.toContainText('');
        await expect(page.locator('.search-results')).toContainText('Connexion réussie');
        await expect(page.locator('.search-results')).not.toTakeMoreThan(2000);
    });
});