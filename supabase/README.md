# Base de données Supabase du HCFCED

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `migrations/20261202000000_schema_initial.sql` | Tables, règles de sécurité (RLS), stockage des photos, contenus initiaux. À exécuter dans Supabase. |
| `tests/00_simulation_supabase.sql` | Simulation locale de Supabase (tests uniquement, **ne pas exécuter dans Supabase**). |
| `tests/10_tests_securite.sql` | 21 tests des règles d'accès (tous OK). |

## Tables

| Table | Contenu | Qui lit | Qui modifie |
|---|---|---|---|
| `membres_bureau`, `departements`, `evenements`, `galerie`, `partenaires` | Contenus du site | Tout le monde (éléments publiés) | super_admin, bureau, communication |
| `demandes_adhesion` | Formulaire d'adhésion | super_admin, bureau, secretariat | Public : envoi seulement ; équipe : traitement ; suppression : super_admin |
| `messages_contact` | Formulaire de contact | super_admin, secretariat | Public : envoi seulement |
| `administrateurs` | Comptes de l'espace d'administration et leur rôle | Chacune sa ligne ; super_admin tout | super_admin |

## Mise en place (Carole)

1. **Région** : Project Settings → General → vérifier une région européenne (Paris, Francfort ou Irlande).
2. **Script** : SQL Editor → New query → coller `migrations/20261202000000_schema_initial.sql` → Run.
3. **Inscriptions publiques désactivées** : Authentication → Sign In / Providers → désactiver « Allow new users to sign up ».
4. **Compte administratrice** : Authentication → Users → Add user → Create new user (cocher « Auto Confirm User »), puis dans SQL Editor :
   ```sql
   insert into public.administrateurs (user_id, nom, role)
   select id, 'Carole', 'super_admin' from auth.users where email = 'ADRESSE_DE_CAROLE';
   ```
5. **Vercel** : Settings → Environment Variables → `NEXT_PUBLIC_SUPABASE_URL` = `https://xldurcvebtyzeeubjyfr.supabase.co` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = clé **publishable** (Project Settings → API Keys). Puis Deployments → Redeploy.
6. **Test** : envoyer un message depuis la page Contact du site → il apparaît dans Table Editor → `messages_contact`.

La clé `service_role` ne doit jamais être copiée dans Vercel, dans le code ou dans un message.
