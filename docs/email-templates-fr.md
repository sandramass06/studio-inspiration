# Modèles Supabase — français
À appliquer dans Auth > Email Templates avant lancement.

## Connexion par lien magique
Objet : Votre lien de connexion — Studio Inspiration

Bonjour,

Cliquez sur le lien suivant pour accéder à votre espace Studio Inspiration :

<a href="{{ .ConfirmationURL }}">Ouvrir mon espace</a>

Ce lien est personnel et temporaire. Si vous n’avez pas demandé cette connexion, ignorez ce message.

L’équipe Studio Inspiration

## Confirmation d’adresse
Objet : Confirmez votre adresse — Studio Inspiration

Bonjour,

<a href="{{ .ConfirmationURL }}">Confirmer mon adresse e-mail</a>

Si vous n’êtes pas à l’origine de cette demande, ignorez ce message.

L’équipe Studio Inspiration

## Versions HTML prêtes à appliquer

- Connexion : `supabase/templates/magic-link.html` ; objet **Votre lien de connexion — Studio Inspiration**.
- Confirmation : `supabase/templates/confirm-email.html` ; objet **Confirmez votre adresse — Studio Inspiration**.

Les boutons conservent `{{ .ConfirmationURL }}` fourni par Supabase. Aucun jeton, lien de session réel ou domaine de retour n’est codé en dur.

Avant application : vérifier dans le tableau de bord le Site URL et toute la liste des Redirect URLs. Les modèles Auth s’appliquent au projet Supabase entier, pas à une branche GitHub. Si le projet dessert aussi la production, ne rien appliquer dans ce projet.

Validation de livraison encore nécessaire après accès au tableau de bord : vérifier le périmètre, comparer les modèles actifs, puis, seulement si isolé, appliquer les deux modèles et leurs objets et tester un lien réel sur la version de test. Une prévisualisation HTML ne prouve ni l’envoi, ni l’expiration, ni l’usage unique d’un lien réel.
