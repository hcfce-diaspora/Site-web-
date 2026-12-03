-- =====================================================================
-- Espace d'administration
--   1. Double authentification (2FA) obligatoire pour tout accès d'administration
--   2. Rôle de la personne connectée
--   3. Réglages du site (coordonnées, réseaux, textes d'accueil, chiffres clés…)
--   4. Activités et questions fréquentes modifiables
--   5. Journal des actions (qui a modifié quoi, quand)
--   6. Gestion des comptes et des rôles (super administratrice uniquement)
-- À exécuter APRÈS les scripts précédents. Peut être relancé sans risque.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. 2FA obligatoire : un rôle ne compte que si la session est validée
--    par un code à 6 chiffres (niveau « aal2 » de Supabase).
--    Un mot de passe volé ne suffit donc pas pour modifier quoi que ce soit.
-- ---------------------------------------------------------------------
create or replace function public.a_le_role(roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
     and exists (
       select 1 from public.administrateurs a
       where a.user_id = auth.uid() and a.role = any (roles)
     );
$$;
revoke all on function public.a_le_role(text[]) from public;
grant execute on function public.a_le_role(text[]) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. Rôle de la personne connectée (pour afficher le bon menu)
-- ---------------------------------------------------------------------
create or replace function public.mon_role()
returns table (nom text, role text)
language sql
stable
security definer
set search_path = public
as $$
  select a.nom, a.role from public.administrateurs a where a.user_id = auth.uid();
$$;
revoke all on function public.mon_role() from public, anon;
grant execute on function public.mon_role() to authenticated;

-- ---------------------------------------------------------------------
-- 3. Réglages du site : une seule ligne, contenu JSON
-- ---------------------------------------------------------------------
create table if not exists public.parametres_site (
  id         int primary key default 1 check (id = 1),
  donnees    jsonb not null default '{}' check (jsonb_typeof(donnees) = 'object' and pg_column_size(donnees) < 60000),
  updated_at timestamptz not null default now()
);

insert into public.parametres_site (id, donnees) values (1, jsonb_build_object(
  'slogan', 'Ensemble, faisons rayonner l''entrepreneuriat féminin de la diaspora',
  'email', 'hcfce.diaspora@gmail.com',
  'telephone', '',
  'adresse_rue', '7, allée Hervé Bazin',
  'adresse_ville', '93160 Noisy-le-Grand',
  'facebook', 'https://www.facebook.com/share/1DzuwiPV3b/',
  'tiktok', 'https://www.tiktok.com/@hcfce25',
  'youtube', 'https://www.youtube.com/@HCFCEDIASPORA/videos',
  'instagram', '',
  'linkedin', '',
  'accueil_surtitre', 'Entreprendre · Transmettre · Rayonner',
  'accueil_titre', 'La force d''un réseau,',
  'accueil_titre_accent', 'l''audace des femmes.',
  'accueil_texte', 'Le réseau des femmes chefs d''entreprise de France, d''Afrique et de la diaspora.',
  'mot_presidente', '',
  'chiffres', jsonb_build_array(
    jsonb_build_object('valeur', '2025', 'libelle', 'Création'),
    jsonb_build_object('valeur', '9', 'libelle', 'Dirigeantes au bureau'),
    jsonb_build_object('valeur', '6', 'libelle', 'Départements'),
    jsonb_build_object('valeur', '', 'libelle', 'Membres')
  ),
  'bandeau', ''
))
on conflict (id) do nothing;

-- Chiffres clés : « Cotisation par mois » remplacé par « Membres » (vide = calcul automatique)
update public.parametres_site
set donnees = jsonb_set(donnees, '{chiffres}', (
  select jsonb_agg(case when c ->> 'libelle' = 'Cotisation par mois' then jsonb_build_object('valeur', '', 'libelle', 'Membres') else c end)
  from jsonb_array_elements(donnees -> 'chiffres') c))
where id = 1 and donnees -> 'chiffres' @> '[{"libelle": "Cotisation par mois"}]';

-- ---------------------------------------------------------------------
-- 4. Activités et questions fréquentes
-- ---------------------------------------------------------------------
create table if not exists public.activites (
  id         uuid primary key default gen_random_uuid(),
  cle        text not null unique check (cle ~ '^[a-z0-9-]{2,40}$'),
  titre      text not null check (char_length(titre) between 2 and 120),
  texte      text not null check (char_length(texte) <= 400),
  image_url  text check (image_url is null or image_url ~ '^(https://|/)'),
  ordre      int not null default 100,
  publie     boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.faq (
  id         uuid primary key default gen_random_uuid(),
  question   text not null check (char_length(question) between 2 and 200),
  reponse    text not null check (char_length(reponse) between 2 and 1500),
  ordre      int not null default 100,
  publie     boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.activites (cle, titre, texte, image_url, ordre)
select * from (values
  ('formation', 'Ateliers et formations', 'Gestion, finance, numérique, prise de parole.', '/img/activites/formation.webp', 1),
  ('mentorat', 'Mentorat', 'Une dirigeante expérimentée vous accompagne.', '/img/activites/mentorat.webp', 2),
  ('reseau', 'Rencontres et réseautage', 'Afterworks, dîners, échanges entre membres.', '/img/activites/reseau.webp', 3),
  ('projets', 'Appui aux projets', 'Conseils pour créer, financer et développer.', '/img/activites/projets.webp', 4),
  ('international', 'Commerce international', 'Missions d''affaires et achats groupés.', '/img/activites/international.webp', 5),
  ('visibilite', 'Visibilité', 'Salons, annuaire et réseaux sociaux du HCFCED.', '/img/activites/visibilite.webp', 6)
) v(cle, titre, texte, image_url, ordre)
where not exists (select 1 from public.activites);

insert into public.faq (question, reponse, ordre)
select * from (values
  ('Qui peut adhérer ?', 'Les femmes chefs d''entreprise et porteuses de projet, de tout secteur.', 1),
  ('Combien coûte l''adhésion ?', '10 € par mois pour les événements. La cotisation annuelle est fixée par l''assemblée générale.', 2),
  ('Faut-il vivre en France ?', 'Non. Le réseau est ouvert à la France, à l''Afrique et à toute la diaspora.', 3)
) v(question, reponse, ordre)
where not exists (select 1 from public.faq);

alter table public.parametres_site enable row level security;
alter table public.activites enable row level security;
alter table public.faq enable row level security;

do $$
declare t text;
begin
  foreach t in array array['parametres_site', 'activites', 'faq'] loop
    execute format('drop trigger if exists trg_maj on public.%I', t);
    execute format('create trigger trg_maj before update on public.%I for each row execute function public.maj_updated_at()', t);
    execute format('drop policy if exists edition on public.%I', t);
    execute format('create policy edition on public.%I for all to authenticated using (public.a_le_role(array[''super_admin'',''bureau'',''communication''])) with check (public.a_le_role(array[''super_admin'',''bureau'',''communication'']))', t);
  end loop;
end $$;

drop policy if exists lecture_publique on public.parametres_site;
create policy lecture_publique on public.parametres_site for select to anon, authenticated using (true);
drop policy if exists lecture_publique on public.activites;
create policy lecture_publique on public.activites for select to anon, authenticated
  using (publie or public.a_le_role(array['super_admin','bureau','communication']));
drop policy if exists lecture_publique on public.faq;
create policy lecture_publique on public.faq for select to anon, authenticated
  using (publie or public.a_le_role(array['super_admin','bureau','communication']));

-- ---------------------------------------------------------------------
-- 5. Journal des actions (lecture : super administratrice uniquement)
-- ---------------------------------------------------------------------
create table if not exists public.journal_activite (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id    uuid,
  email      text,
  table_nom  text not null,
  action     text not null,
  ligne_id   text,
  resume     text
);
create index if not exists journal_date on public.journal_activite (created_at desc);
alter table public.journal_activite enable row level security;
revoke insert, update, delete on public.journal_activite from anon, authenticated;

drop policy if exists lecture_super_admin on public.journal_activite;
create policy lecture_super_admin on public.journal_activite for select to authenticated
  using (public.a_le_role(array['super_admin']));

create or replace function public.journaliser()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  ligne jsonb := to_jsonb(coalesce(new, old));
  libelle text;
begin
  -- Pas de données personnelles des formulaires publics dans le journal : seulement l'action.
  if tg_table_name not in ('demandes_adhesion', 'messages_contact') then
    libelle := coalesce(ligne ->> 'titre', ligne ->> 'nom', ligne ->> 'question', ligne ->> 'legende', ligne ->> 'slug');
  end if;
  insert into public.journal_activite (user_id, email, table_nom, action, ligne_id, resume)
  values (
    auth.uid(),
    (select u.email from auth.users u where u.id = auth.uid()),
    tg_table_name,
    tg_op,
    coalesce(ligne ->> 'id', ligne ->> 'user_id'),
    left(libelle, 160)
  );
  return coalesce(new, old);
end $$;
revoke all on function public.journaliser() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['administrateurs', 'membres_bureau', 'departements', 'evenements', 'galerie', 'partenaires',
                           'annuaire_membres', 'actualites', 'parametres_site', 'activites', 'faq',
                           'demandes_adhesion', 'messages_contact'] loop
    execute format('drop trigger if exists trg_journal on public.%I', t);
    execute format('create trigger trg_journal after insert or update or delete on public.%I for each row execute function public.journaliser()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 6. Comptes et rôles (super administratrice uniquement)
--    Créer un compte : Supabase › Authentication › Users › « Invite user ».
--    Puis lui donner un rôle depuis l'espace d'administration.
-- ---------------------------------------------------------------------
create or replace function public.admin_comptes()
returns table (user_id uuid, email text, nom text, role text, created_at timestamptz, derniere_connexion timestamptz)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.a_le_role(array['super_admin']) then
    raise exception 'Accès refusé';
  end if;
  return query
    select a.user_id, u.email::text, a.nom, a.role, a.created_at, u.last_sign_in_at
    from public.administrateurs a join auth.users u on u.id = a.user_id
    order by a.created_at;
end $$;

create or replace function public.admin_attribuer_role(p_email text, p_nom text, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  cible uuid;
begin
  if not public.a_le_role(array['super_admin']) then
    raise exception 'Accès refusé';
  end if;
  if p_role not in ('super_admin', 'bureau', 'secretariat', 'communication') then
    raise exception 'Rôle inconnu';
  end if;
  select u.id into cible from auth.users u where lower(u.email) = lower(trim(p_email));
  if cible is null then
    raise exception 'Aucun compte avec cette adresse. Invitez d''abord la personne depuis Supabase (Authentication › Users › Invite user).';
  end if;
  if p_role <> 'super_admin'
     and exists (select 1 from public.administrateurs where user_id = cible and role = 'super_admin')
     and (select count(*) from public.administrateurs where role = 'super_admin') = 1 then
    raise exception 'Impossible : il doit toujours rester au moins une super administratrice.';
  end if;
  insert into public.administrateurs (user_id, nom, role)
  values (cible, trim(p_nom), p_role)
  on conflict (user_id) do update set nom = excluded.nom, role = excluded.role;
end $$;

create or replace function public.admin_retirer_acces(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.a_le_role(array['super_admin']) then
    raise exception 'Accès refusé';
  end if;
  if exists (select 1 from public.administrateurs where user_id = p_user and role = 'super_admin')
     and (select count(*) from public.administrateurs where role = 'super_admin') = 1 then
    raise exception 'Impossible : il doit toujours rester au moins une super administratrice.';
  end if;
  delete from public.administrateurs where user_id = p_user;
end $$;

revoke all on function public.admin_comptes() from public, anon;
revoke all on function public.admin_attribuer_role(text, text, text) from public, anon;
revoke all on function public.admin_retirer_acces(uuid) from public, anon;
grant execute on function public.admin_comptes() to authenticated;
grant execute on function public.admin_attribuer_role(text, text, text) to authenticated;
grant execute on function public.admin_retirer_acces(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- 7. Départements : page détaillée et équipes
--    Chaque département a sa page (mission, actions, contact) et une équipe :
--    une responsable, des adjointes et des membres, choisies parmi
--    les membres du bureau et de l'annuaire (reliées par leur identifiant « slug »).
-- ---------------------------------------------------------------------
alter table public.departements
  add column if not exists slug text,
  add column if not exists mission text check (char_length(mission) <= 3000),
  add column if not exists actions text[] not null default '{}' check (cardinality(actions) <= 15),
  add column if not exists image_url text check (image_url is null or image_url ~ '^(https://|/)'),
  add column if not exists email_contact text check (email_contact is null or email_contact ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'),
  add column if not exists ordre int not null default 100;

update public.departements d set slug = v.slug
from (values
  ('01', '01-entrepreneuriat-developpement-economique'),
  ('02', '02-partenariats-sponsors'),
  ('03', '03-formation-renforcement-capacites'),
  ('04', '04-culture-evenementiel'),
  ('05', '05-actions-sociales-leadership-feminin'),
  ('06', '06-commerce-international')
) v(numero, slug)
where d.numero = v.numero and d.slug is null;
update public.departements set slug = numero || '-departement' where slug is null;
alter table public.departements alter column slug set not null;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'departements_slug_format') then
    alter table public.departements add constraint departements_slug_format check (slug ~ '^[a-z0-9-]{2,100}$');
  end if;
end $$;
create unique index if not exists departements_slug_unique on public.departements (slug);

create table if not exists public.departement_membres (
  id             uuid primary key default gen_random_uuid(),
  departement_id uuid not null references public.departements (id) on delete cascade,
  membre_slug    text not null check (membre_slug ~ '^[a-z0-9-]{2,80}$'),
  role           text not null default 'membre' check (role in ('responsable', 'adjointe', 'membre')),
  mission        text check (char_length(mission) <= 200), -- ex. « chargée des sponsors »
  ordre          int not null default 100,
  updated_at     timestamptz not null default now(),
  unique (departement_id, membre_slug)
);
-- Une seule responsable par département (garanti par la base)
create unique index if not exists une_responsable_par_departement
  on public.departement_membres (departement_id) where role = 'responsable';

-- Reprise des responsables déjà saisies
insert into public.departement_membres (departement_id, membre_slug, role, ordre)
select d.id, m.slug, 'responsable', 1
from public.departements d join public.membres_bureau m on m.id = d.responsable_id
on conflict (departement_id, membre_slug) do nothing;

alter table public.departement_membres enable row level security;
drop trigger if exists trg_maj on public.departement_membres;
create trigger trg_maj before update on public.departement_membres for each row execute function public.maj_updated_at();
drop trigger if exists trg_journal on public.departement_membres;
create trigger trg_journal after insert or update or delete on public.departement_membres for each row execute function public.journaliser();

-- Public : seulement les personnes dont la fiche est publique (bureau ou annuaire publiés)
drop policy if exists lecture_publique on public.departement_membres;
create policy lecture_publique on public.departement_membres for select to anon, authenticated
  using (
    public.a_le_role(array['super_admin','bureau','communication','secretariat'])
    or membre_slug in (select slug from public.membres_bureau where publie)
    or membre_slug in (select slug from public.annuaire_membres where publie)
  );
drop policy if exists edition on public.departement_membres;
create policy edition on public.departement_membres for all to authenticated
  using (public.a_le_role(array['super_admin','bureau','communication']))
  with check (public.a_le_role(array['super_admin','bureau','communication']));

-- Le journal affiche aussi le nom de la personne ajoutée ou retirée d'un département
create or replace function public.journaliser()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  ligne jsonb := to_jsonb(coalesce(new, old));
  libelle text;
begin
  if tg_table_name not in ('demandes_adhesion', 'messages_contact') then
    libelle := coalesce(ligne ->> 'titre', ligne ->> 'nom', ligne ->> 'question', ligne ->> 'legende', ligne ->> 'slug',
                        (ligne ->> 'membre_slug') || ' (' || (ligne ->> 'role') || ')');
  end if;
  insert into public.journal_activite (user_id, email, table_nom, action, ligne_id, resume)
  values (auth.uid(), (select u.email from auth.users u where u.id = auth.uid()), tg_table_name, tg_op,
          coalesce(ligne ->> 'id', ligne ->> 'user_id'), left(libelle, 160));
  return coalesce(new, old);
end $$;
revoke all on function public.journaliser() from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 8. Événements : page détaillée (photos, description complète, infos pratiques)
-- ---------------------------------------------------------------------
alter table public.evenements
  add column if not exists slug text,
  add column if not exists contenu text check (char_length(contenu) <= 6000),
  add column if not exists horaires text check (char_length(horaires) <= 120),
  add column if not exists adresse text check (char_length(adresse) <= 300),
  add column if not exists tarif text check (char_length(tarif) <= 120),
  add column if not exists lien_inscription text check (lien_inscription is null or lien_inscription ~ '^https://'),
  add column if not exists photos text[] not null default '{}' check (cardinality(photos) <= 40);

-- Identifiants des événements déjà présents (identiques à ceux du site)
update public.evenements set slug = 'journee-portes-ouvertes-2026' where slug is null and titre = 'Journée portes ouvertes' and debut = '2026-10-17';
update public.evenements set slug = 'marche-de-noel-2026' where slug is null and titre like 'Marché de Noël%' and debut = '2026-12-04';
update public.evenements set slug = 'presentation-des-voeux-2027' where slug is null and titre like 'Présentation des v%' and debut = '2027-01-09';
-- Pour les autres : à partir du titre et de l'année (accents retirés)
update public.evenements
set slug = trim(both '-' from regexp_replace(
             lower(translate(replace(replace(titre, 'œ', 'oe'), 'Œ', 'oe'), 'àâäáãçéèêëíìîïñóòôöõúùûüýÿœÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸ', 'aaaaaceeeeiiiinooooouuuuyyoaaaceeeeiioouuuy')),
             '[^a-z0-9]+', '-', 'g')) || '-' || extract(year from debut)::int
where slug is null;
alter table public.evenements alter column slug set not null;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'evenements_slug_format') then
    alter table public.evenements add constraint evenements_slug_format check (slug ~ '^[a-z0-9-]{2,120}$');
  end if;
end $$;
create unique index if not exists evenements_slug_unique on public.evenements (slug);
