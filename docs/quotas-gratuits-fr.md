# Trois analyses gratuites — spécification avant migration
- Compte authentifié et email confirmé; 3 analyses réussies au total par compte, non par univers. Pas de compteur client faisant autorité.
- Accès premium existant conservé; vérification serveur de l'entitlement à chaque requête.
- Réservation atomique par utilisateur et identifiant de requête unique; concurrence sérialisée, maximum 3 réservations consommées ou en cours. Rejeu idempotent lié à la même requête et au même utilisateur; ne pas accepter un identifiant réutilisé pour un contenu différent.
- Finaliser seulement après résultat valide; libérer une réservation échouée de façon sûre. Gérer les interruptions et expirations sans permettre une quatrième analyse ni facturer deux fois un même résultat.
- Ne pas compter les démonstrations, les erreurs de validation, les téléchargements ou les consultations des sauvegardes. Définir la régénération personnalisée comme nouvelle analyse, l'afficher avant consommation.
- RLS et accès serveur exclusivement pour les écritures; tests de concurrence, rejeu, erreurs, accès premium, remboursement, comptes distincts, abus. Aucun stockage de photo requis pour le compteur.
- Aucun déploiement Supabase tant que l'isolation test/production et la restauration ne sont pas vérifiées. Aucun changement de l'accès actuel.
- Interface: compteur restant retourné par serveur, message clair avant consommation, invitation premium après épuisement, pas de paiement automatique.
