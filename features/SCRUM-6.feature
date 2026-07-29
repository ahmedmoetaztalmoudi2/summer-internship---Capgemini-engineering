Feature: Filtrer les événements par catégorie et par ville

Scenario: Sélectionner une catégorie
  Quand je sélectionne la catégorie "Festivals"
  Alors je vois uniquement les événements de cette catégorie dans la liste des spectacles

Scenario: Sélectionner une ville
  Quand je sélectionne la ville "Tunis"
  Alors la liste des spectacles est filtrée en temps réel pour cette ville

Scenario: Filtrage sans événements
  Quand je sélectionne les catégories "Festivals" et "Sport", ainsi que la ville "Sousse"
  Alors je vois le message "Aucun événement disponible pour ces critères"