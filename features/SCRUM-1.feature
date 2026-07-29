Feature: Se connecter à mon compte

Scenario: Connexion réussie
  Quand je sais mon email et mon mot de passe corrects
  Alors je suis redirigé vers mon tableau de bord

Scenario: Connexion échouée avec un message d'erreur
  Quand je sais mon email et mon mot de passe incorrects
  Alors je vois le message "Identifiants invalides"

Scenario: Connexion échouée avec un message générique
  Quand je sais un email non enregistré et mon mot de passe
  Alors je vois le message "Identifiants invalides"

Scenario Outline: Tentatives d' connexion échouées
  Given les tentatives d'connexion échouées sont à <tentative> pour l'utilisateur
  Quand je sais mon email et mon mot de passe incorrects
  Alors je vois le message "<message>"
 
Examples:
| tentative | message |
|-----------|---------|
| 1         | Identifiants invalides |
| 2         | Identifiants invalides |
| 3         | Identifiants invalides |
| 4         | Identifiants invalides |
| 5         | Identifiants invalides |