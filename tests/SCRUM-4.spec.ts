import { test, expect } from '@playwright/test';

test.describe('Ajouter un produit à mon panier', () => {
    test('Ajouter un article au panier avec gestion de la quantité', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.type('input[placeholder="Email"]', 'test@example.com');
        await page.type('input[name="email"]', 'test@example.com');
        await page.type('input[name="username"]', 'test');
        await page.click('button.btn_full');

        const cartCount = await page.locator('.cart-count').textContent();
        expect(cartCount).toContainText('1');

        await page.click('button:has-text("Ajouter au panier")');
        await page.waitForTimeout(1000);

        const newCartCount = await page.locator('.cart-count').textContent();
        expect(newCartCount).toContainText('2');

        await page.click('button:has-text("Quitter le panier")');
        await page.waitForTimeout(1000);

        const cartCountAfterLogout = await page.locator('.cart-count').textContent();
        expect(cartCountAfterLogout).not.toContainText('1');
    });

    test('Ajouter plusieurs articles au panier avec gestion de la quantité', async ({ page }) => {
        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.type('input[placeholder="Email"]', 'test@example.com');
        await page.type('input[name="email"]', 'test@example.com');
        await page.type('input[name="username"]', 'test');
        await page.click('button.btn_full');

        const cartCount = await page.locator('.cart-count').textContent();
        expect(cartCount).toContainText('1');

        await page.click('button:has-text("Ajouter au panier")');
        await page.type('input[placeholder="Quantité"]', '3');
        await page.click('button[type="submit"]');
        await page.waitForTimeout(1000);

        const newCartCount = await page.locator('.cart-count').textContent();
        expect(newCartCount).toContainText('4');

        await page.click('button:has-text("Quitter le panier")');
        await page.waitForTimeout(1000);

        const cartCountAfterLogout = await page.locator('.cart-count').textContent();
        expect(cartCountAfterLogout).not.toContainText('1');

        await page.goto('/user/login').catch(() => page.goto('/login'));
        await page.type('input[placeholder="Email"]', 'test@example.com');
        await page.type('input[name="email"]', 'test@example.com');
        await page.type('input[name="username"]', 'test');
        await page.click('button.btn_full');

        await page.click('button:has-text("Ajouter au panier")');
        await page.type('input[placeholder="Quantité"]', '1');
        await page.click('button[type="submit"]');
        await page.waitForTimeout(1000);

        const newCartCount2 = await page.locator('.cart-count').textContent();
        expect(newCartCount2).toContainText('5');

        await page.click('button:has-text("Quitter le panier")');
        await page.waitForTimeout(1000);

        const cartCountAfterLogout2 = await page.locator('.cart-count').textContent();
        expect(cartCountAfterLogout2).not.toContainText('1');
    });
});