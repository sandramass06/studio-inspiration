# Maintenance et reprise — procédure interne
- Conserver main intacte jusqu’à validation commerciale. Toute correction sur une branche dédiée, avec tests et revue.
- Avant modification, noter le SHA GitHub déployé, les versions des fonctions Supabase, les paramètres Cloudflare et les identifiants Stripe (jamais les secrets dans GitHub).
- Vérifier les sauvegardes Supabase disponibles dans le forfait actuel et leur rétention ; ne pas souscrire de service payant sans accord. Export sécurisé des données si nécessaire, accès restreint, durée limitée.
- En cas de régression front-end, redéployer le dernier commit validé depuis Cloudflare. Ne pas restaurer la base ou les paiements pour une simple régression visuelle.
- En cas de paiement incohérent, comparer Stripe et le registre Supabase, vérifier les notifications signées et leurs erreurs. Ne pas attribuer de droits manuellement sans justification.
- En cas de fuite suspectée, suspendre la fonctionnalité concernée, révoquer les secrets exposés, analyser les journaux et évaluer les obligations de notification.
- Tester la restauration sur environnement isolé avant toute restauration réelle. Aucune suppression de données clients sans autorisation.
- Après chaque correction : vérifier connexion, accès, génération, sauvegarde, téléchargement et absence de régression. Ne pas refaire les réglages d’harmonies sans anomalie reproductible.
