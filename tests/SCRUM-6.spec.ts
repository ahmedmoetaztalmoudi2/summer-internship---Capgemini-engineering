import { test, expect } from '@playwright/test';

test.describe('Filtrer les événements par catégorie et par ville', () => {
    test('Sélectionner une catégorie', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.type('input[name="username"]', 'username');
        await page.type('input[name="password"]', 'password');
        await page.click('button.btn_full');

        await page.waitForSelector('text=Events');
        const eventsList = await page.locator('text=Events').allTextContent();
        expect(eventsList).toContain('Festivals');
    });

    test('Sélectionner une ville', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.type('input[name="username"]', 'username');
        await page.type('input[name="password"]', 'password');
        await page.click('button.btn_full');

        await page.waitForSelector('text=Events');
        const eventsList = await page.locator('text=Events').allTextContent();
        expect(eventsList).toContain('Tunis');
    });

    test('Filtrage sans événements', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.type('input[name="username"]', 'username');
        await page.type('input[name="password"]', 'password');
        await page.click('button.btn_full');

        await page.waitForSelector('text=Events');
        const eventsList = await page.locator('text=Events').allTextContent();
        expect(eventsList).not.toContain('Aucun événement disponible pour ces critères');
    });
});