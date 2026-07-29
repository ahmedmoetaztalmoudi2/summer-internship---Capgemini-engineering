Feature: Rechercher un produit par mot-clé
Scenario: Recherche d'un mot-clé existant
  Quand je sais "Chaussure" dans la barre de recherche
  Alors les produits correspondants sont affichés

Scenario Outline: Recherche avec des fautes mineures
  Quand je sais "chaussurE" dans la barre de recherche
  Alors les produits correspondants sont affichés

Examples:
 | Mot-clé |
 | "chaussure" |
 | "chaussurE" |

Feature: Rechercher un produit par mot-clé (sans résultat)
Scenario: Recherche sans résultat
  Quand je sais "mauvaise recherche" dans la barre de recherche
  Alors est affiché le message "Aucun résultat trouvé" avec une suggestion

Feature: Rechercher un produit par mot-clé (valeur de recherche rapide)
Scenario: Recherche rapide
  Quand j'ai saisi "Chaussure" dans la barre de recherche
  Alors les produits correspondants sont affichés en moins de 2 secondes