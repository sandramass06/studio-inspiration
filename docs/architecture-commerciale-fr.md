# Architecture commerciale — préparation
29 novembre 2026. Document de conception, pas implémentation.
## Mesures en lecture seule
pg_database_size 13 342 387 octets; studio_inspirations 1 548 288 octets; 5 lignes; image moyenne 280 201 octets, maximum 404 031. Colonne image utilisée directement via REST. À 5 sauvegardes/utilisateur, 100/1000/10000 utilisateurs donnent environ 140 Mo/1,4 Go/14 Go de contenu brut avant overhead. Petit échantillon, extrapolation non garantie. Ne pas imposer de perte de qualité ou supprimer les sauvegardes acquises.
## Modules
Catalogue versionné indépendant des harmonies: id stable, univers, catégories, audience femme/homme/mixte selon modèle, styles, saisons, occasions, matières déclarées, asset, masque, provenance, état de validation. Les modèles sans preuve sont exclus du nouveau catalogue commercial. Les recommandations visuelles utilisent le catalogue séparément du moteur couleur existant; aucun changement des palettes validées. Prévoir tests de diversité et fallback.
Shopping: construction de requêtes locales à partir de métadonnées validées et couleur; pas de prix ni de stock inventés; aucune collecte marchand non autorisée; adaptateur futur pour catalogues licenciés.
Sauvegarde: évaluer stockage structuré avec version du modèle et rendu déterministe, ou fichier privé avec RLS, mesurer fidélité et coût; préserver lecture des anciens JPEG. Aucun changement de schéma avant sauvegarde/restauration et vérification séparation.
Quotas: trois analyses gratuites hypothétiques, compteur atomique serveur, protection abus, accès acquis maintenu.
## Licences
index.html charge html2canvas 1.4.1 via jsDelivr, licence MIT confirmée https://www.npmjs.com/package/html2canvas ; conserver notices. Pas de LICENSE ni package.json à la racine sur branche (404), ne pas inférer l'absence de licence des dépendances. Inventaire complet restant.
## Blocages
Antériorités marque: recherche web ciblée non concluante, recherche directe registres INPI/EUIPO et similarités nécessaire. Provenance individuelle des images non attestée. Vérification de facturation réelle, projets séparés et restauration non terminée. Aucun changement fonctionnel, paiement ou plan.
