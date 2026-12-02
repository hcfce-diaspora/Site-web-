-- =====================================================================
-- HCFCED — Base de données du site (Supabase / PostgreSQL)
-- Étape 3 : tables, sécurité (RLS), stockage des photos, contenus initiaux.
--
-- À exécuter UNE fois par Carole dans Supabase → SQL Editor → New query → Run.
-- Le script est relançable sans risque (il ne recrée pas ce qui existe déjà).
--
-- Principe de sécurité : toutes les tables ont le RLS activé.
--   • Le public (clé « anon ») peut LIRE les contenus publiés et ENVOYER
--     une demande d'adhésion ou un message ; il ne peut rien lire d'autre.
--   • Seuls les comptes déclarés dans « administrateurs » peuvent modifier,
--     selon leur rôle.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Rôles de l'espace d'administration
-- ---------------------------------------------------------------------
create table if not exists public.administrateurs (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  nom        text not null check (char_length(nom) between 2 and 120),
  role       text not null check (role in ('super_admin', 'bureau', 'secretariat', 'communication')),
  created_at timestamptz not null default now()
);
comment on table public.administrateurs is
  'Comptes autorisés dans l''espace d''administration. super_admin : tout ; bureau : contenus + adhésions ; secretariat : adhésions + messages ; communication : contenus.';

-- Fonction : la personne connectée a-t-elle l'un de ces rôles ?
-- SECURITY DEFINER pour lire la table des administrateurs sans boucle de RLS ;
-- search_path fixé pour éviter tout détournement.
create or replace function public.a_le_role(roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.administrateurs a
    where a.user_id = auth.uid() and a.role = any (roles)
  );
