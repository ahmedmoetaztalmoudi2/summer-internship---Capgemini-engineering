Feature: En tant qu'utilisateur, je veux recevoir un email de confirmation après ma commande, afin d'avoir une preuve d'achat

Scenario: Email de confirmation après paiement validé
  Quand l'utilisateur effectue un achat et valide le paiement
  Alors un email récapitulatif doit être envoyé à l'adresse associée au compte

Scenario Outline: Email de confirmation après paiement validé avec détails
  | Détail de la commande |
  | Lien vers l'email |

Examples:
  | Numéro de commande | Liste des articles | Montant total |
  | 12345 | Article A, Article B | 100.00 € |
  | 67890 | Article C, Article D | 200.00 € |