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
  'accueil_texte', 'Le Haut Conseil des Femmes Chefs d’Entreprise de la Diaspora (HCFCED) est une association engagée dans la promotion de l’entrepreneuriat féminin au sein de la diaspora.',
  'mot_presidente', '',
  'chiffres', jsonb_build_array(
    jsonb_build_object('valeur', '2025', 'libelle', 'Création'),
    jsonb_build_object('valeur', '6', 'libelle', 'Activités'),
    jsonb_build_object('valeur', '6', 'libelle', 'Départements'),
    jsonb_build_object('valeur', '', 'libelle', 'Membres')
  ),
  'bandeau', ''
))
on conflict (id) do nothing;

-- Accueil : nouvelle phrase de présentation (si l'ancienne n'a pas été modifiée)
update public.parametres_site set donnees = jsonb_set(donnees, '{accueil_texte}', to_jsonb('Le Haut Conseil des Femmes Chefs d’Entreprise de la Diaspora (HCFCED) est une association engagée dans la promotion de l’entrepreneuriat féminin au sein de la diaspora.'::text))
where id = 1 and donnees ->> 'accueil_texte' = 'Le réseau des femmes chefs d''entreprise de France, d''Afrique et de la diaspora.';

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
  ('Le réseau est-il réservé à un pays ?', 'Non. Le réseau est ouvert aux femmes entrepreneures de toute la diaspora, où qu''elles vivent.', 3)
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

-- ---------------------------------------------------------------------
-- 9. Annuaire complet (Vitrine collective 2027) : une page par membre
--    Activités détaillées, présentation, WhatsApp, galerie de photos.
-- ---------------------------------------------------------------------
alter table public.annuaire_membres
  add column if not exists titre text check (char_length(titre) <= 200),
  add column if not exists categorie text check (char_length(categorie) <= 80),
  add column if not exists origine text check (char_length(origine) <= 120),
  add column if not exists statut text check (char_length(statut) <= 200),
  add column if not exists resume text check (char_length(resume) <= 400),
  add column if not exists bio text check (char_length(bio) <= 5000),
  add column if not exists activites jsonb not null default '[]' check (jsonb_typeof(activites) = 'array' and jsonb_array_length(activites) <= 8),
  add column if not exists whatsapp text check (whatsapp is null or whatsapp ~ '^[0-9 +().-]{6,25}$'),
  add column if not exists galerie text[] not null default '{}' check (cardinality(galerie) <= 40);

