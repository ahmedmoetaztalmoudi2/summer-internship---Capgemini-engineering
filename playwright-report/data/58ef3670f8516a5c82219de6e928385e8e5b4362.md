# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: SCRUM-8.spec.ts >> Créer un compte utilisateur >> Création d'un compte avec un mot de passe trop court
- Location: tests\SCRUM-8.spec.ts:20:9

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('.alert, body')
Expected substring: "Le mot de passe doit contenir au moins 8 caractères"
Error: strict mode violation: locator('.alert, body') resolved to 2 elements:
    1) <body>…</body> aka locator('body')
    2) <div role="alert" class="alert alert-danger alert-dismissible fade show">…</div> aka getByText('Nom d\'utilisateur ou mot de')

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for locator('.alert, body')

```

# Page snapshot

```yaml
- generic [active] [ref=f3e1]:
  - banner [ref=f3e9]:
    - generic [ref=f3e12]:
      - generic [ref=f3e13]:
        - generic [ref=f3e14]: 
        - strong [ref=f3e15]: +216 50 548 028
        - generic [ref=f3e16]: 
        - strong [ref=f3e17]: +216 99 727 727
      - list [ref=f3e19]:
        - listitem [ref=f3e20]:
          - link " Espace pro" [ref=f3e21] [cursor=pointer]:
            - /url: https://teskerti.tn/organizer/login
            - generic [ref=f3e22]:
              - generic [ref=f3e23]: 
              - text: Espace pro
        - listitem [ref=f3e24]:
          - link " Se connecter" [ref=f3e25] [cursor=pointer]:
            - /url: https://teskerti.tn/user/login
            - generic [ref=f3e26]: 
            - text: Se connecter
        - listitem [ref=f3e27]:
          - link " Créer un compte" [ref=f3e28] [cursor=pointer]:
            - /url: https://teskerti.tn/user/register
            - generic [ref=f3e29]: 
            - text: Créer un compte
    - generic [ref=f3e31]:
      - heading [level=1] [ref=f3e34]:
        - link "Teskerti" [ref=f3e35] [cursor=pointer]:
          - /url: https://teskerti.tn/
      - navigation [ref=f3e36]:
        - generic [ref=f3e37]:
          - text: m
          - list [ref=f3e38]:
            - listitem [ref=f3e39]:
              - link "Festivals 3" [ref=f3e40] [cursor=pointer]:
                - /url: javascript:void(0);
                - text: Festivals
                - generic [ref=f3e41]: "3"
            - listitem [ref=f3e42]:
              - link "Spectacle" [ref=f3e43] [cursor=pointer]:
                - /url: https://teskerti.tn/category/spectacle
            - listitem [ref=f3e44]:
              - link "Café delires" [ref=f3e45] [cursor=pointer]:
                - /url: https://teskerti.tn/category/cafe-delires
            - listitem [ref=f3e46]:
              - link "Cinéma" [ref=f3e47] [cursor=pointer]:
                - /url: https://teskerti.tn/category/cinema
            - listitem [ref=f3e48]:
              - link "Clubbing" [ref=f3e49] [cursor=pointer]:
                - /url: https://teskerti.tn/category/clubbing
            - listitem [ref=f3e50]:
              - link "Sport" [ref=f3e51] [cursor=pointer]:
                - /url: https://teskerti.tn/category/sport
            - listitem [ref=f3e52]:
              - link "Professionnel" [ref=f3e53] [cursor=pointer]:
                - /url: https://teskerti.tn/category/professionnel
          - text:   
        - list [ref=f3e54]:
          - listitem [ref=f3e55]:
            - link "U" [ref=f3e56] [cursor=pointer]:
              - /url: javascript:void(0);
          - listitem [ref=f3e59]:
            - link " 0" [ref=f3e61] [cursor=pointer]:
              - /url: "#"
              - generic [ref=f3e62]: 
              - strong [ref=f3e63]: "0"
  - main [ref=f3e65]:
    - generic [ref=f3e70]:
      - link "Connexion" [ref=f3e72] [cursor=pointer]:
        - /url: https://teskerti.tn/
      - generic [ref=f3e73]:
        - alert [ref=f3e74]:
          - generic [ref=f3e75]: 
          - text: Nom d'utilisateur ou mot de passe erroné !
          - button "Close" [ref=f3e76] [cursor=pointer]
        - generic [ref=f3e77]:
          - generic [ref=f3e78]:
            - generic [ref=f3e79]: Email
            - textbox "Email" [ref=f3e80]: test@example.com
          - generic [ref=f3e81]:
            - generic [ref=f3e82]: Mot de passe
            - textbox "Mot de passe" [ref=f3e83]
          - link "Mot de passe oublié" [ref=f3e85] [cursor=pointer]:
            - /url: https://teskerti.tn//user/forgot-password
          - generic [ref=f3e88]:
            - checkbox "Se rappeler de moi" [ref=f3e89]
            - generic [ref=f3e90]: Se rappeler de moi
          - button "Se connecter" [ref=f3e93] [cursor=pointer]
        - paragraph [ref=f3e94]:
          - text: Vous n'avez pas de compte ?
          - link "S'inscrire" [ref=f3e95] [cursor=pointer]:
            - /url: https://teskerti.tn/user/register
  - contentinfo [ref=f3e96]:
    - generic [ref=f3e97]:
      - generic [ref=f3e98]:
        - generic [ref=f3e99]:
          - heading "Besoin d'aide?" [level=3] [ref=f3e100]
          - link "Y +216 50 548 028" [ref=f3e101] [cursor=pointer]:
            - /url: tel:+216 50 548 028
          - link "Y +216 99 727 727" [ref=f3e102] [cursor=pointer]:
            - /url: tel:+216 99 727 727
          - link "Y +216 95 888 111" [ref=f3e103] [cursor=pointer]:
            - /url: tel:+216 95 888 111
          - link "Y +216 26 505 485" [ref=f3e104] [cursor=pointer]:
            - /url: tel:+216 26 505 485
          - link "t contact@teskerti.tn" [ref=f3e105] [cursor=pointer]:
            - /url: mailto:contact@teskerti.tn
          - paragraph [ref=f3e106]:
            - img "Image" [ref=f3e107]
        - generic [ref=f3e108]:
          - heading "A propos" [level=3] [ref=f3e109]
          - list [ref=f3e110]:
            - listitem [ref=f3e111]:
              - link "A propos" [ref=f3e112] [cursor=pointer]:
                - /url: https://teskerti.tn/page/a-propos
            - listitem [ref=f3e113]:
              - link "Termes et conditions" [ref=f3e114] [cursor=pointer]:
                - /url: https://teskerti.tn/page/termes-et-conditions
            - listitem [ref=f3e115]:
              - link "La liste de nos guichets" [ref=f3e116] [cursor=pointer]:
                - /url: https://teskerti.tn/offices
            - listitem [ref=f3e117]:
              - link "Se connecter" [ref=f3e118] [cursor=pointer]:
                - /url: https://teskerti.tn/user/login
            - listitem [ref=f3e119]:
              - link "Créer un compte" [ref=f3e120] [cursor=pointer]:
                - /url: https://teskerti.tn/user/register
            - listitem [ref=f3e121]:
              - link "Contactez nous" [ref=f3e122] [cursor=pointer]:
                - /url: https://teskerti.tn/contact
        - generic [ref=f3e123]:
          - heading "Catégories" [level=3] [ref=f3e124]
          - list [ref=f3e125]:
            - listitem [ref=f3e126]:
              - link "Festival international de Carthage" [ref=f3e127] [cursor=pointer]:
                - /url: https://teskerti.tn/category/festival-international-de-carthage
            - listitem [ref=f3e128]:
              - link "Festivals" [ref=f3e129] [cursor=pointer]:
                - /url: https://teskerti.tn/category/festivals
            - listitem [ref=f3e130]:
              - link "Spectacle" [ref=f3e131] [cursor=pointer]:
                - /url: https://teskerti.tn/category/spectacle
            - listitem [ref=f3e132]:
              - link "Festival International de Bizerte" [ref=f3e133] [cursor=pointer]:
                - /url: https://teskerti.tn/category/festival-international-de-bizerte
            - listitem [ref=f3e134]:
              - link "Café delires" [ref=f3e135] [cursor=pointer]:
                - /url: https://teskerti.tn/category/cafe-delires
            - listitem [ref=f3e136]:
              - link "Festival international d'Eljem" [ref=f3e137] [cursor=pointer]:
                - /url: https://teskerti.tn/category/festival-international-deljem
            - listitem [ref=f3e138]:
              - link "Hergla international festival" [ref=f3e139] [cursor=pointer]:
                - /url: https://teskerti.tn/category/hergla-international-festival
            - listitem [ref=f3e140]:
              - link "Festival International de Tabarka" [ref=f3e141] [cursor=pointer]:
                - /url: https://teskerti.tn/category/festival-international-de-tabarka
            - listitem [ref=f3e142]:
              - link "Festival International de Sfax" [ref=f3e143] [cursor=pointer]:
                - /url: https://teskerti.tn/category/festival-international-de-sfax
            - listitem [ref=f3e144]:
              - link "Cinéma" [ref=f3e145] [cursor=pointer]:
                - /url: https://teskerti.tn/category/cinema
            - listitem [ref=f3e146]:
              - link "Aura festival" [ref=f3e147] [cursor=pointer]:
                - /url: https://teskerti.tn/category/aura-festival
            - listitem [ref=f3e148]:
              - link "Clubbing" [ref=f3e149] [cursor=pointer]:
                - /url: https://teskerti.tn/category/clubbing
            - listitem [ref=f3e150]:
              - link "Festival du jasmin de Rades" [ref=f3e151] [cursor=pointer]:
                - /url: https://teskerti.tn/category/festival-du-jasmin-de-rades
            - listitem [ref=f3e152]:
              - link "Festival international de Gabes" [ref=f3e153] [cursor=pointer]:
                - /url: https://teskerti.tn/category/festival-international-de-gabes
            - listitem [ref=f3e154]:
              - link "Food art festival" [ref=f3e155] [cursor=pointer]:
                - /url: https://teskerti.tn/category/food-art-festival
            - listitem [ref=f3e156]:
              - link "Festival Elkantaoui" [ref=f3e157] [cursor=pointer]:
                - /url: https://teskerti.tn/category/festival-elkantaoui
            - listitem [ref=f3e158]:
              - link "Sport" [ref=f3e159] [cursor=pointer]:
                - /url: https://teskerti.tn/category/sport
            - listitem [ref=f3e160]:
              - link "Professionnel" [ref=f3e161] [cursor=pointer]:
                - /url: https://teskerti.tn/category/professionnel
        - generic [ref=f3e162]:
          - paragraph [ref=f3e163]:
            - img "Teskerti.Tn - N°1 du E-Ticket en Tunisie." [ref=f3e164]
          - paragraph [ref=f3e165]: Teskerti.Tn - N°1 du E-Ticket en Tunisie.
      - generic [ref=f3e168]:
        - list [ref=f3e169]:
          - listitem [ref=f3e170]:
            - link "" [ref=f3e171] [cursor=pointer]:
              - /url: https://www.facebook.com/Teskerti?mibextid=LQQJ4d
          - listitem [ref=f3e173]:
            - link "" [ref=f3e174] [cursor=pointer]:
              - /url: https://instagram.com/teskerti.tn?igshid=MmIzYWVlNDQ5Yg==
        - paragraph [ref=f3e176]:
          - text: © Copyright
          - generic [ref=f3e177]: "2026"
          - link "SK TECH" [ref=f3e178] [cursor=pointer]:
            - /url: ""
          - text: All Rights Reserved
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Créer un compte utilisateur', () => {
  4  |     test('Création d\'un compte avec un email valide et un mot de passe', async ({ page }) => {
  5  |         await page.goto('/user/login').catch(() => page.goto('/login'));
  6  |         await page.fill('input[placeholder="Email"], input[name="email"], input[name="username"]', 'test@example.com');
  7  |         await page.fill('input[placeholder="Mot de passe"], input[name="password"], input[name="confirm_password"]', 'test1234');
  8  |         await page.click('button.btn_full, button[type="submit"], button:has-text("SE CONNECTER")');
  9  |         await expect(await page.locator('.alert, body')).toContainText('Vous êtes maintenant connecté');
  10 |     });
  11 | 
  12 |     test('Création d\'un compte avec un email déjà existant', async ({ page }) => {
  13 |         await page.goto('/user/login').catch(() => page.goto('/login'));
  14 |         await page.fill('input[placeholder="Email"], input[name="email"], input[name="username"]', 'test@example.com');
  15 |         await page.fill('input[placeholder="Mot de passe"], input[name="password"], input[name="confirm_password"]', 'test1234');
  16 |         await page.click('button.btn_full, button[type="submit"], button:has-text("SE CONNECTER")');
  17 |         await expect(await page.locator('.alert, body')).toContainText('Un compte existe déjà avec cet email');
  18 |     });
  19 | 
  20 |     test('Création d\'un compte avec un mot de passe trop court', async ({ page }) => {
  21 |         await page.goto('/user/login').catch(() => page.goto('/login'));
  22 |         await page.fill('input[placeholder="Email"], input[name="email"], input[name="username"]', 'test@example.com');
  23 |         await page.fill('input[placeholder="Mot de passe"], input[name="password"], input[name="confirm_password"]', 'test123');
  24 |         await page.click('button.btn_full, button[type="submit"], button:has-text("SE CONNECTER")');
> 25 |         await expect(await page.locator('.alert, body')).toContainText('Le mot de passe doit contenir au moins 8 caractères');
     |                                                          ^ Error: expect(locator).toContainText(expected) failed
  26 |     });
  27 | });
```