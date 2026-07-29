Feature: Créer un compte utilisateur
Scenario: Création d'un compte avec un email valide et un mot de passe
  Quand je remplit le formulaire avec un email valide et un mot de passe de 8 caractères
  Alors j'ai accès à la page de profil

Scenario: Création d'un compte avec un email déjà existant
  Quand je remplit le formulaire avec un email déjà existant
  Alors affiche l'erreur "Un compte existe déjà avec cet email"

Scenario: Création d'un compte avec un mot de passe trop court
  Quand je remplit le formulaire avec un mot de passe de moins de 8 caractères
  Alors affiche l'erreur "Le mot de passe doit contenir au moins 8 caractères"