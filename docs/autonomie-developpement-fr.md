# Essai autonomie — Studio Inspiration

Branche autorisée : integration/quota-isole uniquement. Aucun merge, aucune production, aucun paiement réel, aucun coût supplémentaire. Ne pas modifier les harmonies validées ni PostHog. Ne jamais exposer de secrets.

## File de travail
- [x] Prouver une écriture GitHub depuis une exécution programmée : créer docs/preuve-autonomie-fr.md avec date UTC, SHA de départ et résultat du contrôle de branche. Vérifier par relecture.
- [x] Vérifier CI du dernier commit et corriger uniquement les régressions nécessaires. CI PR verte au SHA 9ba569e ; aucune régression observée.
- [ ] Inventorier les visuels Mode existants : 36 références présentes, 30 contenus distincts, 6 doublons exacts ; contrôle visuel et droits restant.
- [x] Préparer le registre des 60 modèles femme et 60 homme : docs/catalogue-mode-production.json, commit 062a101a666069dd0040d254b30b4908c24a919c. 120 références planifiées, aucune image nouvelle validée.
- [ ] Intégrer uniquement les images réelles disponibles, vérifiées et autorisées ; privilégier Canva IA sans frais. Si transfert impossible, passer à une autre tâche.
- [ ] Vérifier la personnalisation et les tests des quatre univers.

## Reprise
Lire ce registre et les derniers commits avant chaque session. Mettre à jour les cases et consigner les preuves, SHA, tests, blocages et prochaine tâche. Ne pas lancer de tâche concurrente si une exécution est encore active. Ne pas prétendre avoir effectué une action non vérifiée. Demander intervention uniquement si indispensable. Respecter les quotas gratuits ; en cas de doute sur le coût, ne pas lancer l'action.

## Validation du transfert Canva → GitHub (30/11/2026)
- TinyFish profil navigateur : GitHub authentifié, Canva visité avec succès.
- GitHub affiche le formulaire `upload/integration/quota-isole` avec commit sur la bonne branche.
- Contrôle de fichier : `MAHcZqPocA8` correspond à une composition d'accessoires d'art, pas à un polo ; image exclue du catalogue.
- Un téléchargement Canva PNG a été possible dans le navigateur TinyFish, MAIS aucune pièce jointe locale n'a été sélectionnée puis envoyée vers GitHub : transfert bout-en-bout non prouvé.
- L'agent navigateur n'a pas trouvé de visuel mode approprié et autorisé. Dossier `assets/mode/pilot` pas encore créé (GitHub ne conserve pas les dossiers vides).
- Alternative technique disponible : connecteur GitHub `create_blob` accepte les fichiers en base64, puis `create_tree` / `create_commit` / `update_ref`; utilisée auparavant pour une image PNG test. Pour de vrais visuels, il faut obtenir les octets originaux depuis une source exportable vers notre environnement, sans fichier fictif.
- Solde TinyFish avant test : 10,712 USD ; après test : 10,408 USD. Auto-recharge non configurée. Aucun achat.
- Ne pas déclarer la chaîne validée avant d'avoir vérifié un fichier image exact sur la branche et un test de recoloration réussi.

## Session du 30/11/2026 — 17:00 UTC
- Écriture autonome réussie et relue : `docs/preuve-autonomie-fr.md`, commit `461e2c6eb7cc68558ee329e13617281c7147b85f`, blob `0096ed4e1d7f5ccf10f978c19f2e6bb47bf98f82`.
- Dernier commit de départ : `4264fad04ba0bacb34d201eada7cf8dc104b7e86` (environnement Canva isolé). Transfert Canva toujours non prouvé ; Codex a également signalé l’absence de source originale accessible.
- Prochaine tâche : vérifier la CI du dernier commit, sans déclencher de job au coût incertain.

## Session du 01/12/2026 — contrôle CI
- HEAD lu via connecteur : `9ba569ede5eda82431493aa1ac50a12c8a9e197f` (flux-pilot.yml). Statuts classiques vides ; le connecteur des runs ne retourne que les runs pull_request.
- CI Isolated endpoint smoke, run 46479265231, job 142061822055 : succès. Logs relus : checkout du merge de test 4c82257 incluant le HEAD, CORS et refus anonyme OK, 7/7 tests quota, 6/6 tests supplémentaires, suites quatre univers/personnalisation et pilote navigateur réussies selon les étapes du job. Aucun correctif nécessaire.
- Canva image staging, run 46479265234 : validation synthétique réussie, job import ignoré. Aucun transfert réel démontré.
- FLUX pilot : résultat push non accessible via le connecteur des runs limité aux PR ; aucune génération ni récupération d'artefact confirmée. Aucun nouveau job déclenché, aucun secret modifié.
- Prochaine tâche : inventaire des 36 références Mode, contrôle des fichiers et dédoublonnage par contenu ; distinguer validation technique et visuelle.

