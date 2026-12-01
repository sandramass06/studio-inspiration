# Essai autonomie — Studio Inspiration

Branche autorisée : integration/quota-isole uniquement. Aucun merge, aucune production, aucun paiement réel, aucun coût supplémentaire. Ne pas modifier les harmonies validées ni PostHog. Ne jamais exposer de secrets.

## File de travail
- [x] Prouver une écriture GitHub depuis une exécution programmée : créer docs/preuve-autonomie-fr.md avec date UTC, SHA de départ et résultat du contrôle de branche. Vérifier par relecture.
- [x] Vérifier CI du dernier commit et corriger uniquement les régressions nécessaires. CI PR verte au SHA 9ba569e ; aucune régression observée.
- [ ] Inventorier les visuels Mode existants : 36 références de fichiers recensées, contrôle visuel et dédoublonnage par contenu restant.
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
