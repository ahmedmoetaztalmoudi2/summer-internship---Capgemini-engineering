import { test, expect } from '@playwright/test';

test.describe('Email de confirmation après paiement', () => {
    test('Email de confirmation après paiement validé', async ({ page }) => {
        await page.goto('/commande');
        const numCommande = '12345';
        const listeArticles = 'Article A, Article B';
        const montantTotal = '100.00 €';

        await page.fill('input[name="num_commande"]', numCommande);
        await page.fill('input[name="liste_articles"]', listeArticles);
        await page.fill('input[name="montant_total"]', montantTotal);

        await page.click('button[type="submit"]');
        await page.waitForNavigation();

        const emailLink = await page.locator('a[href*="email_confirmation"]');
        expect(await emailLink.getAttribute('href')).toContain('/email-confirmation');

        const emailTitle = await page.locator('h1');
        expect(await emailTitle.text()).toContain(`Récapitulatif de commande ${numCommande}`);

        test.describe('Email de confirmation après paiement validé avec détails', () => {
            Object.values({
                'Numéro de commande': '67890',
                'Liste des articles': 'Article C, Article D',
                'Montant total': '200.00 €'
            }).forEach(({ Numéro de commande, Liste des articles, Montant total }) => {
                test(`Email de confirmation après paiement validé avec détails pour commande ${Numéro de commande}`, async ({ page }) => {
                    await page.goto('/commande');
                    await page.fill('input[name="num_commande"]', Numéro de commande);
                    await page.fill('input[name="liste_articles"]', Liste des articles);
                    await page.fill('input[name="montant_total"]', Montant total);

                    await page.click('button[type="submit"]');
                    await page.waitForNavigation();

                    const emailLink = await page.locator('a[href*="email_confirmation"]');
                    expect(await emailLink.getAttribute('href')).toContain('/email-confirmation');

                    const emailTitle = await page.locator('h1');
                    expect(await emailTitle.text()).toContain(`Récapitulatif de commande ${Numéro de commande}`);

                    // Ajouter des assertions supplémentaires pour les détails de la commande
                });
            });
        });
    });
});