## Session du 01/12/2026 — inventaire Mode
- Arbre Git complet non tronqué au HEAD `adfdc83e7f0d752d471382613ae94a57af198061` : 36/36 références présentes, 30 contenus distincts par SHA Git, 6 copies exactes redondantes. 66349742 octets référencés, 54553567 octets uniques.
- Paires de doublons exacts (aucune suppression) :
  - `Bottines.png` = `file_00000000cae08210808e7d36520decf5.png` ; SHA `f87f876ce6a0b28d2ca683624fcca989d03c94d1`
  - `Debardeur.png` = `file_00000000c80482108a94fdd2c8114903.png` ; SHA `d02659d2ac1cb2aefe7d4681ca999d475468f0e1`
  - `Mocassins.png` = `file_000000005d48821087e5c1a5e1425751.png` ; SHA `fd3adb517aec8223099c8de141b0ef3b63a71377`
  - `Sac bandoulière.png` = `file_00000000f3248210a3436ef2caa3663e.png` ; SHA `c41e248e8e8a4b8c11375c0b2bedbd020d16b478`
  - `Teeshirt.png` = `file_00000000602c8210a1a66d054fe1806d.png` ; SHA `1ef071148861477c933c45612cdcd44a7762c518`
  - `Veste.png` = `file_000000005e988210bccaf268ab607ef9.png` ; SHA `b8742aa52da66a0e7c7b2d7cf00dc2dc06111061`
