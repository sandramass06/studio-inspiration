# Validation commerciale — 29 novembre 2026

Périmètre : release/commercial-v1, https://studio-inspiration-test.pages.dev/ uniquement. Version publique inchangée. Aucun paiement réel ni changement de plan.

## Vérifié

- Export depuis l’atelier : PNG récupéré, décodage complet vérifié, 1752 × 3350 pixels. Inspection visuelle : titre, visuels et conseils présents.
- Export robuste : Blob PNG et lien visible de téléchargement lorsque le lancement automatique ne démarre pas. URLs libérées au renouvellement des résultats.
- Mes inspirations : ajout depuis l’interface, confirmation, consultation et filtres vérifiés sur une inspiration créée pour cette validation. Inspiration de validation conservée.
- Image sauvegardée récupérée : JPEG valide, 1255 × 2400 pixels. Liens de téléchargement préparés sous forme de Blob et libérés au changement de liste.
- Isolation Postgres : simulation des deux rôles authentifiés avec les identités de deux comptes de test existants. Lecture et suppression inter-comptes refusées ; insertion avec un propriétaire falsifié et insertion par un compte sans achat refusées ; lecture et suppression par le propriétaire autorisées. Test de suppression exécuté dans une transaction annulée, puis présence de l’inspiration vérifiée.
- RLS activée sur entitlements et studio_inspirations ; les clients n’ont pas de permission de modification des achats.
- Fonction privilégiée publique : permission EXECUTE absente pour anon et authenticated.
- Session retrouvée après réouverture du navigateur ; six tests existants d’accès et de validation de l’URL de paiement réussis.
- Stripe connecté en mode test uniquement. Historique : un paiement de test de 1490 centimes EUR est terminé et payé, avec une attribution active correspondante. Ceci ne remplace pas une nouvelle validation de bout en bout.

## Restant

- Connexion avec le compte de test sans achat, puis nouveaux scénarios de paiement réussi, annulé et refusé depuis l’application ; vérifier le retour, l’attribution serveur et la récupération de l’accès après reconnexion.
- Déconnexion et changements de compte à vérifier dans ce parcours.
- Alerte Supabase restante : auth_leaked_password_protection. Aucune modification globale ou payante appliquée. Référence : https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- Mentions légales, CGV et confidentialité à préparer après les tests d’achat ; informations professionnelles et situation de lancement à confirmer avant publication.
- Revue finale complète avant tout lancement public. Aucun lancement public ni paiement réel autorisé par ce document.
