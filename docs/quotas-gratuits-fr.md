# Trois analyses gratuites — spécification avant migration
- Compte authentifié et email confirmé; 3 analyses réussies au total par compte, non par univers. Pas de compteur client faisant autorité.
- Accès premium existant conservé; vérification serveur de l'entitlement à chaque requête.
- Réservation atomique par utilisateur et identifiant de requête unique; concurrence sérialisée, maximum 3 réservations consommées ou en cours. Rejeu idempotent lié à la même requête et au même utilisateur; ne pas accepter un identifiant réutilisé pour un contenu différent.
- Finaliser seulement après résultat valide; libérer une réservation échouée de façon sûre. Gérer les interruptions et expirations sans permettre une quatrième analyse ni facturer deux fois un même résultat.
- Ne pas compter les démonstrations, les erreurs de validation, les téléchargements ou les consultations des sauvegardes. Définir la régénération personnalisée comme nouvelle analyse, l'afficher avant consommation.
- RLS et accès serveur exclusivement pour les écritures; tests de concurrence, rejeu, erreurs, accès premium, remboursement, comptes distincts, abus. Aucun stockage de photo requis pour le compteur.
- Aucun déploiement Supabase tant que l'isolation test/production et la restauration ne sont pas vérifiées. Aucun changement de l'accès actuel.
- Interface: compteur restant retourné par serveur, message clair avant consommation, invitation premium après épuisement, pas de paiement automatique.

## Parcours local en prévisualisation

Le scénario d’intégration est accessible sur une origine de boucle locale avec
`?quota-preview=1`. Dans ce mode, les demandes de compte et de quota sont
adressées à l’origine locale sous `/__studio_preview`, avec une session de
test distincte de la session habituelle. Un serveur simulé ou un intercepteur
de tests doit fournir l’authentification, les droits et les deux opérations
de quota ci-dessous.

- `GET /__studio_preview/quota/status` renvoie `{remaining}`.
- `POST /__studio_preview/quota/analyze` reçoit `{requestId,h,universe,rotationTenues}`.
  L’identité provient de la session. Une réussite renvoie `{remaining,result}`.
  Une demande déjà en cours renvoie `{kind:"pending"}`. Un quota épuisé
  renvoie `{kind:"exhausted",remaining:0}`.
- Après une réponse incertaine, une nouvelle tentative avec les mêmes paramètres
  réutilise l’identifiant de la demande. La confirmation intervient avant une
  nouvelle demande, et le solde affiché provient des réponses du serveur.

La base actuelle et le parcours hébergé conservent leur comportement. Les tests
de concurrence et de permissions sur une base isolée restent à réaliser avant
toute activation.
