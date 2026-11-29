# Validation avant lancement — 29 novembre 2026
Branche release/commercial-v1 uniquement. Ne pas publier main, activer Stripe réel, engager des frais ni retoucher les harmonies validées.

## Confirmé
- Supabase : RLS active sur entitlements, studio_inspirations et studio_payment_transactions ; lecture anon et UPDATE authenticated refusés ; fonctions privilégiées non exécutables par les clients. Aucune alerte critique du dernier audit. INFO registre sans politique volontaire ; WARN protection mots de passe à examiner sans changer de forfait.
- Stripe test : trois paiements réussis, une session ouverte impayée sans transaction associée ; cette session appartient à un compte déjà actif et ne valide donc pas le refus d'accès d'un non-acheteur. Achat, remboursement partiel et total, rachat précédemment validés.
- PostHog : IP anonymisées, autocapture, replays, logs console et performances désactivés. Code limité au domaine de test ; sept contrôles simulés réussis. Tableau de bord test https://eu.posthog.com/project/372192/dashboard/1161841 : six événements, trois graphiques, aucune donnée reçue à ce stade. Pas de mesure de conversion client unique : identifiant renouvelé à chaque chargement. Les ventes restent dans Stripe.
- PWA : manifeste JSON valide, icône SVG et thème référencés. Aucun service worker ; installation réelle et compatibilité iOS/Android à vérifier. Ne pas mettre en cache les données privées.
- Modèles email français et brouillon juridique déjà présents dans docs.

## Work — tâches restantes
1. Confirmer déploiement de la branche test et GitHub Actions. Contrôler les visuels des quatre univers et téléchargement sans retoucher le moteur.
2. Configurer POSTHOG_PROJECT_TOKEN dans l'environnement de build test, exécuter node scripts/configure-analytics.mjs. Vérifier consentement, refus, retrait et réception des six événements sans données personnelles. Ne pas activer la collecte publique.
3. Tester paiement annulé puis refusé avec compte neuf sans accès ; vérifier absence de transaction et de droit d'accès. Stripe test uniquement.
4. Appliquer les modèles français Supabase Auth et tester réception, expiration et redirection des liens. Examiner protection mots de passe sans frais.
5. Tester installation Android/iOS, ajouter icônes PNG 192/512 et apple-touch-icon si nécessaires ; aucun cache privé.
6. Contrôler mentions légales, CGV, confidentialité et parcours de rétractation. Ne pas publier avant identité professionnelle, fiscalité, médiateur et conditions d'accès confirmés.
7. Rapport final : résultats, preuves, anomalies bloquantes et tâches différées. Ne pas refaire les réglages validés.

## Mise à jour des contrôles
- Messages de paiement annulé et confirmation en attente : commit ecb725b6a269e5fe53fc54e22217cb34803c9684 ; cinq simulations réussies.
- FAQ et maintenance : docs/faq-fr.md et docs/maintenance-fr.md disponibles.
- Tests analytics : tests/analytics.test.mjs, dix simulations réussies ; ajout au workflow GitHub Actions. Aucun rapport Actions accessible pour le commit 9e68b51f0f2b2711627ae119e8a5d108f92ee1a1.
- PostHog : cinq paramètres de confidentialité revérifiés ; configuration source sans token. Injection au build test et réception réelle à confirmer.
- Icônes PNG : intégration non confirmée ; manifeste SVG actuel conservé.
- Aucun changement des harmonies ni de main. Aucun paiement réel.