-- Images hébergées sur le site (/img/…) ou dans le stockage (https://…) ; services plus nombreux
alter table public.annuaire_membres drop constraint if exists annuaire_membres_photo_url_check;
alter table public.annuaire_membres add constraint annuaire_membres_photo_url_check check (photo_url is null or photo_url ~ '^(https://|/)');
alter table public.annuaire_membres drop constraint if exists annuaire_membres_logo_url_check;
alter table public.annuaire_membres add constraint annuaire_membres_logo_url_check check (logo_url is null or logo_url ~ '^(https://|/)');
alter table public.annuaire_membres drop constraint if exists annuaire_membres_services_check;
alter table public.annuaire_membres add constraint annuaire_membres_services_check check (cardinality(services) <= 40);

-- Fiches de la Vitrine collective 2027 (document public, diffusé par le réseau) :
-- ajoutées une seule fois ; une fiche déjà modifiée dans l'administration n'est pas écrasée.
insert into public.annuaire_membres
  (slug, nom, photo_url, titre, entreprise, secteur, categorie, ville, pays, origine, statut, resume, bio, activites, services,
   site_url, email_pro, telephone_pro, whatsapp, reseaux, galerie, consentement, publie, ordre)
values
  ('affoue-eulalie-laho', 'Affoué Eulalie Laho', '/img/membres/affoue-eulalie-laho.webp', 'Fondatrice du Comptoir d''Afwé', 'Le Comptoir d''Afwé', 'Épicerie fine & boissons artisanales', 'Restauration & alimentation', 'Saint-Germain-en-Laye', 'Île-de-France', 'Ivoirienne', 'Micro-entreprise (SASU en cours) · Depuis 5 ans', 'Épicerie fine qui valorise les matières premières ivoiriennes : boissons de prestige, snacks, épices, tisanes et bar à granita.', 'Affoué Eulalie Laho épouse Merah est la fondatrice du Comptoir d''Afwé, une épicerie fine qui valorise les matières premières ivoiriennes à travers des boissons alcoolisées ou non, des snacks, épices, tisanes et infusions.

Son univers se décline en plusieurs marques complémentaires : Prestige Chocolat pour les boissons pétillantes et liqueurs haut de gamme, Croche Croche pour les snacks gourmands, et un Bar à Granita pour les particuliers et les entreprises. Une même ambition : faire rayonner le savoir-faire ivoirien à travers des produits d''exception.', '[{"nom": "Prestige Chocolat", "statut": "", "description": "Boissons pétillantes et liqueurs haut de gamme : champagne pétillant au cacao et chardonnay, liqueur de cajou et de pomme de cajou. Des créations élégantes présentées en coffrets, pensées pour sublimer les grandes occasions.", "services": ["Champagne pétillant cacao & chardonnay", "Liqueur de cajou", "Liqueur de pomme de cajou", "Coffrets prestige"], "zone": "France, Côte d''Ivoire, Europe (Belgique, Luxembourg, Suisse)", "contact": "Instagram & Facebook : Prestige Chocolat"}, {"nom": "Épicerie fine", "statut": "", "description": "Valorisation des matières premières ivoiriennes : poudres brutes (baobab, moringa), épices, tisanes et infusions pour le bien-être, miel et alicaments. Des produits authentiques, issus d''un savoir-faire traditionnel.", "services": ["Poudre de baobab", "Poudre de moringa", "Épices & tisanes", "Infusions bien-être", "Miel & alicaments"], "zone": "France, Côte d''Ivoire, Europe — expédition mondiale, retrait à Saint-Germain-en-Laye ou rendez-vous à Paris", "contact": ""}, {"nom": "Croche Croche", "statut": "", "description": "Snacks gourmands et croquants : noix de cajou au coco caramélisé, fèves de cacao enrobées de chocolat. Des en-cas naturels et originaux.", "services": ["Noix de cajou coco caramélisé", "Fèves de cacao au chocolat", "Snacks gourmands"], "zone": "France, Côte d''Ivoire, Europe — expédition mondiale", "contact": ""}, {"nom": "Bar à Granita", "statut": "", "description": "Boissons glacées aux saveurs exotiques (bissap, baobab, passion), pour particuliers et entreprises. Une prestation conviviale et rafraîchissante, idéale pour animer salons, événements et réceptions.", "services": ["Granita bissap", "Granita baobab", "Granita passion", "Événements particuliers & entreprises"], "zone": "France — Île-de-France sur salons, événements et rendez-vous à Paris", "contact": ""}]'::jsonb, array['Champagne pétillant cacao & chardonnay','Liqueur de cajou','Liqueur de pomme de cajou','Coffrets prestige','Poudre de baobab','Poudre de moringa','Épices & tisanes','Infusions bien-être','Miel & alicaments','Noix de cajou coco caramélisé','Fèves de cacao au chocolat','Snacks gourmands']::text[], null, 'prestigechocolat.laho@gmail.com', '07 61 77 33 64', '07 61 77 33 64', '[{"nom": "Facebook", "libelle": "Prestige Chocolat"}, {"nom": "Facebook", "libelle": "Croche Croche"}, {"nom": "Facebook", "libelle": "Bar à Granita"}]'::jsonb, array['/img/membres/affoue-eulalie-laho/1.webp','/img/membres/affoue-eulalie-laho/2.webp']::text[], true, true, 1),
  ('ange-sephora-boua', 'Ange Sephora Eléonore Boua', '/img/membres/ange-sephora-boua.webp', 'Fondatrice d''Ange Traiteur, Mangeons Bio Ange et du salon INGUEWA', 'Ange Traiteur · Mangeons Bio Ange · INGUEWA', 'Restauration & événementiel', 'Restauration & alimentation', 'Noisy-le-Grand', 'Île-de-France', 'Ivoirienne', 'Entrepreneure depuis 2012', 'Restauration événementielle africaine et afro-caribéenne, produits du terroir ivoirien et plus grand salon du mariage afro-caribéen d''Europe.', 'Ange Sephora Eléonore Boua est une entrepreneure ivoirienne basée à Noisy-le-Grand, à la tête de trois structures complémentaires : Ange Traiteur, spécialisée dans la restauration événementielle africaine et afro-caribéenne ; Mangeons Bio Ange, dédiée à l''agroalimentaire et à la valorisation des produits du terroir ivoirien ; et le Salon INGUEWA, le plus grand salon en Europe consacré au mariage et à l''événementiel afro-caribéen.

Trois univers portés par une même ambition : mettre en valeur le savoir-faire africain et afro-caribéen, avec exigence et authenticité.

Présidente du HCFCED, Ange y déploie un leadership dynamique, fédérateur et résolument tourné vers l''action. À l''écoute, encourageante et toujours disponible pour ses consœurs, elle porte avec engagement et bienveillance les ambitions des entrepreneures de la diaspora.', '[{"nom": "Ange Traiteur", "statut": "Entrepreneur individuel (« Ange Traiteur et Décoration ») · SIREN 830 874 939 · Depuis juillet 2012", "description": "Service traiteur spécialisé dans l''organisation de réceptions et d''événements (mariages, anniversaires, baptêmes, cocktails), cuisine africaine et afro-caribéenne, prestations sur mesure pour particuliers, entreprises et associations.", "services": ["Plats africains & afro-caribéens", "Grillades & poissons braisés", "Buffets chauds & froids", "Traiteur mariages & baptêmes", "Traiteur entreprises", "Livraison & devis en ligne"], "zone": "Noisy-le-Grand, Paris et Île-de-France", "contact": "angetraiteurdeco@gmail.com · Instagram @ange.traiteur · TikTok @angetraiteur1"}, {"nom": "Mangeons Bio Ange", "statut": "SASU · SIREN 900 049 636 · Depuis mai 2017", "description": "Agroalimentaire : transformation, conditionnement et commercialisation de produits valorisant le terroir ivoirien et africain (épicerie sèche, produits transformés, plats cuisinés, jus naturels), ainsi que des prestations de restauration et de traiteur événementiel.", "services": ["Épicerie sèche & produits locaux", "Plats cuisinés africains", "Jus & boissons naturelles", "Coffrets & paniers", "Vente en gros (revendeurs)"], "zone": "Noisy-le-Grand — livraisons Paris, Île-de-France et France entière", "contact": "mangeonsbioange@gmail.com · Instagram @mangeonsbioange · TikTok @mangeonsbioange"}, {"nom": "INGUEWA", "statut": "Association loi 1901 · SIREN 924 446 123 · Depuis novembre 2022 · 4ᵉ édition en 2026", "description": "Plus grand salon en Europe consacré au mariage et à l''événementiel afro-caribéen, cofondé avec Serge Boua. Mise en relation entre futurs mariés et prestataires (traiteurs, photographes, robes, DJ…), défilés de mode, conférences et networking.", "services": ["Salon du mariage afro-caribéen", "Stands exposants", "Défilés de mode", "Conférences & ateliers", "Networking professionnel"], "zone": "Siège à Noisy-le-Grand, salon organisé à Paris — rayonnement européen", "contact": "contact@inguewa.com · TikTok @salon.inguewa"}]'::jsonb, array['Plats africains & afro-caribéens','Grillades & poissons braisés','Buffets chauds & froids','Traiteur mariages & baptêmes','Traiteur entreprises','Livraison & devis en ligne','Épicerie sèche & produits locaux','Plats cuisinés africains','Jus & boissons naturelles','Coffrets & paniers','Vente en gros (revendeurs)','Salon du mariage afro-caribéen']::text[], null, 'angetraiteurdeco@gmail.com', '07 64 41 40 33', '07 64 41 40 33', '[{"nom": "Instagram", "libelle": "@ange.traiteur", "url": "https://www.instagram.com/ange.traiteur/"}, {"nom": "TikTok", "libelle": "@angetraiteur1", "url": "https://www.tiktok.com/@angetraiteur1"}, {"nom": "Instagram", "libelle": "@mangeonsbioange", "url": "https://www.instagram.com/mangeonsbioange/"}, {"nom": "TikTok", "libelle": "@salon.inguewa", "url": "https://www.tiktok.com/@salon.inguewa"}]'::jsonb, array['/img/membres/ange-sephora-boua/1.webp','/img/membres/ange-sephora-boua/2.webp','/img/membres/ange-sephora-boua/3.webp','/img/membres/ange-sephora-boua/4.webp','/img/membres/ange-sephora-boua/5.webp']::text[], true, true, 2),
  ('chakirath-kehinde', 'Chakirath Lalokoun Kehinde', '/img/membres/chakirath-kehinde.webp', 'Fondatrice de La Magie de Chakira', 'La Magie de Chakira', 'Bien-être & phytothérapie traditionnelle', 'Beauté & bien-être', 'Paris 18e', 'Île-de-France', 'Ivoiro-française', 'Micro-entreprise · Depuis environ 5 ans', 'Plantes, racines et écorces traditionnelles et préparations artisanales comme le jus de petit cola, 100 % naturels.', 'Chakirath Lalokoun Kehinde est une entrepreneure ivoiro-française basée à Paris, fondatrice de La Magie de Chakira. Depuis environ 5 ans, elle propose des plantes, racines et écorces traditionnelles issues notamment du savoir-faire ivoirien, ainsi que des préparations artisanales comme le jus de petit cola.

Sa mission : valoriser les connaissances traditionnelles autour des plantes et les rendre accessibles à une clientèle en quête de produits 100 % naturels.', '[{"nom": "La Magie de Chakira", "statut": "Micro-entreprise · Depuis environ 5 ans", "description": "Plantes, racines et écorces traditionnelles, issues notamment du savoir-faire ivoirien, ainsi que des préparations et boissons artisanales comme le jus de petit cola.", "services": ["Jus de petit cola", "Racines & écorces traditionnelles", "Produits 100 % naturels", "Sans additif ni conservateur", "Bien-être & vitalité"], "zone": "Paris 18e, vente à distance et expédition — disponible pour événements et collaborations", "contact": ""}]'::jsonb, array['Jus de petit cola','Racines & écorces traditionnelles','Produits 100 % naturels','Sans additif ni conservateur','Bien-être & vitalité']::text[], null, 'lamagiedechaki@gmail.com', '06 51 93 68 84', '06 51 93 68 84', '[{"nom": "TikTok", "libelle": "@lamagiedechakira", "url": "https://www.tiktok.com/@lamagiedechakira"}, {"nom": "Instagram", "libelle": "@medicaments_traditionnel_bio", "url": "https://www.instagram.com/medicaments_traditionnel_bio/"}]'::jsonb, '{}'::text[], true, true, 3),
  ('nebre-chantal', 'Chantal Nebre', '/img/membres/nebre-chantal.webp', 'Mandataire d''assurance AXA', 'Mandataire d''assurance AXA', 'Assurance & protection sociale', 'Conseil & services', 'Paris', 'Île-de-France', 'Ivoirienne', 'Micro-entreprise · Depuis décembre 2025', 'Protection sociale et patrimoniale des entrepreneurs indépendants : prévoyance, épargne, retraite, mutuelle santé.', 'Chantal accompagne les entrepreneurs indépendants à protéger leurs revenus, leur famille et leur avenir financier, afin qu''ils puissent développer leur activité avec sérénité.

Un devis personnalisé est proposé à l''issue d''une évaluation des besoins et attentes de chacun. Disponible pour des déplacements professionnels et des collaborations.', '[{"nom": "Protection sociale et patrimoniale", "statut": "Micro-entreprise · Depuis décembre 2025", "description": "Protection des revenus, de la famille et de l''avenir financier des entrepreneurs indépendants, avec un devis personnalisé après évaluation des besoins.", "services": ["Prévoyance", "Épargne", "Retraite", "Mutuelle santé"], "zone": "France entière", "contact": ""}]'::jsonb, array['Prévoyance','Épargne','Retraite','Mutuelle santé']::text[], null, 'chantal.nebre.am@axa.fr', '06 95 03 06 41', '06 95 03 06 41', '[{"nom": "LinkedIn", "libelle": "Chantal Nebre"}]'::jsonb, array['/img/membres/nebre-chantal/1.webp']::text[], true, true, 4),
  ('vanessa-mouandza', 'Charlène Mouandza', '/img/membres/vanessa-mouandza.webp', 'Fondatrice du Groupe Kwinda', 'Groupe Kwinda · Innoglobe.blk', 'Événementiel, beauté & médias', 'Événementiel', 'Montry (77)', 'Île-de-France', 'Française', 'Entrepreneure', 'Événementiel haut de gamme, univers beauté et média dédié aux talents des diasporas africaines.', 'Entrepreneure visionnaire, Charlène conjugue excellence événementielle et art du bien-être d''un côté, rayonnement des talents de la diaspora de l''autre.

Deux marques, une même exigence : créer de la valeur, sublimer chaque instant et faire rayonner ceux qui osent entreprendre.', '[{"nom": "Kwinda Events & Beauty", "statut": "Événementiel haut de gamme & univers beauté", "description": "De la conception à la réalisation, Kwinda Events orchestre des événements d''exception — mariages, galas, soirées d''entreprise — où chaque détail respire l''élégance. Kwinda Beauty prolonge cette exigence : soins, coiffure et image sur mesure, pour révéler beauté et confiance.", "services": ["Organisation d''événements", "Agence d''hôtesses haut de gamme", "Mariages & galas", "Décoration & scénographie", "Massages & soins bien-être", "Coiffures événementielles", "Tresses, locks & perruques", "Conseil en image"], "zone": "", "contact": "kwindainfo@gmail.com · Facebook & TikTok : Kwinda Events & Beauty"}, {"nom": "Innoglobe.blk", "statut": "Média", "description": "Plateforme média consacrée à la valorisation des entrepreneurs, innovateurs et talents issus des diasporas africaines et afro-descendantes, favorisant connexions, visibilité et développement de projets. Là où les talents rencontrent les opportunités.", "services": ["Promotion de l''entrepreneuriat", "Interviews", "Networking & mise en relation", "Valorisation des talents", "Couverture d''événements économiques", "Accompagnement à la visibilité"], "zone": "", "contact": "Facebook & TikTok : Innoglobe.blk"}]'::jsonb, array['Organisation d''événements','Agence d''hôtesses haut de gamme','Mariages & galas','Décoration & scénographie','Massages & soins bien-être','Coiffures événementielles','Tresses, locks & perruques','Conseil en image','Promotion de l''entrepreneuriat','Interviews','Networking & mise en relation','Valorisation des talents']::text[], null, 'kwindainfo@gmail.com', '07 49 61 80 58', '07 49 61 80 58', '[{"nom": "Facebook", "libelle": "Kwinda Events & Beauty"}, {"nom": "Facebook", "libelle": "Innoglobe.blk"}]'::jsonb, array['/img/membres/vanessa-mouandza/1.webp','/img/membres/vanessa-mouandza/2.webp']::text[], true, true, 5),
  ('claudia-brooker-loubassa', 'Claudia Brooker Loubassa', '/img/membres/claudia-brooker-loubassa.webp', 'Thérapeute, psychopraticienne & sophrologue', 'Light Bubble Counselling', 'Thérapie & accompagnement psychologique', 'Beauté & bien-être', 'Nottingham', 'Royaume-Uni', null, 'Profession libérale · En exercice depuis 2014', 'Accompagnement thérapeutique en français et en anglais, en ligne et en présentiel, avec une approche intégrative.', 'Claudia exerce depuis plusieurs années avec une approche intégrative et centrée sur la personne, associant la parole, les émotions et le travail corps-esprit pour favoriser un mieux-être durable.

Accompagnement proposé en français et en anglais, dans un cadre bienveillant, confidentiel et sans jugement : anxiété, stress, burn-out, traumatismes (TSPT), dépression, deuil, difficultés relationnelles et de couple, violences psychologiques, douleurs chroniques (fibromyalgie), addictions, ainsi que les enjeux liés à l''expatriation et à l''identité culturelle.', '[{"nom": "Light Bubble Counselling", "statut": "Profession libérale · Depuis 2014", "description": "Accompagnement thérapeutique en présentiel et en ligne, en français et en anglais.", "services": ["Séances individuelles adultes", "Séances de couple", "Groupes thérapeutiques", "Sophrologie", "Consultations en français & anglais", "Visioconférence & présentiel"], "zone": "En ligne (Zoom, WhatsApp, Teams, Google Meet) dans toute l''Europe, en présentiel à Nottingham (Royaume-Uni)", "contact": ""}]'::jsonb, array['Séances individuelles adultes','Séances de couple','Groupes thérapeutiques','Sophrologie','Consultations en français & anglais','Visioconférence & présentiel']::text[], 'https://www.light-bubble.fr', 'claudia@light-bubble.fr', '+44 7593 659264', '+44 7593 659264', '[{"nom": "Instagram", "libelle": "@claudia.lou.984", "url": "https://www.instagram.com/claudia.lou.984/"}, {"nom": "Facebook", "libelle": "Counselling and Sophrology at Light Bubble"}, {"nom": "LinkedIn", "libelle": "Claudia Brooker Loubassa"}]'::jsonb, '{}'::text[], true, true, 6),
  ('claudia-pokou', 'Claudia Mélaine Pokou', '/img/membres/claudia-pokou.webp', 'Personal shopper & mannequin', 'MC Personal Shopper', 'Mode & shopping personnalisé', 'Mode & beauté', null, 'Île-de-France', null, 'Entrepreneure en devenir', 'Shopping personnalisé selon le style, les envies et le budget ; mannequin et modèle photo.', 'Diplômée d''une licence en sciences du langage et d''un bachelor en stratégie et management des organisations, Claudia Mélaine Pokou conjugue rigueur académique et sens du terrain.

Personal shopper sous la marque MC Personal Shopper, elle met son sens de l''écoute et du conseil au service d''un shopping personnalisé et haut de gamme. Mannequin et modèle photo, elle a défilé pour des maisons de créateurs. Entre mode et entrepreneuriat, elle transforme, projet après projet, ses passions en ambitions professionnelles.', '[{"nom": "MC Personal Shopper", "statut": "En cours de lancement", "description": "Accompagnement dans les achats pour trouver les meilleures pièces selon le style, les envies et le budget. Il suffit d''envoyer son besoin, son budget et ses inspirations pour recevoir une sélection personnalisée.", "services": ["Shopping personnalisé", "Conseils mode & looks", "Recherche d''articles tendance"], "zone": "", "contact": ""}, {"nom": "Mannequin & modèle photo", "statut": "Activité artistique", "description": "Défilés et shootings : une activité artistique qui nourrit son sens de la présentation et sa passion pour la mode.", "services": ["Défilés", "Shooting photo", "Présentation de produits"], "zone": "", "contact": ""}]'::jsonb, array['Shopping personnalisé','Conseils mode & looks','Recherche d''articles tendance','Défilés','Shooting photo','Présentation de produits']::text[], null, 'pokoumelaine@gmail.com', '06 35 57 62 01', '06 35 57 62 01', '[{"nom": "TikTok", "libelle": "@pokoumelaine", "url": "https://www.tiktok.com/@pokoumelaine"}, {"nom": "Facebook", "libelle": "Affouemelainepokou"}]'::jsonb, array['/img/membres/claudia-pokou/1.webp','/img/membres/claudia-pokou/2.webp','/img/membres/claudia-pokou/3.webp']::text[], true, true, 7),
  ('fucia-huur', 'Fucia Huur', '/img/membres/fucia-huur.webp', 'Fondatrice de Queen Yemuna Cosmétique', 'Queen Yemuna Cosmétique', 'Cosmétique & bien-être', 'Beauté & bien-être', 'Clamart (92)', 'Île-de-France', 'Saramaka (Suriname / Guyane française)', 'Micro-entreprise · 25 ans d''expérience en dermocosmétique et pharmacie', 'Institut de beauté et de bien-être naturel inspiré de l''Amazonie, conseil en phytothérapie et accompagnement bien-être.', 'Queen Yemuna Cosmétique est un institut de beauté et de bien-être naturel inspiré des richesses de l''Amazonie (soins esthétiques, conseils personnalisés, produits à base d''aloe vera), porté par l''origine Saramaka de Fucia (Suriname / Guyane française).

Distributrice Forever Living, elle est également conseillère en phytothérapie et parapharmacie, et conseillère bien-être spécialisée en gestion du poids et rééquilibrage alimentaire (programmes détox, conseils nutritionnels, suivi et motivation).', '[{"nom": "Queen Yemuna Cosmétique", "statut": "Micro-entreprise", "description": "Institut de beauté et de bien-être naturel ; conseil en phytothérapie et accompagnement bien-être pour femmes, hommes et familles.", "services": ["Soins du visage et du corps", "Diagnostic de peau", "Massages bien-être", "Épilation, manucure, beauté des pieds", "Produits de l''Amazonie et aloe vera", "Programmes bien-être et détox", "Accompagnement gestion du poids", "Ateliers beauté et bien-être"], "zone": "Île-de-France et France entière (en ligne) ; Clamart et environs en présentiel ; accompagnement à distance", "contact": ""}]'::jsonb, array['Soins du visage et du corps','Diagnostic de peau','Massages bien-être','Épilation, manucure, beauté des pieds','Produits de l''Amazonie et aloe vera','Programmes bien-être et détox','Accompagnement gestion du poids','Ateliers beauté et bien-être']::text[], 'https://queenyemunacosmetique.fr', 'narurellemineral97@gmail.com', '06 12 84 26 82', '06 12 84 26 82', '[{"nom": "Instagram", "libelle": "@queen_yemuna_cosmetique", "url": "https://www.instagram.com/queen_yemuna_cosmetique/"}, {"nom": "Facebook", "libelle": "Queen Yemuna Cosmétique"}, {"nom": "TikTok", "libelle": "@queenyemuna", "url": "https://www.tiktok.com/@queenyemuna"}, {"nom": "LinkedIn", "libelle": "Queen Yemuna"}]'::jsonb, array['/img/membres/fucia-huur/1.webp']::text[], true, true, 8),
  ('gledis-kiala', 'Gledis Kiala', '/img/membres/gledis-kiala.webp', 'Fondatrice de La Perle Glevent''s', 'La Perle Glevent''s', 'Événementiel · location de salle', 'Événementiel', 'Bobigny', 'Île-de-France', 'Franco-congolaise', 'SASU', 'Salle de réception élégante de 200 personnes à Évry, avec traiteur et décoration.', 'Gledis Kiala est une entrepreneure franco-congolaise basée à Bobigny, fondatrice de La Perle Glevent''s à Évry (91).

Sa salle de réception, d''une capacité de 200 personnes, accueille tous types d''événements et séduit par son cadre élégant et convivial. Un lieu pensé pour sublimer chaque célébration, du mariage coutumier aux réceptions professionnelles.', '[{"nom": "La Perle Glevent''s", "statut": "SASU · Évry (91)", "description": "Salle de réception pour tous types d''événements (200 personnes), avec des prestations de traiteur et de décoration sur certaines locations.", "services": ["Location de salle de réception", "Traiteur", "Décoration", "Mariages & réceptions", "Événements d''entreprise", "Jusqu''à 200 personnes"], "zone": "Évry (91), locations pour événements en Île-de-France", "contact": ""}]'::jsonb, array['Location de salle de réception','Traiteur','Décoration','Mariages & réceptions','Événements d''entreprise','Jusqu''à 200 personnes']::text[], 'https://laperleglevents.com', 'sallelaperle@gmail.com', '06 76 50 84 05', '06 76 50 84 05', '[{"nom": "Instagram", "libelle": "Laperleglevents / Laperle location"}]'::jsonb, array['/img/membres/gledis-kiala/1.webp','/img/membres/gledis-kiala/2.webp','/img/membres/gledis-kiala/3.webp']::text[], true, true, 9),
  ('gylly-jacquet', 'Gylly Jacquet-Hildebert', '/img/membres/gylly-jacquet.webp', 'Travel planner', 'Gylly Passion Business Travel', 'Voyage & tourisme', 'Voyage', 'Bretagne · Paris', 'France', 'Guadeloupéenne', 'Auto-entrepreneure · Travel planner depuis 2 ans', 'Voyages sur mesure : lune de miel, EVG/EVJF, séjours personnalisés, de la destination au budget.', 'Gylly Passion Business Travel accompagne les voyageurs dans la conception sur mesure de leur séjour (lune de miel, EVG/EVJF, séjours personnalisés), en présentiel ou à distance, quel que soit le lieu ou la saison.

Gylly conseille sur la destination, l''itinéraire, les hébergements, les transports, les activités, les restaurants et le budget. Les clients réservent ensuite directement auprès des prestataires recommandés, gardant la maîtrise de leurs réservations et paiements, avec un accompagnement jusqu''au départ. Ambassadrice d''une plateforme de voyage depuis 5 ans.', '[{"nom": "Gylly Passion Business Travel", "statut": "Auto-entrepreneure", "description": "Conception de voyages sur mesure, conseils et accompagnement jusqu''au départ.", "services": ["Recherche de destination", "Itinéraire sur mesure", "Sélection des hébergements", "Transports", "Activités & restaurants", "Estimation de budget", "Lune de miel & voyage de noces", "EVG / EVJF & séjours personnalisés"], "zone": "Entre la Bretagne, Paris, les Antilles et l''Afrique — en présentiel ou à distance", "contact": ""}]'::jsonb, array['Recherche de destination','Itinéraire sur mesure','Sélection des hébergements','Transports','Activités & restaurants','Estimation de budget','Lune de miel & voyage de noces','EVG / EVJF & séjours personnalisés']::text[], 'https://gylly.taplink.ws', 'etapholidays@gmail.com', '06 64 85 61 58', '06 64 85 61 58', '[{"nom": "Instagram", "libelle": "@etapholidays", "url": "https://www.instagram.com/etapholidays/"}, {"nom": "TikTok", "libelle": "@voyages.sur.mesur", "url": "https://www.tiktok.com/@voyages.sur.mesur"}]'::jsonb, '{}'::text[], true, true, 10),
  ('habiba-dehbi', 'Habiba Dehbi', '/img/membres/habiba-dehbi.webp', 'Présidente de SABERINES et de FEDA Maroc', 'SABERINES · FEDA Maroc · OIDT', 'Associatif & entrepreneuriat social', 'Associatif', 'Grigny (91)', 'France · Maroc', 'Marocaine', 'Statut associatif · Marque Cosmy-DH en préparation', 'Insertion sociale et professionnelle, entrepreneuriat féminin francophone et diplomatie territoriale entre l''Afrique et l''Europe.', 'D''origine marocaine, Habiba est présidente de l''association SABERINES (fondée en 2009 à Grigny, Essonne), qui accompagne l''insertion sociale et professionnelle des primo-arrivants et des femmes à travers ateliers, formations et accompagnement administratif.

Elle préside également FEDA Maroc (Femmes Entrepreneures d''Afrique), réseau de soutien à l''entrepreneuriat féminin francophone, et a été nommée en avril 2026 responsable de l''entrepreneuriat et des expositions à l''OIDT (Observatoire international de la diplomatie territoriale).

Diplômée de l''Art culinaire international (UMAC, Tanger) et ambassadrice de la gastronomie marocaine, elle est aussi artiste peintre récompensée. Son projet : une Maison citoyenne internationale à Dakhla, dédiée au partage et à l''entrepreneuriat entre l''Afrique et l''Europe. Elle développe par ailleurs une marque de bijoux et accessoires, Cosmy-DH.', '[{"nom": "Engagements", "statut": "", "description": "Présidences associatives, entrepreneuriat social et projets entre l''Afrique et l''Europe.", "services": ["Présidente — association SABERINES", "Présidente — FEDA Maroc", "Entrepreneuriat & expositions — OIDT", "Ambassadrice art culinaire (UMAC)", "Artiste peintre", "Bijoux & accessoires Cosmy-DH (en préparation)"], "zone": "Grigny (Essonne) — rayonnement Maroc, Afrique et Europe (Genève, Dakhla)", "contact": ""}]'::jsonb, array['Présidente — association SABERINES','Présidente — FEDA Maroc','Entrepreneuriat & expositions — OIDT','Ambassadrice art culinaire (UMAC)','Artiste peintre','Bijoux & accessoires Cosmy-DH (en préparation)']::text[], null, 'Habiba91170@hotmail.fr', '+33 6 41 38 80 82', '+33 6 41 38 80 82', '[]'::jsonb, '{}'::text[], true, true, 11),
  ('manuela-pokou', 'Manuela Pokou', '/img/membres/manuela-pokou.webp', 'Fondatrice de MP Business Consulting · autrice et formatrice', 'MP Business Consulting · Akwaba''Déstock', 'Formation, déstockage & commerce international', 'Commerce & distribution', null, 'Île-de-France', 'Ivoirienne', 'Depuis 2019', 'Formation à l''import Chine, achat accompagné et déstockage, avec la méthode C.A.P.E. ; autrice de deux livres.', 'Formatrice en import Chine, grossiste dans le déstockage, autrice, formatrice et conférencière, Manuela accompagne les entrepreneures de la diaspora de l''idée à la structuration de leur activité, via sa méthodologie C.A.P.E. (Clarifier, Acquérir, Protéger, Évoluer).

Autrice de deux livres publiés (« Transformer son stock en cash » ; « Femme. Maman. Épouse. Et maintenant cheffe de ton business ») et d''un troisième en cours d''écriture (« Importation intelligente »).', '[{"nom": "MP Business Consulting", "statut": "Import Chine depuis 2019 · Formation & achat accompagné depuis 2023", "description": "Experte en commerce international avec la Chine et en déstockage de vêtements pour enfants. De l''idée au business par la clarification et la structuration.", "services": ["Formation import Chine à distance", "Achat accompagné Chine", "Déstockage vêtements enfants", "Formation déstockage", "Accompagnement personnalisé"], "zone": "France / Europe et Côte d''Ivoire / Afrique — en ligne et en présentiel", "contact": ""}, {"nom": "Akwaba''Déstock", "statut": "Micro-entreprise · Depuis 2023", "description": "Déstockage d''articles pour enfants et d''électroménager, codirigé avec sa sœur, pour la diaspora en Europe et l''Afrique.", "services": ["Articles enfants en déstockage", "Électroménager en déstockage"], "zone": "Côte d''Ivoire et France — expédition et livraison", "contact": ""}]'::jsonb, array['Formation import Chine à distance','Achat accompagné Chine','Déstockage vêtements enfants','Formation déstockage','Accompagnement personnalisé','Articles enfants en déstockage','Électroménager en déstockage']::text[], null, 'manuelapokou@outlook.fr', '+33 7 59 62 29 39', '+33 7 59 62 29 39', '[{"nom": "Instagram", "libelle": "@manuelapokou", "url": "https://www.instagram.com/manuelapokou/"}, {"nom": "Facebook", "libelle": "Manuela Pokou"}, {"nom": "TikTok", "libelle": "@manuelapokou7", "url": "https://www.tiktok.com/@manuelapokou7"}]'::jsonb, array['/img/membres/manuela-pokou/1.webp','/img/membres/manuela-pokou/2.webp','/img/membres/manuela-pokou/3.webp']::text[], true, true, 12),
  ('marie-louise-koffi', 'Marie-Louise Koffi', '/img/membres/marie-louise-koffi.webp', 'Fondatrice de Malou Shop · associée Akwaba''Déstock', 'Malou Shop · Akwaba''Déstock', 'Déstockage & commerce en gros', 'Commerce & distribution', null, 'Île-de-France', 'Ivoirienne', 'Entrepreneure', 'Déstockage en gros d''articles de marque pour enfants et électroménager, pour boutiques et revendeurs d''Afrique et de la diaspora.', 'Entrepreneure dynamique et rigoureuse, Marie-Louise Koffi est spécialisée dans le déstockage en gros d''articles de marque pour enfants, à destination des boutiques, revendeurs, organisateurs de ventes privées et entrepreneurs d''Afrique et de la diaspora, ainsi que dans l''électroménager au détail.

Elle est également associée d''Akwaba''Déstock (Côte d''Ivoire), et personal shopper à ses heures (matériaux de construction, équipements du bâtiment, décoration, machines professionnelles).', '[{"nom": "Malou Shop", "statut": "", "description": "Déstockage en gros d''articles de marque pour enfants et électroménager.", "services": ["Vêtements & chaussures enfants", "Jouets et articles divers", "Électroménager", "Vente en gros — boutiques & revendeurs", "Accompagnement d''entrepreneurs", "Personal shopper"], "zone": "Europe, Afrique et diaspora — livraison et expédition", "contact": ""}]'::jsonb, array['Vêtements & chaussures enfants','Jouets et articles divers','Électroménager','Vente en gros — boutiques & revendeurs','Accompagnement d''entrepreneurs','Personal shopper']::text[], null, 'Marielouise87@outlook.fr', '+33 7 44 29 50 39', '+33 7 44 29 50 39', '[{"nom": "Instagram", "libelle": "@maloudestockage", "url": "https://www.instagram.com/maloudestockage/"}, {"nom": "TikTok", "libelle": "@maloudestockage", "url": "https://www.tiktok.com/@maloudestockage"}, {"nom": "Facebook", "libelle": "Malou Kra Epse Koffi"}]'::jsonb, array['/img/membres/marie-louise-koffi/1.webp','/img/membres/marie-louise-koffi/2.webp','/img/membres/marie-louise-koffi/3.webp','/img/membres/marie-louise-koffi/4.webp','/img/membres/marie-louise-koffi/5.webp','/img/membres/marie-louise-koffi/6.webp','/img/membres/marie-louise-koffi/7.webp','/img/membres/marie-louise-koffi/8.webp']::text[], true, true, 13),
  ('parfaite-mambo', 'Parfaite Mambo', '/img/membres/parfaite-mambo.webp', 'Couturière, créatrice de la marque Parfaite Mambo', 'PARFAITEMAMBO Couture', 'Couture & mode', 'Mode & beauté', 'Paris', 'Île-de-France', null, 'Micro-entreprise · 3 ans d''activité', 'Couture sur mesure, confection, accessoires en tissu et ateliers ; présidente de l''association 2A2CB.', 'PARFAITEMAMBO Couture propose la couture sur mesure à partir de patrons propres à la maison, la confection de vêtements, l''animation d''ateliers et la vente d''accessoires en tissu. Les vêtements s''adressent aux femmes, les accessoires à tous.

Parfaite préside également l''association 2A2CB (Accompagnement et conseils en couture et/ou en broderie).', '[{"nom": "PARFAITEMAMBO Couture", "statut": "Micro-entreprise · 3 ans d''activité", "description": "Couture sur mesure, confection et accessoires en tissu.", "services": ["Couture sur mesure", "Confection de vêtements sur mesure", "Accessoires en tissu", "Ateliers couture & broderie"], "zone": "Île-de-France — vente nationale et internationale", "contact": ""}]'::jsonb, array['Couture sur mesure','Confection de vêtements sur mesure','Accessoires en tissu','Ateliers couture & broderie']::text[], null, 'parfaitemambocouture@gmal.com', '+33 6 75 77 15 76', '+33 6 75 77 15 76', '[{"nom": "Instagram", "libelle": "@parfaitemambocouture", "url": "https://www.instagram.com/parfaitemambocouture/"}, {"nom": "TikTok", "libelle": "@parfaitemambocouture", "url": "https://www.tiktok.com/@parfaitemambocouture"}]'::jsonb, array['/img/membres/parfaite-mambo/1.webp','/img/membres/parfaite-mambo/2.webp']::text[], true, true, 14),
  ('saly-keita', 'Saly Keita', '/img/membres/saly-keita.webp', 'Fondatrice de Bouquet by S', 'Bouquet by S', 'Art floral & décoration', 'Événementiel', 'Champigny-sur-Marne', 'Île-de-France', null, 'Micro-entreprise · Depuis 2026', 'Art floral et décoration événementielle : décorations sur mesure, bars floraux, fleurs exotiques et ateliers.', 'Bouquet by S est une marque spécialisée dans l''art floral et la décoration événementielle : décorations sur mesure, bars floraux interactifs et ateliers créatifs.

Tout type de fleurs, des variétés classiques aux plus rares, avec une attention particulière aux fleurs exotiques d''Afrique, des Caraïbes et d''Amérique du Sud, pour des créations uniques, raffinées et personnalisées.', '[{"nom": "Bouquet by S", "statut": "Micro-entreprise · Depuis 2026", "description": "Créations florales uniques pour mariages et événements, bars floraux et ateliers.", "services": ["Art floral mariages & événements", "Décoration florale sur mesure", "Bar floral événementiel", "Ateliers créatifs", "Créations personnalisées", "Fleurs exotiques (Afrique, Caraïbes, Amérique du Sud)"], "zone": "Île-de-France et toute la France — déplacements et collaborations", "contact": ""}]'::jsonb, array['Art floral mariages & événements','Décoration florale sur mesure','Bar floral événementiel','Ateliers créatifs','Créations personnalisées','Fleurs exotiques (Afrique, Caraïbes, Amérique du Sud)']::text[], null, 'bouquetbys@gmail.com', '06 15 86 39 26', '06 15 86 39 26', '[{"nom": "Instagram", "libelle": "@bouquet.by.s", "url": "https://www.instagram.com/bouquet.by.s/"}, {"nom": "TikTok", "libelle": "@bouquet.by.sk", "url": "https://www.tiktok.com/@bouquet.by.sk"}]'::jsonb, array['/img/membres/saly-keita/1.webp','/img/membres/saly-keita/2.webp','/img/membres/saly-keita/3.webp','/img/membres/saly-keita/4.webp']::text[], true, true, 15),
  ('sephora-megard', 'Sephora Megard', '/img/membres/sephora-megard.webp', 'Fondatrice de SublimCake', 'SublimCake', 'Pâtisserie événementielle', 'Restauration & alimentation', 'Créteil', 'Île-de-France', 'Togolaise', 'Micro-entreprise · Depuis 2019', 'Pâtisseries et gâteaux sur mesure, spécialiste des wedding cakes et entremets de mariage.', 'Sephora Megard est une entrepreneure togolaise basée à Créteil, fondatrice de SublimCake. Depuis 2019, elle conçoit des pâtisseries et gâteaux sur mesure, avec une expertise particulière dans les wedding cakes et entremets pour mariages.

Chaque pièce est pensée comme une création unique : élégante, gourmande et personnalisée, pour accompagner les moments importants de ses clients.', '[{"nom": "SublimCake", "statut": "Micro-entreprise · Depuis 2019", "description": "Création de pâtisseries et de gâteaux sur mesure. Livraison et prestations sur demande, selon le lieu et le type d''événement.", "services": ["Wedding cakes", "Gâteaux & entremets sur mesure", "Pâtisseries événementielles", "Pièces sucrées cocktails & réceptions", "Créations personnalisées mariages", "Collaborations wedding planners"], "zone": "Île-de-France — prestations sur demande et collaborations avec les professionnels de l''événementiel", "contact": ""}]'::jsonb, array['Wedding cakes','Gâteaux & entremets sur mesure','Pâtisseries événementielles','Pièces sucrées cocktails & réceptions','Créations personnalisées mariages','Collaborations wedding planners']::text[], null, 'sublimcake@outlook.fr', '06 05 12 34 07', '06 05 12 34 07', '[{"nom": "Instagram", "libelle": "@sublimcake_", "url": "https://www.instagram.com/sublimcake_/"}]'::jsonb, array['/img/membres/sephora-megard/1.webp','/img/membres/sephora-megard/2.webp','/img/membres/sephora-megard/3.webp']::text[], true, true, 16)
on conflict (slug) do nothing;

-- Le bureau utilise désormais les portraits de la Vitrine
update public.membres_bureau set photo_url = '/img/membres/' || slug || '.webp'
where (photo_url is null or photo_url like '/img/bureau/%' or photo_url like '%membre-temp%')
  and slug in (select slug from public.annuaire_membres);

-- ---------------------------------------------------------------------
-- 10. Actualités déjà publiées sur le site (ajoutées une seule fois)
-- ---------------------------------------------------------------------
insert into public.actualites (slug, titre, date_pub, resume, contenu, image_url, publie) values
  ('marche-de-noel-paris-bastille', 'Marché de Noël à Paris Bastille', '2026-12-03', 'Du 4 au 6 décembre, les créatrices du réseau vous attendent pour trois jours d''exception.', 'Mode, beauté, artisanat, gastronomie, décoration et idées cadeaux : venez découvrir le savoir-faire des entrepreneures du réseau. Un moment convivial pour soutenir l''entrepreneuriat féminin avant les fêtes.', null, true),
  ('presentation-des-voeux-2027', 'Présentation des vœux le 9 janvier', '2026-12-03', 'Une rencontre conviviale pour lancer ensemble une nouvelle année d''actions.', 'Le bureau présentera ses vœux et les projets de l''année aux membres et aux partenaires. Les informations pratiques seront publiées dans l''agenda.', null, true),
  ('publication-journal-officiel', 'Le HCFCED publié au Journal officiel', '2025-09-23', 'L''association, déclarée le 19 septembre 2025, est officiellement publiée.', 'Le Haut Conseil des Femmes Chefs d''Entreprise de la Diaspora a été déclaré le 19 septembre 2025 et publié au Journal officiel du 23 septembre 2025 (annonce n° 2416). Son objet : promouvoir l''entrepreneuriat féminin.', '/img/galerie/affiche-1-800.webp', true)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- 11. Diagnostic des accès (affiché dans « Mon compte ») et lecture de la médiathèque
-- ---------------------------------------------------------------------
create or replace function public.diagnostic_acces()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'connectee', auth.uid() is not null,
    'niveau', coalesce(auth.jwt() ->> 'aal', 'inconnu'),
    'role', (select a.role from public.administrateurs a where a.user_id = auth.uid()),
    'droits_contenus', public.a_le_role(array['super_admin','bureau','communication']),
    'droits_adhesions', public.a_le_role(array['super_admin','bureau','secretariat']),
    'droits_comptes', public.a_le_role(array['super_admin'])
  );
$$;
revoke all on function public.diagnostic_acces() from public, anon;
grant execute on function public.diagnostic_acces() to authenticated;

-- La médiathèque doit pouvoir lister les images envoyées
drop policy if exists medias_lecture on storage.objects;
create policy medias_lecture on storage.objects for select to authenticated
  using (bucket_id = 'medias' and public.a_le_role(array['super_admin', 'bureau', 'communication']));

-- ---------------------------------------------------------------------
-- 12. Autorisations d'accès aux tables (indispensables sur les projets Supabase récents,
--     qui ne les accordent plus automatiquement). Les règles RLS restent le vrai contrôle :
--     ces autorisations permettent seulement à la base d'appliquer ces règles.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

-- Contenus publics : lecture pour tous, écriture pour les comptes connectés (filtrée par les règles RLS)
grant select on public.membres_bureau, public.departements, public.evenements, public.galerie, public.partenaires,
  public.annuaire_membres, public.actualites, public.parametres_site, public.activites, public.faq, public.departement_membres
  to anon, authenticated;
grant insert, update, delete on public.membres_bureau, public.departements, public.evenements, public.galerie, public.partenaires,
  public.annuaire_membres, public.actualites, public.parametres_site, public.activites, public.faq, public.departement_membres
  to authenticated;

-- Formulaires : le public peut seulement envoyer ; l'équipe lit et traite (selon son rôle)
grant insert on public.demandes_adhesion, public.messages_contact to anon, authenticated;
grant select, update, delete on public.demandes_adhesion, public.messages_contact to authenticated;

-- Comptes et journal : réservés aux comptes connectés (puis filtrés par rôle)
grant select, insert, update, delete on public.administrateurs to authenticated;
grant select on public.journal_activite to authenticated;

-- ---------------------------------------------------------------------
-- 13. Discours centré sur la diaspora (question fréquente reformulée, si non modifiée)
-- ---------------------------------------------------------------------
update public.faq
set question = 'Le réseau est-il réservé à un pays ?',
    reponse = 'Non. Le réseau est ouvert aux femmes entrepreneures de toute la diaspora, où qu''elles vivent.'
where question = 'Faut-il vivre en France ?';

-- Nouvelle image « Ateliers et formations »
update public.activites set image_url = '/img/activites/formation-2.webp'
where cle = 'formation' and image_url = '/img/activites/formation.webp';

-- Nouvelle image « Mentorat »
update public.activites set image_url = '/img/activites/mentorat-2.webp'
where cle = 'mentorat' and image_url = '/img/activites/mentorat.webp';

-- 14. Images générées (activités, départements, événements, actualité)
update public.activites set image_url = '/img/activites/' || cle || '-2.webp'
where cle in ('reseau','projets','international','visibilite') and image_url = '/img/activites/' || cle || '.webp';
update public.departements set image_url = '/img/departements/dept-' || numero || '.webp'
where image_url is null and numero in ('01','02','03','04','05','06');
update public.evenements set image_url = '/img/evenements/' || slug || '.webp'
where image_url is null and slug in ('marche-de-noel-2026','journee-portes-ouvertes-2026','presentation-des-voeux-2027');
update public.actualites set image_url = '/img/actualites/marche-de-noel.webp'
where image_url is null and slug = 'marche-de-noel-paris-bastille';
update public.actualites set image_url = '/img/actualites/voeux.webp'
where image_url is null and slug = 'presentation-des-voeux-2027';

-- 15. Bureau exécutif réduit à la présidente et à la vice-présidente
-- (les autres restent dans l'annuaire et les départements ; masquées ici, pas supprimées)
update public.membres_bureau set publie = false
where slug not in ('ange-sephora-boua', 'gylly-jacquet');
-- Chiffre clé « Dirigeantes au bureau » remplacé par « Activités »
update public.parametres_site
set donnees = jsonb_set(donnees, '{chiffres}',
  (select jsonb_agg(case when e->>'libelle' = 'Dirigeantes au bureau'
                         then jsonb_build_object('valeur', '6', 'libelle', 'Activités') else e end)
   from jsonb_array_elements(donnees->'chiffres') e))
where id = 1 and donnees->'chiffres' @> '[{"libelle": "Dirigeantes au bureau"}]';

-- 16. Partenaires : nouveaux logos (les anciens sont retirés)
delete from public.partenaires;
insert into public.partenaires (nom, logo_url, categorie, ordre) values
  ('Inguewa Défilé', '/img/partenaires/inguewa-defile.webp', 'partenaire', 1),
  ('Kwinda Events', '/img/partenaires/kwinda-events.webp', 'partenaire', 2),
  ('NatShow', '/img/partenaires/natshow.webp', 'media', 3),
  ('LemFi', '/img/partenaires/lemfi.webp', 'partenaire', 4),
  ('Ange Traiteur & Déco', '/img/partenaires/ange-traiteur-deco.webp', 'partenaire', 5),
  ('Afrocast', '/img/partenaires/afrocast.webp', 'media', 6);

-- 17. Adhésion et paiement : acceptation du règlement intérieur, PDF dans la médiathèque
alter table public.demandes_adhesion add column if not exists reglement_accepte boolean not null default false;
alter table public.demandes_adhesion add column if not exists reglement_version text check (char_length(reglement_version) <= 60);
update storage.buckets
set allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png', 'application/pdf'],
    file_size_limit = 10485760
where id = 'medias';

-- 18. Nouveau partenaire GESFI Group et photo de galerie (distinction DDDAY de la présidente)
insert into public.partenaires (nom, logo_url, categorie, ordre)
select 'GESFI Group', '/img/partenaires/gesfi-group.webp', 'partenaire', 7
where not exists (select 1 from public.partenaires where nom = 'GESFI Group');
insert into public.galerie (image_url, mini_url, legende, ordre)
select '/img/galerie/distinction-ddday-ange-boua.webp', '/img/galerie/distinction-ddday-ange-boua-800.webp',
       'Ange Boua, présidente du HCFCED, lauréate de la distinction DDDAY « Femme inspirante et d''exception » (PLAMFE, 7 mars 2026)', 0
where not exists (select 1 from public.galerie where image_url = '/img/galerie/distinction-ddday-ange-boua.webp');

-- 19. Galerie : photos de soirée
insert into public.galerie (image_url, mini_url, legende, ordre)
select '/img/galerie/soiree-membre-1.webp', '/img/galerie/soiree-membre-1-800.webp', 'Moment de convivialité lors d''une rencontre du HCFCED', 1
where not exists (select 1 from public.galerie where image_url = '/img/galerie/soiree-membre-1.webp');
insert into public.galerie (image_url, mini_url, legende, ordre)
select '/img/galerie/soiree-presidente.webp', '/img/galerie/soiree-presidente-800.webp', 'La présidente du HCFCED avec une invitée, devant le mur des partenaires', 2
where not exists (select 1 from public.galerie where image_url = '/img/galerie/soiree-presidente.webp');
insert into public.galerie (image_url, mini_url, legende, ordre)
select '/img/galerie/soiree-membre-2.webp', '/img/galerie/soiree-membre-2-800.webp', 'Une entrepreneure du réseau devant le mur des partenaires', 3
where not exists (select 1 from public.galerie where image_url = '/img/galerie/soiree-membre-2.webp');

-- 20. Programme 2026-2027 (calendrier officiel), actualité, téléphone du secrétariat
update public.evenements set titre = 'Présentation des vœux et des activités', debut = '2027-01-02', fin = '2027-01-02',
  lieu = 'Salle Jacqueline Zatloukal', horaires = '12 h – 17 h',
  description = 'Les orientations et projets 2027 présentés aux membres, pour se mobiliser autour du programme annuel.'
where slug = 'presentation-des-voeux-2027';
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'rencontre-inaugurale-2026', 'Rencontre inaugurale de la nouvelle année', '2026-01-24', '2026-01-24', null, 'Orientations stratégiques de l''année, liens entre les membres et vision du Haut Conseil.', null, null, null, '/img/accueil-groupe-1200.webp'
where not exists (select 1 from public.evenements where slug = 'rencontre-inaugurale-2026');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'lancement-officiel-2026', 'Lancement officiel du HCFCED', '2026-03-27', '2026-03-27', null, 'Reconnaissance officielle de l''association, présentation des instances dirigeantes, de la mission et des valeurs.', null, null, null, '/img/galerie/affiche-1.webp'
where not exists (select 1 from public.evenements where slug = 'lancement-officiel-2026');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'diner-gala-2026', 'Dîner gala de fin d''année', '2026-12-12', '2026-12-12', null, 'Célébrer les réalisations de l''année et récompenser l''engagement des membres, dans l''élégance et la convivialité.', null, null, null, '/img/departements/dept-04.webp'
where not exists (select 1 from public.evenements where slug = 'diner-gala-2026');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'galette-2027', 'La galette du Haut Conseil', '2027-01-30', '2027-01-30', 'Salle Jacqueline Zatloukal', 'Un moment convivial entre membres autour de la galette.', 'Horaires à définir', null, 'Participation : 10 €', '/img/activites/reseau-2.webp'
where not exists (select 1 from public.evenements where slug = 'galette-2027');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'gala-remise-de-prix-2027', 'Cérémonie de remise de prix & Gala des Femmes Entrepreneures', '2027-03-20', '2027-03-20', 'Paris 15e', 'Mettre à l''honneur les femmes entrepreneures, valoriser leurs parcours et réunir acteurs économiques et associatifs.', '19 h – 1 h', '18–20 rue du Colonel Pierre Avia, 75015 Paris', null, '/img/departements/dept-04.webp'
where not exists (select 1 from public.evenements where slug = 'gala-remise-de-prix-2027');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'formation-montage-floral-2027', 'Formation : montage floral pour événements et maison', '2027-04-24', '2027-04-24', 'Salle Jacqueline Zatloukal', 'Des compétences pratiques et de nouvelles perspectives d''activité dans l''art floral.', '12 h – 18 h', null, null, '/img/activites/formation-2.webp'
where not exists (select 1 from public.evenements where slug = 'formation-montage-floral-2027');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'atelier-bien-etre-2027', 'Rencontre bien-être : gestion du stress', '2027-05-22', '2027-05-22', 'Salle Jacqueline Zatloukal', 'Prendre soin de soi et gérer le stress dans la vie d''entrepreneure.', '12 h – 18 h', null, null, '/img/activites/mentorat-2.webp'
where not exists (select 1 from public.evenements where slug = 'atelier-bien-etre-2027');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'formation-developper-son-activite-2027', 'Formation : développer son activité', '2027-06-12', '2027-06-12', 'Salle Jacqueline Zatloukal et en visio', 'Renforcer ses compétences pour développer son activité. Créneaux de formation sur réservation.', '12 h – 18 h', null, null, '/img/activites/projets-2.webp'
where not exists (select 1 from public.evenements where slug = 'formation-developper-son-activite-2027');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'brunch-femmes-entrepreneures-2027', 'Le brunch des femmes entrepreneures', '2027-06-26', '2027-06-26', 'Lieu à venir', 'Rencontres, partage et connexions. Ouvert à toutes les femmes entrepreneures.', 'Horaires à venir', null, null, '/img/galerie/soiree-presidente.webp'
where not exists (select 1 from public.evenements where slug = 'brunch-femmes-entrepreneures-2027');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'sortie-femmes-entrepreneures-2027', 'La sortie des femmes entrepreneures', '2027-07-16', '2027-07-18', 'Lieu à préciser', 'Trois jours d''escapade entre femmes entrepreneures.', 'Horaires à préciser', null, null, '/img/activites/international-2.webp'
where not exists (select 1 from public.evenements where slug = 'sortie-femmes-entrepreneures-2027');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'formation-import-groupage-2027', 'Formation import et lancement du groupage', '2027-09-25', '2027-09-25', 'Lieu à définir', 'S''initier à l''import et lancer le groupage, avec dédicace de livres et créneaux de formation.', '14 h – 18 h', null, null, '/img/departements/dept-06.webp'
where not exists (select 1 from public.evenements where slug = 'formation-import-groupage-2027');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'formation-vendre-communiquer-2027', 'Formation : vendre et communiquer pour mieux gagner', '2027-11-20', '2027-11-20', 'En ligne', 'Renforcer ses compétences en vente et en communication. Créneaux de formation sur réservation.', '10 h – 17 h', null, null, '/img/activites/visibilite-2.webp'
where not exists (select 1 from public.evenements where slug = 'formation-vendre-communiquer-2027');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'marche-de-noel-2027', 'Marché de Noël du Haut Conseil', '2027-12-03', '2027-12-05', 'Espace Guiffi, Paris 11e', 'Les exposantes du réseau : mode, beauté, artisanat, gastronomie, décoration et idées cadeaux.', 'Horaires à définir', 'Espace Guiffi, 18 rue Sedaine, 75011 Paris', null, '/img/evenements/marche-de-noel-2026.webp'
where not exists (select 1 from public.evenements where slug = 'marche-de-noel-2027');
insert into public.evenements (slug, titre, debut, fin, lieu, description, horaires, adresse, tarif, image_url)
select 'bilan-annee-2027', 'Remise des commandes du groupage et bilan de l''année', '2027-12-11', '2027-12-11', 'Lieu à définir', 'Remise des commandes aux membres et bilan de l''année 2027.', 'Horaires à définir', null, null, '/img/departements/dept-01.webp'
where not exists (select 1 from public.evenements where slug = 'bilan-annee-2027');
update public.actualites set titre = 'Présentation des vœux le 2 janvier',
  resume = 'Les orientations et projets 2027 présentés aux membres, salle Jacqueline Zatloukal.',
  contenu = 'Le bureau présentera ses vœux, les orientations et les projets 2027 aux membres le samedi 2 janvier 2027, de 12 h à 17 h, salle Jacqueline Zatloukal. Une rencontre pour se mobiliser ensemble autour du programme annuel.'
where slug = 'presentation-des-voeux-2027';
insert into public.actualites (slug, titre, date_pub, resume, contenu, image_url, publie)
select 'programme-annuel-2027', 'Découvrez le programme 2027', '2026-12-09',
  'Formations, rencontres, gala et marché de Noël : toute l''année du Haut Conseil.',
  'Le programme 2027 du HCFCED est en ligne. Au rendez-vous : la présentation des vœux le 2 janvier, la galette le 30 janvier, la cérémonie de remise de prix et le gala des femmes entrepreneures le 20 mars, des formations (art floral, développement d''activité, import, vente et communication), un atelier bien-être, le brunch des femmes entrepreneures, une sortie de trois jours en juillet, le Village rose en octobre et le marché de Noël du 3 au 5 décembre. Retrouvez chaque date dans l''agenda et téléchargez le programme complet en PDF.',
  '/img/departements/dept-04.webp', true
where not exists (select 1 from public.actualites where slug = 'programme-annuel-2027');
update public.parametres_site set donnees = jsonb_set(donnees, '{telephone}', '"07 64 41 40 33"')
where id = 1 and coalesce(donnees->>'telephone', '') = '';

-- 21. Journée Octobre rose 2026
insert into public.evenements (slug, titre, debut, fin, description, horaires, image_url)
select 'journee-octobre-rose-2026', 'Journée Octobre rose', '2026-10-24', '2026-10-24',
  'Ensemble contre le cancer du sein : prévenir, sensibiliser, soutenir.', '13 h – 18 h', '/videos/octobre-rose-2026.webp'
where not exists (select 1 from public.evenements where slug = 'journee-octobre-rose-2026');

-- 22. Départements (liste validée le 09/12/2026) et Fête des vœux 2027
update public.departements set publie = false where slug = '02-partenariats-sponsors';
-- libère les numéros avant renumérotation
update public.departements set numero = (80 + row_number)::text from (select id as rid, row_number() over (order by numero) from public.departements) r where id = r.rid;
insert into public.departements (numero, slug, titre, description, couleur, image_url)
select '01', 'tresorerie', 'Trésorerie', 'Gestion des finances, des cotisations et du budget de l''association.', 'var(--green)', '/img/activites/projets-2.webp'
where not exists (select 1 from public.departements where slug = 'tresorerie');
insert into public.departements (numero, slug, titre, description, couleur, image_url)
select '02', 'evenementiel', 'Événementiel', 'Organisation des rencontres, galas, salons et marchés du Haut Conseil.', 'var(--magenta)', '/img/departements/dept-04.webp'
where not exists (select 1 from public.departements where slug = 'evenementiel');
update public.departements set numero = '03', slug = 'actions-sociales-leadership-feminin', titre = 'Commission actions sociales & leadership féminin', description = 'Initiatives solidaires et programmes dédiés à l''autonomie des femmes.', couleur = 'var(--yellow)', image_url = '/img/departements/dept-05.webp', publie = true where slug in ('05-actions-sociales-leadership-feminin', 'actions-sociales-leadership-feminin');
update public.departements set numero = '04', slug = 'entrepreneuriat-developpement-economique', titre = 'Entrepreneuriat & développement économique', description = 'Accompagnement, mentorat et création d''opportunités économiques.', couleur = 'var(--blue-light)', image_url = '/img/departements/dept-01.webp', publie = true where slug in ('01-entrepreneuriat-developpement-economique', 'entrepreneuriat-developpement-economique');
update public.departements set numero = '05', slug = 'formation-renforcement-capacites', titre = 'Formation & renforcement des capacités', description = 'Ateliers pratiques, partage d''expertise et montée en compétences.', couleur = 'var(--green)', image_url = '/img/departements/dept-03.webp', publie = true where slug in ('03-formation-renforcement-capacites', 'formation-renforcement-capacites');
insert into public.departements (numero, slug, titre, description, couleur, image_url)
select '06', 'communication-relations-publiques', 'Communication & relations publiques', 'Image du Haut Conseil, réseaux sociaux, presse et relations publiques.', 'var(--magenta)', '/img/activites/visibilite-2.webp'
where not exists (select 1 from public.departements where slug = 'communication-relations-publiques');
update public.departements set numero = '07', slug = 'culture-evenementiel-diaspora', titre = 'Culturel, événementiel & diaspora', description = 'Rencontres culturelles et valorisation des richesses de la diaspora.', couleur = 'var(--yellow)', image_url = '/img/evenements/marche-de-noel-2026.webp', publie = true where slug in ('04-culture-evenementiel', 'culture-evenementiel-diaspora');
update public.departements set numero = '08', slug = 'commerce-international-achats-groupes', titre = 'Commerce international & achats groupés', description = 'Import, groupage, achats groupés et ouverture vers de nouveaux marchés.', couleur = 'var(--blue-light)', image_url = '/img/departements/dept-06.webp', publie = true where slug in ('06-commerce-international', 'commerce-international-achats-groupes');
insert into public.departements (numero, slug, titre, description, couleur, image_url)
select '09', 'jeunesse-entrepreneuriat-feminin', 'Commission jeunesse & entrepreneuriat féminin', 'Accompagner les jeunes femmes vers l''entrepreneuriat.', 'var(--green)', '/img/activites/formation-2.webp'
where not exists (select 1 from public.departements where slug = 'jeunesse-entrepreneuriat-feminin');
insert into public.departements (numero, slug, titre, description, couleur, image_url)
select '10', 'numerique-innovation', 'Numérique & innovation', 'Outils digitaux, présence en ligne et innovation au service des membres.', 'var(--magenta)', '/img/departements/dept-02.webp'
where not exists (select 1 from public.departements where slug = 'numerique-innovation');
insert into public.departements (numero, slug, titre, description, couleur, image_url)
select '11', 'voyages-mobilite-internationale', 'Voyages & mobilité internationale', 'Missions, voyages d''affaires et sorties entre femmes entrepreneures.', 'var(--yellow)', '/img/activites/international-2.webp'
where not exists (select 1 from public.departements where slug = 'voyages-mobilite-internationale');
update public.departements set numero = '01' where slug = 'tresorerie';
update public.departements set numero = '02' where slug = 'evenementiel';
update public.departements set numero = '06' where slug = 'communication-relations-publiques';
update public.departements set numero = '09' where slug = 'jeunesse-entrepreneuriat-feminin';
update public.departements set numero = '10' where slug = 'numerique-innovation';
update public.departements set numero = '11' where slug = 'voyages-mobilite-internationale';
update public.departements set numero = '99' where slug = '02-partenariats-sponsors';
update public.evenements set titre = 'Fête des vœux 2027', lieu = 'Noisy-le-Grand', horaires = '9 h – 17 h',
  tarif = 'Dress code : tenue de soirée',
  description = 'Une journée de partage, de solidarité et de convivialité, avec la présentation des projets 2027.'
where slug = 'presentation-des-voeux-2027';
update public.actualites set titre = 'Fête des vœux le 2 janvier',
  resume = 'Une journée de partage, de solidarité et de convivialité à Noisy-le-Grand.',
  contenu = 'La présidente, Mme Ange Boua, et le Haut Conseil vous convient à la Fête des vœux 2027, le samedi 2 janvier 2027, de 9 h à 17 h, à Noisy-le-Grand. Dress code : tenue de soirée. Une journée de partage, de solidarité et de convivialité, avec la présentation des projets de l''année.'
where slug = 'presentation-des-voeux-2027';
update public.parametres_site
set donnees = jsonb_set(donnees, '{chiffres}',
  (select jsonb_agg(case when e->>'libelle' = 'Départements' then jsonb_build_object('valeur', '11', 'libelle', 'Départements') else e end)
   from jsonb_array_elements(donnees->'chiffres') e))
where id = 1 and donnees->'chiffres' @> '[{"libelle": "Départements"}]';

-- 23. « Événementiel » fusionné dans « Culturel, événementiel & diaspora » (10 départements)
insert into public.departement_membres (departement_id, membre_slug, role, ordre)
select c.id, m.membre_slug, 'membre', m.ordre
from public.departement_membres m
join public.departements e on e.id = m.departement_id and e.slug = 'evenementiel'
join public.departements c on c.slug = 'culture-evenementiel-diaspora'
where not exists (select 1 from public.departement_membres x where x.departement_id = c.id and x.membre_slug = m.membre_slug);
delete from public.departements where slug = 'evenementiel';
update public.departements set numero = (80 + row_number)::text
from (select id as rid, row_number() over (order by numero) from public.departements) r where id = r.rid;
update public.departements d set numero = v.n
from (values ('tresorerie','01'), ('actions-sociales-leadership-feminin','02'), ('entrepreneuriat-developpement-economique','03'),
             ('formation-renforcement-capacites','04'), ('communication-relations-publiques','05'), ('culture-evenementiel-diaspora','06'),
             ('commerce-international-achats-groupes','07'), ('jeunesse-entrepreneuriat-feminin','08'), ('numerique-innovation','09'),
             ('voyages-mobilite-internationale','10'), ('02-partenariats-sponsors','99')) as v(slug, n)
where d.slug = v.slug;
update public.departements set image_url = '/img/departements/dept-04.webp',
  description = 'Organisation des rencontres, galas, salons et marchés, et valorisation des richesses de la diaspora.'
where slug = 'culture-evenementiel-diaspora';
update public.parametres_site
set donnees = jsonb_set(donnees, '{chiffres}',
  (select jsonb_agg(case when e->>'libelle' = 'Départements' then jsonb_build_object('valeur', '10', 'libelle', 'Départements') else e end)
   from jsonb_array_elements(donnees->'chiffres') e))
where id = 1 and donnees->'chiffres' @> '[{"libelle": "Départements"}]';

-- 24. Diaporama de l'accueil : vidéos MP4 acceptées dans la médiathèque (20 Mo max)
update storage.buckets
set allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png', 'application/pdf', 'video/mp4'],
    file_size_limit = 20971520
where id = 'medias';

-- 25. Questionnaire d'adhésion (reprend le formulaire Google) : réponses complémentaires, attentes en texte libre, nouveaux tarifs
alter table public.demandes_adhesion add column if not exists reponses jsonb
  check (reponses is null or (jsonb_typeof(reponses) = 'object' and pg_column_size(reponses) <= 16000));
alter table public.demandes_adhesion drop constraint if exists demandes_adhesion_attentes_check;
alter table public.demandes_adhesion add constraint demandes_adhesion_attentes_check check (char_length(attentes) <= 2000);
update public.faq set reponse = 'L''adhésion coûte 100 € une seule fois (écharpe, couvre-chef et carte de membre). La contribution est de 20 € par mois, soit 240 € par an, payable en 1, 2, 3 ou 4 fois.'
where question = 'Combien coûte l''adhésion ?';
update public.parametres_site set donnees = jsonb_set(donnees, '{adhesion_tarif}',
  '"Adhésion : 100 € · Contribution : 20 € par mois, soit 240 € par an (du 1er janvier au 31 décembre 2027)."')
where id = 1 and coalesce(donnees->>'adhesion_tarif', '') in ('', 'Cotisation : 10 € par mois pour les événements.');

-- 26. Paiement par virement : la candidate joint la capture de son virement, l'équipe la vérifie
alter table public.demandes_adhesion add column if not exists justificatif text
  check (justificatif is null or justificatif ~ '^demandes/[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-f0-9-]{8,36}\.(jpg|jpeg|png|webp|pdf)$');
alter table public.demandes_adhesion add column if not exists paiement text not null default 'a_verifier'
  check (paiement in ('a_verifier', 'valide', 'refuse'));
-- Coffre PRIVÉ pour les justificatifs (jamais lisible publiquement)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('justificatifs', 'justificatifs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
-- Les visiteuses peuvent seulement DÉPOSER un fichier dans « demandes/ » (ni lire, ni modifier, ni supprimer)
drop policy if exists justificatifs_depot on storage.objects;
create policy justificatifs_depot on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'justificatifs' and name ~ '^demandes/[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-f0-9-]{8,36}\.(jpg|jpeg|png|webp|pdf)$');
-- Seule l'équipe qui traite les adhésions peut les consulter
drop policy if exists justificatifs_lecture on storage.objects;
create policy justificatifs_lecture on storage.objects for select to authenticated
  using (bucket_id = 'justificatifs' and public.a_le_role(array['super_admin', 'bureau', 'secretariat']));
-- Une candidate ne peut pas se déclarer elle-même « paiement validé »
drop policy if exists envoi_public on public.demandes_adhesion;
create policy envoi_public on public.demandes_adhesion for insert to anon, authenticated
  with check (statut = 'nouvelle' and note_interne is null and traitee_par is null and paiement = 'a_verifier');

-- 27. Nouvelle membre : Carole Tchany (TropiNutri), responsable du département Numérique & innovation
insert into public.annuaire_membres
  (slug, nom, photo_url, titre, entreprise, secteur, categorie, ville, pays, origine, statut, resume, bio, activites, services,
   site_url, reseaux, galerie, consentement, publie, ordre)
values ('carole-tchany', 'Carole Tchany', '/img/membres/carole-tchany.webp', 'Fondatrice de TropiNutri · Responsable Information et Transformation Numérique', 'TropiNutri', 'Nutrition & innovation numérique', 'Restauration & alimentation',
  null, null, null, 'Ingénieure informatique', 'Plateforme de nutrition africaine et antillaise : plus de 1 000 recettes équilibrées, conseils et accompagnement, au service du bien-être.', 'Carole Tchany, ingénieure informatique de formation et entrepreneure engagée, place l''innovation numérique, la nutrition et la valorisation du patrimoine culinaire africain et antillais au cœur de ses projets.

À travers ses engagements associatifs et entrepreneuriaux, elle œuvre pour faire du numérique un levier de transformation, promouvoir une alimentation plus équilibrée et préserver les richesses culinaires et culturelles. Deux engagements complémentaires, une même vision : innover, transmettre et contribuer au bien-être des populations.

Ses ambitions : faire de TropiNutri un acteur de référence de la nutrition africaine et antillaise à l''échelle internationale, développer des partenariats avec les écoles, associations, institutions et professionnels de santé, organiser des ateliers de sensibilisation auprès des familles et des jeunes générations, et rapprocher nutrition, culture et bien-être par des solutions innovantes.

Sa conviction : nous ne devrions jamais avoir à choisir entre notre culture et notre santé. Préserver nos traditions culinaires et adopter une alimentation équilibrée sont deux ambitions parfaitement compatibles.',
  '[{"nom": "TropiNutri", "statut": "Nutrition africaine et antillaise & innovation digitale", "description": "Une plateforme dédiée à la nutrition africaine et antillaise, pour mieux manger sans renoncer aux saveurs, aux traditions et à l''identité de sa cuisine : plus de 1 000 recettes revisitées pour une alimentation plus équilibrée, des conseils pratiques de cuisson et des visuels pour composer des assiettes adaptées à ses objectifs. Vision : faire rayonner TropiNutri à l''international et rendre l''alimentation équilibrée accessible à tous, dans le respect des cultures culinaires.", "services": ["Recettes africaines et antillaises équilibrées", "Conseils nutritionnels et alimentaires", "Accompagnement vers de meilleures habitudes alimentaires", "Objectifs de perte de poids et de prise de masse musculaire", "Sensibilisation à l''équilibre alimentaire", "Ateliers pédagogiques et actions de prévention", "Solutions numériques dédiées à la nutrition", "Partenariats autour de plats équilibrés"], "zone": "France et international, en ligne", "contact": "www.tropinutri.fr"}, {"nom": "HCFCE Diaspora", "statut": "Engagement associatif & transformation numérique", "description": "Responsable du département Information et Transformation Numérique : elle contribue à la réflexion et au développement des initiatives numériques de l''association, pour favoriser l''innovation, la modernisation et le rayonnement de ses actions.", "services": ["Information et communication numérique", "Transformation digitale", "Innovation et développement de projets", "Accompagnement des initiatives associatives", "Valorisation des outils numériques", "Rayonnement des actions du HCFCE"], "zone": "", "contact": ""}]'::jsonb, array['Recettes africaines et antillaises équilibrées', 'Conseils nutritionnels et alimentaires', 'Accompagnement vers de meilleures habitudes alimentaires', 'Objectifs de perte de poids et de prise de masse musculaire', 'Transformation digitale', 'Innovation numérique']::text[], 'https://www.tropinutri.fr', '[]'::jsonb,
  array['/img/membres/carole-tchany/1.webp']::text[], true, true, 17)
on conflict (slug) do nothing;
insert into public.departement_membres (departement_id, membre_slug, role, ordre)
select id, 'carole-tchany', 'responsable', 0 from public.departements d
where slug = 'numerique-innovation'
  and not exists (select 1 from public.departement_membres m where m.departement_id = d.id and m.role = 'responsable')
on conflict (departement_id, membre_slug) do nothing;
update public.annuaire_membres set ville = 'Vitry-sur-Seine', pays = 'Île-de-France' where slug = 'carole-tchany' and ville is null;
update public.annuaire_membres set email_pro = 'equipe@tropinutri.fr' where slug = 'carole-tchany' and email_pro is null;
update public.annuaire_membres set reseaux = '[{"nom": "TikTok", "libelle": "@tropinutri", "url": "https://www.tiktok.com/@tropinutri"}, {"nom": "Instagram", "libelle": "@tropinutri", "url": "https://www.instagram.com/tropinutri/"}, {"nom": "Facebook", "libelle": "tropinutri", "url": "https://www.facebook.com/tropinutri"}]'::jsonb where slug = 'carole-tchany' and reseaux = '[]'::jsonb;
update public.annuaire_membres set whatsapp = '07 45 00 09 78' where slug = 'carole-tchany' and whatsapp is null;
update public.annuaire_membres set statut = 'Micro-entreprise · Depuis juillet 2026' where slug = 'carole-tchany' and statut = 'Ingénieure informatique';
update public.annuaire_membres set origine = 'Franco-camerounaise' where slug = 'carole-tchany' and origine is null;
-- 28. Plus de textes d'attente sur le site (« Lieu à venir », « Horaires à définir »…)
update public.evenements set lieu = null where lieu in ('Lieu à venir', 'Lieu à préciser', 'Lieu à définir');
update public.evenements set horaires = null where horaires in ('Horaires à venir', 'Horaires à préciser', 'Horaires à définir');