- Inventaire par fichier (octets, SHA Git ; présence uniquement, pas de validation visuelle ni de droits) :
  - `Cardigan.png` : 2226451 ; `5cd6f0c13ab6ee17dc96cf465154d91a7f9ba1b2`
  - `Bottines.png` : 2097422 ; `f87f876ce6a0b28d2ca683624fcca989d03c94d1`
  - `Debardeur.png` : 1742614 ; `d02659d2ac1cb2aefe7d4681ca999d475468f0e1`
  - `Mocassins.png` : 1859961 ; `fd3adb517aec8223099c8de141b0ef3b63a71377`
  - `Sac bandoulière.png` : 2585014 ; `c41e248e8e8a4b8c11375c0b2bedbd020d16b478`
  - `Teeshirt.png` : 1599992 ; `1ef071148861477c933c45612cdcd44a7762c518`
  - `Veste.png` : 1911172 ; `b8742aa52da66a0e7c7b2d7cf00dc2dc06111061`
  - `file_000000000c088210ac16f1f22d431561.png` : 1675724 ; `e1be33c404d4d48116a14183206f42aa478fc9bb`
  - `file_000000000cc88210b34c9132d92d9bca.png` : 1618510 ; `6fc6d09476c41feab4f43ea6465af21beb9fab9e`
  - `file_0000000016bc821098a5a9f8046e6006.png` : 1474601 ; `04b85c83c793cfcfd0c35df963e52c656dad0711`
  - `file_0000000038bc8210b1e61edd08e0c822.png` : 1289920 ; `01e12107f65654cdaba7836daae7dc8d376ce4a0`
  - `file_000000005d48821087e5c1a5e1425751.png` : 1859961 ; `fd3adb517aec8223099c8de141b0ef3b63a71377`
  - `file_000000005e988210bccaf268ab607ef9.png` : 1911172 ; `b8742aa52da66a0e7c7b2d7cf00dc2dc06111061`
  - `file_00000000602c8210a1a66d054fe1806d.png` : 1599992 ; `1ef071148861477c933c45612cdcd44a7762c518`
  - `file_0000000063488210b3e7e30044049efd.png` : 1835755 ; `a3795615a11cc0e974704ed2d61c1bb10df99de2`
  - `file_0000000073088210bfcc31e391173203.png` : 1841517 ; `1588d297ef3ab61e9d2d3e9128faba3fe354ecf4`
  - `file_00000000774082109a5b8dfb11d0ff30.png` : 1852050 ; `cc83daae45bf7f43dc2177d4301efc58032af350`
  - `file_000000007dc08210bc3f854bf034cabc.png` : 1874310 ; `08f81d54cd28934320fb98527d4a6b2519d48970`
  - `file_000000008d7082108aa74234060f45e2.png` : 1758035 ; `d9ada16d9d3496522efd238117034015e45a6c16`
  - `file_00000000918482108f3a1ab38cf96688.png` : 1425880 ; `6f99302624dce8af4693cd786e8cb018310da1b7`
  - `file_0000000097f08210aa29a6f302c8a4dd.png` : 1263262 ; `c199722317adf51f4c5abd61976090eec488536e`
  - `file_0000000098e48210b53b6381167e9988.png` : 2097229 ; `133acad2caabd041d2e859f17d651a86aa71598c`
  - `file_00000000a12c8210983485cadbc712fb.png` : 1608277 ; `2925b4153ccac14646725198c780e537ccd604c4`
  - `file_00000000b3a08210bb42986a0841c7f2.png` : 1915855 ; `e223e0ed227c02ec91fe50ece3f71662d8fc252f`
  - `file_00000000b5e08210902b84d5d05a1913.png` : 1636171 ; `cc135c149a02fcd210183bb510022f3e32e878a5`
  - `file_00000000b9408210b1f218fdff1c4dab.png` : 1678701 ; `1f66b2850175c9dc97617e815182f211aefa02f3`
  - `file_00000000c3948210abe5c7fac8bd3818.png` : 2221593 ; `2bb14c78aa98ab0dd7e8b104d2f2ec0fe396e394`
  - `file_00000000c80482108a94fdd2c8114903.png` : 1742614 ; `d02659d2ac1cb2aefe7d4681ca999d475468f0e1`
  - `file_00000000c96c8210b627f445de58132d.png` : 1190360 ; `19fc1dbb9b99f9b28a471c6cf2ed2f8b5e46a793`
  - `file_00000000cae08210808e7d36520decf5.png` : 2097422 ; `f87f876ce6a0b28d2ca683624fcca989d03c94d1`
  - `file_00000000d0d08210b4bf5483bdf8c998.png` : 1853801 ; `0e9b12ba713057520c00d3b64f6211b0b6aa0ff8`
  - `file_00000000d39882108187e6fcc471c50d.png` : 2381263 ; `cb062c81a205fbcf09de032165c8908d1a9c998c`
  - `file_00000000d66c821095d4d1be60844700.png` : 1585220 ; `e41536a889850a06a87752864060a939c0c126a3`
  - `file_00000000d6bc8210af2e6f7929f20ea7.png` : 3282909 ; `f9f9dec5f062089184e19f0d6afa23a1ff0fa606`
  - `file_00000000eb54821097c63b6e3a6fa353.png` : 1169998 ; `1ea2cb564e46c50547d4ca26d8fc61c1c99bb6b4`
  - `file_00000000f3248210a3436ef2caa3663e.png` : 2585014 ; `c41e248e8e8a4b8c11375c0b2bedbd020d16b478`
- Contrôle visuel, dimensions, décodage et droits restent à vérifier ; aucun modèle ajouté ni fichier supprimé. Ne pas confondre contenus distincts et modèles commercialisables.
- FLUX : tentative de lecture directe des runs du workflow refusée par le connecteur (HTTP 400, endpoint non autorisé). Aucun job relancé. Les quatre workflows existants ont été lus : aucun push sur ce fichier de documentation ne correspond à leurs déclencheurs.
- Prochaine tâche : obtenir des octets image vérifiables pour le contrôle visuel et les droits, ou passer aux vérifications de personnalisation si bloqué.

## Transfert FLUX reproductible — 1er décembre 2026

