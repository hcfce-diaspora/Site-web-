-- =====================================================================
-- Actualités : articles courts publiés par la communication ou le bureau.
-- Lecture publique des articles publiés ; rédaction réservée aux rôles éditeurs.
-- =====================================================================

create table if not exists public.actualites (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{2,100}$'),
  titre       text not null check (char_length(titre) between 2 and 160),
  date_pub    date not null default current_date,
  resume      text not null check (char_length(resume) between 2 and 300),
  contenu     text not null check (char_length(contenu) <= 6000),
  image_url   text check (image_url is null or image_url ~ '^(https://|/)'),
  publie      boolean not null default false,
  updated_at  timestamptz not null default now()
);

alter table public.actualites enable row level security;

drop trigger if exists trg_maj on public.actualites;
create trigger trg_maj before update on public.actualites
  for each row execute function public.maj_updated_at();

drop policy if exists lecture_publique on public.actualites;
create policy lecture_publique on public.actualites for select to anon, authenticated
  using (publie or public.a_le_role(array['super_admin','bureau','communication']));

drop policy if exists edition on public.actualites;
create policy edition on public.actualites for all to authenticated
  using (public.a_le_role(array['super_admin','bureau','communication']))
  with check (public.a_le_role(array['super_admin','bureau','communication']));
