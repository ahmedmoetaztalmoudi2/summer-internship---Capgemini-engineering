Feature: Ajouter un produit à mon panier

Scenario: Ajouter un article au panier avec gestion de la quantité
  Le produit est en stock
  L'utilisateur clique sur "Ajouter au panier"
  Le compteur du panier augmente de 1
  La quantité du produit dans le panier est mise à jour
Scenario: Ajouter plusieurs articles au panier avec gestion de la quantité
  Exemple | Quantité | Stock disponible
  # | 2 | 10
  Exemple | 3 | 5
  Exemple | 1 | 20