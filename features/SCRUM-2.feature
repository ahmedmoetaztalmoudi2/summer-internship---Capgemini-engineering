Feature: Réinitialiser le mot de passe par email

Scenario: Demander un lien de réinitialisation envoyé par email
  Quand l'utilisateur clique sur "Réinitialiser mon mot de passe"
  Alors un email de réinitialisation est envoyé à l'adresse email enregistrée
  Et le message d'erreur est affiché si l'email n'est pas enregistré

Scenario Outline: Vérifier la validité du lien de réinitialisation
  Quand le lien de réinitialisation est envoyé à un utilisateur
  Alors il peut cliquer sur ce lien pour réinitialiser son mot de passe
  Et le lien expire après 24 heures

Exemples:
 | Expérience utilisateur | Résultat attendu |
 | Un email valide et enregistré | Le lien de réinitialisation est envoyé avec un code unique |
 | Un email non enregistré | Un message générique est affiché sans confirmer l'existence de l'email |
 | Le lien de réinitialisation expire après 24 heures | L'utilisateur peut réinitialiser son mot de passe |
 | Un lien déjà utilisé | Un message d'erreur est affiché pour interdire sa réutilisation |
 | Le nouveau mot de passe respecte la politique minimale | L'utilisateur peut créer un nouveau mot de passe valid |