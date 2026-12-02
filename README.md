# Site web du HCFCED

Site du **Haut Conseil des Femmes Cheffes d'Entreprise de la Diaspora**.

## Technologies

| Rôle | Outil |
|---|---|
| Pages du site | React + TypeScript, assemblé par Vite |
| 3D | Three.js, utilisé directement (seules les parties nécessaires sont chargées) |
| Animations au défilement | CSS + IntersectionObserver du navigateur (aucune bibliothèque) |
| Police | Poppins, hébergée sur le site (@fontsource) |
| Données, connexion, fichiers | Supabase (région Union européenne) |
| Hébergement | Vercel (déploiement automatique à chaque modification de la branche `main`) |

## Organisation des dossiers

```
src/
  pages/        une page du site par fichier (Home = accueil)
  components/   éléments communs (en-tête, pied de page)
  three/        la scène 3D (globe, arcs, villes)
  hooks/        petites fonctions réutilisables (défilement, détection 3D)
  lib/          connexion à Supabase
public/         fichiers servis tels quels (icône, robots.txt)
vercel.json     règles de sécurité HTTP et redirections
```

## Lancer le site sur un ordinateur

Prérequis : Node.js 20 ou plus.

```bash
npm install          # installe les outils
cp .env.example .env.local   # puis remplir les deux valeurs Supabase
npm run dev          # ouvre le site sur http://localhost:5173
npm run build        # prépare la version de production dans dist/
```

## Variables d'environnement

À renseigner dans **Vercel → Project → Settings → Environment Variables** (et dans `.env.local` en local) :

| Nom | Où la trouver |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → clé « publishable » (publique) |

La clé `service_role` ne doit **jamais** être ajoutée ici : elle contourne toutes les règles de sécurité.

## 3D et accessibilité

- Tout le texte est du vrai texte HTML, lisible par Google et les lecteurs d'écran.
- La 3D est désactivée automatiquement si la personne a demandé moins d'animations, si l'appareil a peu de mémoire ou si WebGL est absent : un fond statique la remplace.
- La 3D est chargée après le texte, pour que la page s'affiche vite.
- Les lueurs sont faites avec des textures légères plutôt qu'avec des effets de post-traitement, pour rester fluide sur mobile.

## Performance (taille compressée)

| Fichier | Rôle | Taille |
|---|---|---|
| index.js | pages, navigation | ≈ 87 Ko |
| Globe.js | scène 3D, chargée après le texte | ≈ 180 Ko |

## Référencement Google (SEO)

- Chaque page est **pré-générée en HTML complet** au moment de la construction (`npm run build`) : Google et les réseaux sociaux lisent le texte, le titre et la description sans exécuter JavaScript.
- Titres, descriptions et données structurées (schema.org : association, bureau, événements, FAQ, fil d'Ariane) : `src/lib/seo.ts`.
- `sitemap.xml` et `robots.txt` sont générés automatiquement (`scripts/prerender.mjs`).
- **Mise en ligne** : dans `src/lib/site.ts`, mettre `url` sur le vrai nom de domaine et `indexable: true`, puis déclarer le site dans Google Search Console et y soumettre `sitemap.xml`.

## Robustesse

- Les pages sont préchargées dès que le navigateur est libre : la navigation est instantanée.
- Après une mise à jour du site, un onglet resté ouvert se recharge automatiquement une fois au lieu de se figer.
- En cas d'erreur, un message « Recharger » s'affiche au lieu d'un écran bloqué.

## Sécurité

Voir [SECURITY.md](SECURITY.md).
