Feature: Appliquer un code promo dans mon panier
Scenario: Appliquer un code promo valide
  Quand je sais un code promo valide
  Alors le prix du panier est déduit de 20%

Scenario: Afficher l'erreur pour un code promo expiré ou invalide
Quand je sais un code promo expiré ou invalide
Alors affiche "Code promo invalide ou expiré"

Scenario: Réinitialiser le prix après suppression du code promo
Quand j'ai supprimé le code promo
Alors le prix est réinitialisé au montant initial