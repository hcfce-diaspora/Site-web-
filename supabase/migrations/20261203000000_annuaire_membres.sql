-- =====================================================================
-- Annuaire des membres : fiche professionnelle de chaque entrepreneure
-- (entreprise, logo, activité, coordonnées professionnelles).
-- Lecture publique des seules fiches publiées (accord de la membre) ;
-- création et modification réservées aux rôles éditeurs.
-- Lien avec le bureau : même « slug » que dans membres_bureau (une personne = une fiche) ;
-- la fonction au bureau est lue dans membres_bureau, pas ici.
-- =====================================================================

create table if not exists public.annuaire_membres (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  nom           text not null check (char_length(nom) between 2 and 120),
  photo_url     text check (photo_url is null or photo_url ~ '^https://'),
  entreprise    text check (char_length(entreprise) <= 160),
  logo_url      text check (logo_url is null or logo_url ~ '^https://'),
  secteur       text check (char_length(secteur) <= 80),
  ville         text check (char_length(ville) <= 80),
  pays          text check (char_length(pays) <= 80),
  activite      text check (char_length(activite) <= 2000),
  services      text[] not null default '{}' check (cardinality(services) <= 12),
  site_url      text check (site_url is null or site_url ~ '^https://'),
  email_pro     text check (email_pro is null or email_pro ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'),
  telephone_pro text check (telephone_pro is null or telephone_pro ~ '^[0-9 +().-]{6,25}$'),
  reseaux       jsonb not null default '[]' check (jsonb_typeof(reseaux) = 'array'),
  consentement  boolean not null default false, -- accord écrit de la membre pour la publication
  ordre         int not null default 100,
  publie        boolean not null default false,
  updated_at    timestamptz not null default now(),
  -- une fiche ne peut être publiée sans l'accord de la membre
  constraint publication_avec_accord check (not publie or consentement)
);

alter table public.annuaire_membres enable row level security;

drop trigger if exists trg_maj on public.annuaire_membres;
create trigger trg_maj before update on public.annuaire_membres
  for each row execute function public.maj_updated_at();

drop policy if exists lecture_publique on public.annuaire_membres;
create policy lecture_publique on public.annuaire_membres for select to anon, authenticated
  using (publie or public.a_le_role(array['super_admin','bureau','communication','secretariat']));

drop policy if exists edition on public.annuaire_membres;
create policy edition on public.annuaire_membres for all to authenticated
  using (public.a_le_role(array['super_admin','bureau','communication','secretariat']))
  with check (public.a_le_role(array['super_admin','bureau','communication','secretariat']));
