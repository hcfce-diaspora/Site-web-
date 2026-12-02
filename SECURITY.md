# Sécurité

## Règles du dépôt

- Le dépôt est **public pendant le développement**. Il ne contient **aucun secret** (mot de passe, clé `service_role`, jeton) et **aucune donnée personnelle**.
- Les fichiers `.env*` sont exclus par `.gitignore` ; seul `.env.example` (sans valeur réelle) est publié.
- Avant la mise en ligne, le dépôt repasse en **privé** (offre Vercel Pro).

## Protection des données

- Toutes les tables Supabase ont des règles **RLS** (Row Level Security) : la clé publique `anon` seule ne donne accès qu'à ce que ces règles autorisent.
- Données hébergées dans l'Union européenne.
- L'espace d'administration exige un compte, un mot de passe et la double authentification.

## En-têtes HTTP (vercel.json)

HSTS, Content-Security-Policy stricte (scripts du site uniquement, connexions limitées à Supabase), interdiction d'affichage dans une iframe, `nosniff`, politique de référent et de permissions restrictives.

## Réglages GitHub à activer (organisation hcfce-diaspora)

- Secret scanning + Push protection
- Dependabot (alertes et mises à jour, configuré dans `.github/dependabot.yml`)
- Double authentification obligatoire pour les membres
- Protection de la branche `main`

## Signaler une faille

Écrire à admin@hcfced.org (adresse en cours de création). Merci de ne pas publier la faille avant sa correction.