$$;
revoke all on function public.a_le_role(text[]) from public;
grant execute on function public.a_le_role(text[]) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. Contenus publics (affichés sur le site)
-- ---------------------------------------------------------------------
create table if not exists public.membres_bureau (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  nom        text not null check (char_length(nom) between 2 and 120),
  fonction   text not null check (char_length(fonction) between 2 and 300),
  photo_url  text,
  biographie text check (char_length(biographie) <= 2000),
  ordre      int  not null default 100,
  publie     boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.departements (
  id             uuid primary key default gen_random_uuid(),
  numero         text not null unique check (numero ~ '^[0-9]{2}$'),
  titre          text not null check (char_length(titre) between 2 and 160),
  description    text not null check (char_length(description) <= 1000),
  couleur        text not null default 'var(--yellow)',
  responsable_id uuid references public.membres_bureau (id) on delete set null,
  publie         boolean not null default true,
  updated_at     timestamptz not null default now()
);

create table if not exists public.evenements (
  id          uuid primary key default gen_random_uuid(),
  titre       text not null check (char_length(titre) between 2 and 160),
  debut       date not null,
  fin         date not null,
  lieu        text check (char_length(lieu) <= 200),
  description text not null check (char_length(description) <= 2000),
  image_url   text,
  publie      boolean not null default true,
  updated_at  timestamptz not null default now(),
  check (fin >= debut)
);

create table if not exists public.galerie (
  id         uuid primary key default gen_random_uuid(),
  image_url  text not null,
  mini_url   text,
  legende    text not null check (char_length(legende) between 2 and 300),
  ordre      int  not null default 100,
  publie     boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.partenaires (
  id         uuid primary key default gen_random_uuid(),
  nom        text not null check (char_length(nom) between 2 and 120),
  logo_url   text,
  site_url   text check (site_url is null or site_url ~ '^https://'),
  categorie  text not null default 'partenaire' check (categorie in ('sponsor', 'institutionnel', 'media', 'partenaire')),
  ordre      int  not null default 100,
  publie     boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. Données envoyées par les visiteuses (données personnelles)
-- ---------------------------------------------------------------------
create table if not exists public.demandes_adhesion (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  prenom        text not null check (char_length(prenom) between 1 and 80),
  nom           text not null check (char_length(nom) between 1 and 80),
  email         text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  telephone     text check (char_length(telephone) <= 40),
  entreprise    text not null check (char_length(entreprise) between 1 and 160),
  secteur       text not null check (char_length(secteur) between 1 and 120),
  ville         text not null check (char_length(ville) between 1 and 160),
  attentes      text not null check (char_length(attentes) <= 80),
  site_web      text check (char_length(site_web) <= 300),
  message       text check (char_length(message) <= 3000),
  consentement  boolean not null check (consentement),
  statut        text not null default 'nouvelle' check (statut in ('nouvelle', 'en_cours', 'acceptee', 'refusee')),
  note_interne  text check (char_length(note_interne) <= 3000),
  traitee_par   uuid references auth.users (id) on delete set null
);

create table if not exists public.messages_contact (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  nom          text not null check (char_length(nom) between 1 and 120),
  email        text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  objet        text not null check (objet in ('Adhésion', 'Partenariat', 'Presse', 'Événement', 'Autre')),
  message      text not null check (char_length(message) between 1 and 3000),
  consentement boolean not null check (consentement),
  traite       boolean not null default false
);

-- Date de mise à jour automatique
create or replace function public.maj_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

do $$
declare t text;
begin
  foreach t in array array['membres_bureau', 'departements', 'evenements', 'galerie', 'partenaires'] loop
    execute format('drop trigger if exists trg_maj on public.%I', t);
    execute format('create trigger trg_maj before update on public.%I for each row execute function public.maj_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 4. Sécurité : RLS (Row Level Security) sur toutes les tables
-- ---------------------------------------------------------------------
alter table public.administrateurs   enable row level security;
alter table public.membres_bureau    enable row level security;
alter table public.departements      enable row level security;
alter table public.evenements        enable row level security;
alter table public.galerie           enable row level security;
alter table public.partenaires       enable row level security;
alter table public.demandes_adhesion enable row level security;
alter table public.messages_contact  enable row level security;

-- Administrateurs : chacune voit sa propre ligne ; seule la super_admin voit et gère toutes les lignes.
drop policy if exists admin_lecture on public.administrateurs;
create policy admin_lecture on public.administrateurs for select to authenticated
  using (user_id = auth.uid() or public.a_le_role(array['super_admin']));
drop policy if exists admin_gestion on public.administrateurs;
create policy admin_gestion on public.administrateurs for all to authenticated
  using (public.a_le_role(array['super_admin'])) with check (public.a_le_role(array['super_admin']));

-- Contenus publics : lecture des éléments publiés par tout le monde ; tout lire et modifier pour les rôles éditeurs.
do $$
declare t text;
begin
  foreach t in array array['membres_bureau', 'departements', 'evenements', 'galerie', 'partenaires'] loop
    execute format('drop policy if exists lecture_publique on public.%I', t);
    execute format('create policy lecture_publique on public.%I for select to anon, authenticated using (publie or public.a_le_role(array[''super_admin'',''bureau'',''communication'']))', t);
    execute format('drop policy if exists edition on public.%I', t);
    execute format('create policy edition on public.%I for all to authenticated using (public.a_le_role(array[''super_admin'',''bureau'',''communication''])) with check (public.a_le_role(array[''super_admin'',''bureau'',''communication'']))', t);
  end loop;
end $$;

-- Demandes d'adhésion : le public peut seulement EN ENVOYER une (statut « nouvelle », sans note interne).
drop policy if exists envoi_public on public.demandes_adhesion;
create policy envoi_public on public.demandes_adhesion for insert to anon, authenticated
  with check (statut = 'nouvelle' and note_interne is null and traitee_par is null);
drop policy if exists lecture_equipe on public.demandes_adhesion;
create policy lecture_equipe on public.demandes_adhesion for select to authenticated
  using (public.a_le_role(array['super_admin', 'bureau', 'secretariat']));
drop policy if exists traitement_equipe on public.demandes_adhesion;
create policy traitement_equipe on public.demandes_adhesion for update to authenticated
  using (public.a_le_role(array['super_admin', 'bureau', 'secretariat']))
  with check (public.a_le_role(array['super_admin', 'bureau', 'secretariat']));
drop policy if exists suppression_admin on public.demandes_adhesion;
create policy suppression_admin on public.demandes_adhesion for delete to authenticated
  using (public.a_le_role(array['super_admin']));

-- Messages de contact : même logique.
drop policy if exists envoi_public on public.messages_contact;
create policy envoi_public on public.messages_contact for insert to anon, authenticated
  with check (traite = false);
drop policy if exists lecture_equipe on public.messages_contact;
create policy lecture_equipe on public.messages_contact for select to authenticated
  using (public.a_le_role(array['super_admin', 'secretariat']));
drop policy if exists traitement_equipe on public.messages_contact;
create policy traitement_equipe on public.messages_contact for update to authenticated
  using (public.a_le_role(array['super_admin', 'secretariat']))
  with check (public.a_le_role(array['super_admin', 'secretariat']));
drop policy if exists suppression_admin on public.messages_contact;
create policy suppression_admin on public.messages_contact for delete to authenticated
  using (public.a_le_role(array['super_admin']));

-- Droits SQL de base : le public ne peut qu'insérer dans les tables de formulaires (le RLS fait le reste).
revoke all on public.demandes_adhesion, public.messages_contact from anon;
grant insert on public.demandes_adhesion, public.messages_contact to anon;
revoke all on public.administrateurs from anon;

-- ---------------------------------------------------------------------
-- 5. Stockage des photos (bucket public en lecture, écriture réservée)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('medias', 'medias', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists medias_ecriture on storage.objects;
create policy medias_ecriture on storage.objects for insert to authenticated
  with check (bucket_id = 'medias' and public.a_le_role(array['super_admin', 'bureau', 'communication']));
drop policy if exists medias_modification on storage.objects;
create policy medias_modification on storage.objects for update to authenticated
  using (bucket_id = 'medias' and public.a_le_role(array['super_admin', 'bureau', 'communication']));
drop policy if exists medias_suppression on storage.objects;
create policy medias_suppression on storage.objects for delete to authenticated
  using (bucket_id = 'medias' and public.a_le_role(array['super_admin', 'bureau', 'communication']));

-- ---------------------------------------------------------------------
-- 6. Contenus initiaux (repris du site actuel) — insérés une seule fois
-- ---------------------------------------------------------------------
insert into public.membres_bureau (slug, nom, fonction, photo_url, ordre) values
  ('ange-sephora-boua', 'Ange Sephora Boua', 'Présidente', '/img/bureau/ange-sephora-boua.webp', 1),
  ('gylly-jacquet', 'Gylly Jacquet', 'Vice-présidente', '/img/bureau/gylly-jacquet.webp', 2),
  ('vanessa-mouandza', 'Vanessa Charlène Cherile Mouandza', 'Secrétaire', '/img/bureau/vanessa-mouandza.webp', 3),
  ('nebre-chantal', 'Nebre Chantal', 'Responsable des partenaires sponsors et des relations internationales', '/img/bureau/nebre-chantal.webp', 4),
  ('manuela-pokou', 'Manuela Pokou', '1re secrétaire adjointe, responsable du commerce international et des achats groupés, responsable formation et renforcement des capacités', '/img/bureau/manuela-pokou.webp', 5),
  ('sephora-megard', 'Sephora Megard', 'Trésorière adjointe', '/img/bureau/sephora-megard.webp', 6),
  ('claudia-pokou', 'Claudia Pokou', 'Responsable de la communication', '/img/bureau/claudia-pokou.webp', 7),
  ('claudia-brooker-loubassa', 'Claudia Brooker Loubassa', 'Responsable du bien-être', '/img/bureau/claudia-brooker-loubassa.webp', 8),
  ('saly-keita', 'Saly Keita', 'Responsable de l''événementiel', '/img/bureau/saly-keita.webp', 9)
on conflict (slug) do nothing;

insert into public.departements (numero, titre, description, couleur, responsable_id) values
  ('01', 'Entrepreneuriat & développement économique', 'Accompagnement, mentorat et création d''opportunités économiques.', 'var(--blue-light)', null),
  ('02', 'Partenariats & sponsors', 'Coopérations avec les institutions, entreprises et réseaux internationaux.', 'var(--green)', (select id from public.membres_bureau where slug = 'nebre-chantal')),
  ('03', 'Formation & renforcement des capacités', 'Ateliers pratiques, partage d''expertise et montée en compétences.', 'var(--magenta)', (select id from public.membres_bureau where slug = 'manuela-pokou')),
  ('04', 'Culture & événementiel', 'Rencontres inspirantes, événements professionnels et rayonnement culturel.', 'var(--yellow)', (select id from public.membres_bureau where slug = 'saly-keita')),
  ('05', 'Actions sociales & leadership féminin', 'Initiatives solidaires et programmes dédiés à l''autonomie des femmes.', 'var(--magenta)', null),
  ('06', 'Commerce international', 'Mise en réseau, achats groupés et ouverture vers de nouveaux marchés.', 'var(--blue-light)', (select id from public.membres_bureau where slug = 'manuela-pokou'))
on conflict (numero) do nothing;

insert into public.evenements (titre, debut, fin, lieu, description)
select * from (values
  ('Journée portes ouvertes', date '2026-10-17', date '2026-10-17', null, 'Rencontre, présentation des départements et échanges avec les membres, de 14 h à 20 h.'),
  ('Marché de Noël — 3 jours d''exception', date '2026-12-04', date '2026-12-06', 'Paris Bastille', 'Mode, beauté, artisanat, gastronomie, décoration et idées cadeaux.'),
  ('Présentation des vœux', date '2027-01-09', date '2027-01-09', null, 'Une rencontre conviviale pour lancer ensemble une nouvelle année d''actions.')
) as v(titre, debut, fin, lieu, description)
where not exists (select 1 from public.evenements);

insert into public.galerie (image_url, mini_url, legende, ordre)
select * from (values
  ('/img/galerie/affiche-1.webp', '/img/galerie/affiche-1-800.webp', 'HCFCE Diaspora — Femmes leaders : ensemble, pour une égalité de chance et une diaspora plus forte', 1),
  ('/img/galerie/affiche-2.webp', '/img/galerie/affiche-2-800.webp', 'Leadership, engagement, impact : les membres du réseau', 2)
) as v(image_url, mini_url, legende, ordre)
where not exists (select 1 from public.galerie);