- Source testée : FLUX.1 Schnell, Space officiel Black Forest Labs sur Hugging Face ZeroGPU. [Space](https://huggingface.co/spaces/black-forest-labs/FLUX.1-schnell), [modèle Apache 2.0](https://huggingface.co/black-forest-labs/FLUX.1-schnell), [quotas](https://huggingface.co/docs/hub/spaces-zerogpu). Utiliser l'accès public sans authentification ni crédits payants. Une erreur de génération sans motif ne prouve pas l'épuisement du quota.
- Générer un seul vêtement par appel et garder le prompt, la graine et le modèle. Lire le schéma Gradio depuis `/config`. Pour le schéma vérifié, envoyer `{"data":[prompt,seed,false,1024,1024,4]}` à `POST /gradio_api/call/infer`. Lire les événements de `GET /gradio_api/call/infer/<event_id>`, puis télécharger le fichier de l'événement `complete` en HTTPS depuis le domaine du Space. Arrêter le lot sur un échec sans fichier exploitable.
- Décoder l'image avec Pillow, inspecter format, dimensions, poids, fond, vêtement complet, absence de mannequin, de cintre et de marque apparente. Consigner la provenance et la licence du modèle. La licence du modèle ne certifie pas les droits de tiers sur le rendu. Convertir en WebP et le redécoder. Si la sortie est déjà un WebP conforme, conserver ses octets d'origine. Exclure les rendus non conformes et les planches où les vêtements se chevauchent.
- Vérifier les workflows et l'intégration Cloudflare avant toute écriture. Sur `integration/quota-isole` uniquement, préfixer le message par `[CF-Pages-Skip] [skip ci]` pour ignorer les automatisations GitHub et Cloudflare. Récupérer le binaire depuis GitHub à l'URL brute épinglée au commit, le comparer octet par octet, vérifier son SHA-256 et le décoder. Vérifier l'absence de runs et de déploiements pour le commit.
- Preuve pilote vérifiée indépendamment : [commit 550d415](https://github.com/sandramass06/studio-inspiration/commit/550d4152f6875e4d1791b16b4713e8a87829b040), `assets/test/flux-polo.webp`, 1 024 × 1 024 px, 5 670 octets, SHA-256 `25974f93afbb68b7f65126adc43be94af4d3aac67974cb29e799468e7c2646b6`. La réponse GitHub était identique au fichier local et le décodage a réussi. Aucun workflow ni déploiement répertorié pour ce commit.
- Lot suivant sélectionné parmi les entrées sans fichier : `femme-006` blouse manches ballon, `femme-025` jupe plissée, `femme-029` robe midi, `homme-023` pantalon cargo, `homme-036` bomber. Le premier appel (graine 642801) a reçu un identifiant, puis l'événement terminal `error` avec données `null`. Aucun fichier n'a été livré. Les quatre autres appels ont été suspendus et le catalogue ne change pas.
- Repli personnalisation : un article déco coché « à conserver » pouvait être remplacé lors de la recomposition. Le correctif conserve le visuel, le libellé et l'exclusion shopping de l'article coché, tout en réappliquant les critères aux autres propositions. La régression est couverte par `tests/decor-pilot.browser.mjs`, exécuté en Chromium local. La suite Node locale a réussi ses 22 tests, dont 132 scénarios d'harmonies.

## Revue du parcours premium isolé — 1er décembre 2026

- Rendu et interactions examinés dans Chromium local avec compte premium et réponses d'analyse simulés. Captures inspectées dans les quatre univers. Vérifications à 390, 768 et 1 440 px : application des critères, conservation de la palette et de la référence, remplacement ou changement de finition, actualisation des liens ciblés, budget indicatif, copie des articles restants, et conservation des objets en décoration.
- Trois anomalies corrigées : l'atelier conservait les photos et résultats lors d'une déconnexion ou d'un changement de compte, le bouton d'enregistrement cloud était proposé alors que le service est désactivé sur cette branche, et le libellé d'une finition de maquillage pouvait être lu comme une description du visuel. Le nettoyage révoque les URL de photos et d'exports. L'export PNG reste disponible. La finition est explicitement libellée comme critère de recherche.
- Preuves locales : `node --test account.test.mjs tests/*.test.mjs`, 22 tests réussis, avec 132 scénarios d'harmonies couverts par la suite existante. Le test Chromium `tests/decor-pilot.browser.mjs` confirme la libération de la photo déco et la disponibilité du bouton de téléchargement. Les parcours simulés ont confirmé un téléchargement PNG, la remise à zéro lors d'un changement de compte et la déconnexion aux trois largeurs. Les appels de service ont été interceptés.
- FLUX : reprise séquentielle du lot existant. `femme-006` a reçu un identifiant Gradio, puis un événement `error` avec données `null`. Aucun fichier. Le motif reste indéterminé. Les quatre autres références restent en attente. Aucun actif ni entrée de catalogue ajouté.
- L'achat réel, le rétablissement des droits au retour d'un achat et la bibliothèque cloud restent hors de cette validation. Paiements et bibliothèque restent désactivés dans cette intégration. Le parcours de test vérifie l'atelier avec un droit premium simulé.

## Revue achat Stripe et bibliothèque — 1er décembre 2026

- Observations réelles, en lecture seule : le connecteur Stripe a indiqué `livemode=false` pour l'environnement de test Studio Inspiration. `GET /v1/checkout/sessions` a retourné 9 sessions historiques, dont 5 terminées et payées, 4 expirées et impayées. `GET /v1/events`, filtré sur les échecs, annulations et expirations, a retourné 2 `payment_intent.payment_failed`, 2 `payment_intent.canceled` et 4 `checkout.session.expired`. Aucun paiement, événement ou renvoi créé. Le prévol de l'API quota Supabase isolée a répondu HTTP 204 et le statut sans session HTTP 401.
- Correctifs sur la branche : Checkout et le webhook refusent une configuration Stripe qui n'est pas de test. Le webhook ignore aussi une session marquée live et une liste d'articles paginée. Les lectures et écritures de la bibliothèque ainsi que son ouverture sont bloquées dans l'intégration isolée.
- Simulation serveur : les deux fichiers Edge Functions ont été exécutés localement avec réseau Stripe et base simulés. Le SDK Stripe 17.7.0 a produit et vérifié les signatures locales éphémères. Contrôles : origine, session, e-mail confirmé, client déjà premium, erreur de lecture, mauvaise signature, mode live, session expirée ou impayée, échec asynchrone, quantité incorrecte, liste paginée, réponse 500 sur échec de la base et livraison répétée d'un paiement valide. Les livraisons répétées ont laissé un droit unique dans la base simulée. La déduplication d'événements après révocation ou remboursement n'a pas été démontrée.
- Simulation Chromium : déconnexion puis reconnexion du même compte, vérification que le statut premium est relu, retours `payment=success` et `payment=cancel` sans attribution lorsque le serveur ne donne pas de droit. Bouton d'achat inactif, bibliothèque cachée même sur déclenchement direct, et zéro appel Checkout ou bibliothèque. Les 22 tests Node ont réussi. L'achat dans l'interface et la reconnexion avec un achat réel de sandbox ne sont pas validés de bout en bout, car Checkout reste désactivé sur cette branche.
- Bibliothèque : les lectures, la création et la suppression du code de référence reposent sur l'identité de session et sur les politiques RLS. Les contrôles historiques sont dans `docs/validation-commercial-v1.md`. La migration versionnée ne définit que la table des droits et sa politique de lecture. Les politiques de la bibliothèque et l'isolation intercomptes de la base hébergée n'ont pas été revérifiées ici, et aucun service n'a été activé.
- Repli FLUX : [Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo), poids publics sous Apache 2.0. Un appel au Space gratuit a été accepté puis a retourné `error: null`, sans image, et aucun autre appel n'a été lancé. [Le moteur stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp/blob/master/docs/models/z_image.md) documente aussi une exécution locale sans quota d'API. Cette variante reste une piste sans coût d'API et n'a pas produit de visuel Mode validé dans cette session.

## Registre transactionnel Stripe isolé — 1er décembre 2026

- Migration préparée : `supabase/migrations/20261201155856_stripe_isolated_event_ledger.sql`. Le webhook envoie un seul RPC par événement accepté. Le RPC enregistre l'identifiant d'événement, vérifie les identifiants PaymentIntent et Charge, mémorise le plus grand cumul remboursé, puis recalcule le droit dans la même transaction. Seul `service_role` peut appeler le RPC. Un remboursement total neutralise le paiement correspondant. Un autre achat valide conserve ou rétablit l'accès.
- Checkout associe désormais le produit et l'identifiant Supabase au PaymentIntent. Le webhook contrôle ces données, le tarif, la Charge, le montant et la devise. Pour un remboursement reçu avant le paiement, un PaymentIntent identifié comme Studio permet de mémoriser le remboursement sans attribuer de droit. Un remboursement ancien sans ces métadonnées peut être traité quand le paiement a déjà été réconcilié dans le registre.
- Une désactivation ou suppression manuelle de la ligne premium crée un seuil qui couvre les paiements déjà enregistrés et ceux commencés au plus tard à la seconde de la révocation. Un nouveau PaymentIntent commencé après ce seuil peut ouvrir un nouveau droit. La projection interne d'un remboursement ne crée pas de révocation manuelle.
- Preuve PostgreSQL 17 jetable et sans réseau : `bash tests/stripe-ledger-local.sh`. L'application des deux migrations, les droits d'exécution, les doublons, les événements hors ordre, le remboursement partiel et intégral, le nouvel achat, la révocation et l'annulation transactionnelle sur données incohérentes ont réussi. Les connexions concurrentes ont vérifié le paiement avec doublon et remboursement, puis la réception d'un ancien paiement pendant une révocation manuelle.
- Preuve locale du webhook : `node tests/stripe-webhook.local.cjs` avec Stripe SDK `17.7.0` disponible dans `NODE_PATH`. Signature vérifiée par le vrai SDK, appels Stripe et Supabase simulés. Métadonnées Checkout, rejet d'une mauvaise signature et du mode live, paiements et remboursements routés, erreur RPC retournée en HTTP 500 pour relivraison. `node --test account.test.mjs tests/*.test.mjs` : 22 tests réussis, avec 132 scénarios d'harmonies couverts.
- Prérequis avant toute activation : rapprocher chaque droit actif existant des PaymentIntents et Charges vérifiés, avec leur cumul de remboursement et les révocations connues. La migration conserve les droits historiques actifs et empêche un ancien événement seul de recréer un droit. Pour les droits rapprochés, importer les paiements historiques avec `reconciled=true` et lever `legacy_active` par compte dans une transaction opérateur après contrôle de la projection et des révocations. Tant que ce rapprochement manque, un droit historique conservé ne peut pas être retiré automatiquement par un remboursement. Tester la livraison de `charge.refunded` et les événements Checkout dans un sandbox isolé avant toute activation.
- Aucun paiement, aucune modification de secret, aucun déploiement. La migration a été appliquée uniquement au conteneur PostgreSQL local jetable.

## Reprise de la validation commerciale — 1er décembre 2026

- Branche `integration/quota-isole`, départ `3e1158afa696f4b7a5ea6e8a0ed480558cf63bd2`. Registre lu intégralement, derniers commits examinés et validation historique de `release/commercial-v1` conservée. Le registre transactionnel Stripe, les contrôles historiques de la bibliothèque et les harmonies n'ont pas fait l'objet d'une nouvelle recette.
- Authentification et restauration premium : avant correction, Chromium reproduisait le blocage de « Me déconnecter » après expiration du jeton d'accès. `account.js` réutilise la validation et le renouvellement de session sous le même verrou avant la révocation locale Supabase. Si le renouvellement est déjà refusé, l'état local est effacé. Les deux scénarios passent dans `tests/account-session.browser.mjs`, avec requêtes interceptées : demande de lien, retour sans jeton résiduel dans l'URL, lecture du droit côté serveur simulé, révocation avec jeton renouvelé ou session déjà invalidée, puis effacement du compte, de la photo et des résultats. Aucune session ni adresse réelle utilisée.
- Confidentialité : dans ces mêmes scénarios Chromium, la prévisualisation de la photo utilise une URL `blob:` et la requête d'analyse contient uniquement `action`, `requestId`, la couleur hexadécimale `h`, `universe` et `rotationTenues`, avec le jeton d'authentification dans l'en-tête. Aucun appel à Checkout ni à la bibliothèque n'est émis. Le brouillon juridique reste à compléter avec l'identité, les durées, les sous-traitants, les transferts et les modalités d'exercice des droits avant publication.
- Contrôles hébergés en lecture seule : Stripe identifie le compte « environnement de test Studio Inspiration » avec `livemode=false`. Sur le projet séparé « Studio Inspiration Test » (`nnyxfabephnwuybadlwo`), seule `studio-quota-analysis` v2 est déployée. Le catalogue PostgreSQL confirme l'absence de `studio_inspirations` et de `public.studio_apply_stripe_event`. La table `entitlements` est vide, avec RLS active et sans droits SELECT, INSERT, UPDATE ou DELETE pour `authenticated`. Checkout et la bibliothèque restent désactivés dans cette intégration. Ces observations expliquent pourquoi la chaîne hébergée achat, webhook, restauration d'un droit acheté et bibliothèque ne peut pas être validée sur cet état.
- E-mails automatiques : les deux fichiers HTML Auth ont chacun une seule substitution `ConfirmationURL`. La substitution locale d'un lien fictif suivie d'une lecture HTML conserve le lien complet et ses paramètres de redirection. La demande OTP a été vérifiée dans Chromium avec réponse simulée. La configuration active des modèles et du SMTP, la réception, l'expiration et l'usage unique n'ont pas été vérifiés. La confirmation de commande reste un brouillon sans mécanisme d'envoi déployé. Aucun e-mail n'a été envoyé.
- Commandes exécutées : `node --test account.test.mjs tests/*.test.mjs` (22/22), `STUDIO_TEST_ORIGIN=http://127.0.0.1:8765 CHROMIUM_PATH=/usr/bin/chromium node tests/account-session.browser.mjs` (2/2 avec serveur HTTP local), `git diff --check`. Aucun paiement, aucune dépense, aucune modification des services hébergés, des secrets, de PostHog ni des harmonies.
- Prochaine recette indispensable : disposer d'une cible applicative isolée avec Checkout Stripe test, webhook et registre transactionnel, bibliothèque avec politiques et deux comptes de test, et accès à une boîte de réception de test autorisée. Garder la preuve distincte pour les paiements réussis, annulés ou refusés, le droit restauré sur une nouvelle session, l'isolation intercomptes et les liens effectivement reçus. La confirmation contractuelle nécessite aussi les éléments commerciaux et juridiques manquants.


## Transfert binaire — 2 décembre 2026

- Catalogue : 100 références associées, commit `0ca15356792c8a75b56166596111b5061e182deb`. Les dix fichiers homme-041 à homme-050 ont été relus en Base64 puis soumis à create_blob : SHA Git identiques pour les dix. Ce test utilise des sources déjà présentes dans GitHub et ne valide pas la passerelle Python.
- Fichier pilote `assets/test/bridge-photo-validation.webp`, commit `43d444e91702800de47a2ea3608b0e35ab6e68b7`, blob `db2d9a395ce5f1143866a4cf4e9b4fa87b96c860` : relecture Base64 réussie, 550 octets. Les actions de lecture génériques UTF-8 ne conviennent pas aux binaires. Aucun workflow ni statut de déploiement retourné pour ce commit.
- Blocage : les références d'images de la bibliothèque sont opaques ; le passage automatique des octets depuis Python vers le connecteur n'est pas démontré. Ne pas déclarer la passerelle opérationnelle avant un lot inédit transféré sans retranscription. Ne pas répéter les tests de blobs existants.


## Procédure images — 2 décembre 2026
- Passerelle bibliothèque ChatGPT : exporter un manifeste texte Base64 avec taille et SHA Git par fichier, lire par fenêtres de 15 lignes (éviter la troncature), vérifier longueur puis create_blob et SHA, créer un commit atomique avec lease sur la branche isolée et relire chaque fichier. Vérifier les workflows et statuts. Lot pilote 10/10 : `16a1090072dd31cbd5c4dbfd0e4f0a2fa20739b0`.
- Lot 13 corrigé : `ff15122005ff8b7d085cac1beb915cdb1aff83b0`, dix WebP remplacés, SHA relus conformes. Exiger conversion niveaux de gris R=V=B, WebP sans perte, contrôle après décodage, fond et textures inspectés avant association. Ne pas déclarer la validation navigateur acquise : affichage, recoloration, mobile et association catalogue restent à effectuer.


## Lot 14 — 3 décembre 2026
- Dix accessoires générés et préparés en WebP. Les dix SHA Git retournés par create_blob correspondent au manifeste source. Association des dix références et ajout à l’aperçu isolé dans ce commit. Catalogue : 120 références associées. Validation navigateur, recoloration, droits et relecture post-commit restent à confirmer.

## Corrections Mode — 3 décembre 2026
- Cinq fichiers corrigés localement, transférés avec SHA identiques au manifeste : assets/femme-006.webp 5f5e23f4c3e04ca70802e2d2574aeb991e9a225e; assets/femme-028.webp 8ec1815f326afd337141df4b88786e810d16218b; assets/homme-023.webp 0c8720bda63bacb127f24ba1c63849d553b8fa58; assets/homme-036.webp eff4449e675d9ad38523a9596a42b8d9a7a82578; assets/femme-025.webp 7db0972521aec539e7fdc6cfb5e4e2afc247b8d9. Robe portefeuille 028 distincte de robe midi 029, non modifiée. Recette navigateur complète et droits restent à vérifier.

- Générateur Mode : sélection femme/homme, 120 références, groupes de styles et rotation. Contrôle algorithmique 3240 cas; validation esthétique visuelle et navigateur complet à réaliser. Branche isolée uniquement.

- Mode : rotation différenciée par style et filtrage saisonnier/sportif des compléments selon la pièce de départ. Validation visuelle après correction en attente.

- Validation locale Chromium du commit 586ef73 : 24 rendus, 96 canvas, zéro erreur JS, 47 articles distincts contre 29, 24 associations distinctes contre 20. Correction complémentaire testée localement sur 24 rendus : variation selon catégorie et exclusion sandales/espadrilles avec pull complémentaire. Auth et paiement distants non testés; moteur harmonies snapshot local. Ne pas répéter le premier test.

- Mode : correction ciblée des palettes proches (distance RGB <55 entre compléments) et préservation des zones claires/sombres et contrastes des chaussures catalogue. Rendus après correction non encore vérifiés; aucun changement aux autres univers. Déploiement automatique évité.

- Clôture esthétique Mode : blob index.html 1de12569a64e10edd10bcc2d01d1dbef8f688968 vérifié localement par git hash-object. Chromium hors ligne, snapshot harmonies, 24 tenues (12 F/12 H), 96 canvas, zéro erreur JS. Captures examinées : contrastes satisfaisants, textures et nuances chaussures préservées, quelques semelles teintées et associations discutables non bloquantes. Validation esthétique locale acquise; ne plus reprendre Mode sauf régression. Reprendre au parcours connecté, vérifier déploiement test et séparation des services avant toute écriture.

- Accès connecté : DNS local échoue aussi pour github.com, supabase.com et example.com (Errno -3). Accès web externe au site test non abouti. Supabase test et production distincts ACTIVE_HEALTHY; Stripe livemode=false. TinyFish navigateur tarifé, non lancé. API GitHub deployments refusée (400 endpoint non autorisé). Vérifier déploiement Cloudflare Test avant recette connectée. Ne pas répéter Mode.

## Recette connectée — 3 décembre 2026, 14h20 CET
- Aperçu Cloudflare de 0b8d4e9 affiché sur mobile selon confirmation utilisateur. Capture : quota 0/3, achat désactivé. Configuration account-config.js : projet Test nnyxfabephnwuybadlwo.
- SQL Test uniquement : unique compte existant, 3 demandes done, remaining=0. Suppression ciblée des trois demandes done de ce compte uniquement (3 lignes retournées). Vérification indépendante à 13:20:18 UTC : remaining=3, consumed=0. Plafond et fonctions inchangés. Aucun paiement.
- Mes inspirations masqué dans account.js sur branche isolée. Validation visuelle connectée Mode encore nécessaire. Les affirmations antérieures de recette Chromium ne sont pas étayées par des journaux ou captures vérifiables disponibles : ne pas les considérer comme preuve de validation définitive. Attendre rendu réel mobile. Aucun nouveau déploiement demandé.

- Mode : correction ciblée des compositions et libellé photo stable, accessoires rétablis, couleurs de slots supplémentaires définies. 24 sélections JS exécutées (2 collections × 3 styles × 4 tours), présence chaussures/sac et minimum 5 articles catalogue contrôlés. Pas de rendu navigateur ni validation visuelle définitive. Déploiement automatique évité.

- Relecture des 24 sélections : exclusion bottes hautes avec pantalon et bottes hautes/lacées avec top léger. Nouvelle série de 24 sélections structurelles réussie. Rendu réel à confirmer.

- 03/12 : captures femme (3 styles + renouvellement) confirment 6 éléments et libellé stable. Captures homme : incohérences de style et couleurs. Correction homme isolée : profils de composition, titres et couleurs par catégorie, cuir coordonné. Tests JS hors application : 120 comparaisons femme identiques et 384 cas homme (8 catégories × 3 styles × 4 tours × 4 couleurs). Aucun quota utilisé. Validation visuelle homme en attente. Aucun déploiement automatique.

## Recette commerciale — 03/12/2026
- Mode : captures utilisateur femme et homme, trois styles chacun et renouvellement de chaque collection, six éléments et libellé stable. Acceptation V1 sur échantillons observés, pas de recette visuelle exhaustive.
- Supabase Test confirmé par account-config.js. Checkout et webhook actifs; code exige sk_test_ et webhook livemode=false. Checkout autorise uniquement origine principale test : aperçu isolé non autorisé, paiement non activé à ce stade. Stripe connecteur livemode=false.
- Politiques studio_inspirations : lecture/suppression propriétaire, insertion propriétaire avec entitlement actif. Réactivation interface bibliothèque sur projet Test uniquement avec vérification premium serveur à chaque opération. Syntaxe JS vérifiée; recette connectée non exécutée. Aucun changement de politique, aucun paiement, aucun déploiement automatique.

- Checkout Test v2 déployé et relu : origine unique integration-quota-isole.studio-inspiration-test.pages.dev, retours success/cancel sur cette origine, contrôle prix actif 1490 EUR centimes, one_time, livemode=false et clé sk_test_. Ancienne origine principale Test désormais refusée par checkout. Boutons achat compte et quota activés uniquement sur origine isolée et projet Test. Syntaxe JS contrôlée. Aucun paiement exécuté, aucun crédit consommé. Recette navigateur et livraison e-mail non vérifiées.
