-- Tests des règles d'accès (RLS). Chaque test affiche OK ou ÉCHEC.
\set ON_ERROR_STOP off
insert into auth.users (id, email) values
 ('00000000-0000-0000-0000-000000000001','carole@hcfced.org'),
 ('00000000-0000-0000-0000-000000000002','secretariat@hcfced.org'),
 ('00000000-0000-0000-0000-000000000003','inconnue@exemple.fr') on conflict do nothing;
insert into public.administrateurs values ('00000000-0000-0000-0000-000000000001','Carole','super_admin'),('00000000-0000-0000-0000-000000000002','Secrétariat','secretariat') on conflict do nothing;

-- Par défaut, session validée par la double authentification (aal2) ; pg_temp.essai_sans_2fa teste le niveau aal1.
create or replace function pg_temp.essai(nom text, role_ text, sub text, requete text, doit_reussir boolean, aal text default 'aal2') returns text language plpgsql as $$
declare ok boolean; n int;
begin
  execute format('set local role %I', role_);
  perform set_config('request.jwt.claim.sub', coalesce(sub,''), true);
  perform set_config('request.jwt.claims', json_build_object('sub', sub, 'aal', aal)::text, true);
  begin
    execute requete; get diagnostics n = row_count; ok := true;
    if requete ilike 'select%' or requete ilike 'update%' or requete ilike 'delete%' then ok := n > 0; end if;
  exception when others then ok := false; end;
  reset role;
  return case when ok = doit_reussir then 'OK     ' else 'ÉCHEC  ' end || nom;
end $$;

begin;
select pg_temp.essai('Public : lit les membres du bureau', 'anon', null, 'select * from public.membres_bureau', true);
select pg_temp.essai('Public : lit les événements', 'anon', null, 'select * from public.evenements', true);
select pg_temp.essai('Public : envoie une demande d''adhésion', 'anon', null, $q$insert into public.demandes_adhesion (prenom,nom,email,entreprise,secteur,ville,attentes,consentement) values ('Awa','Diallo','awa@exemple.fr','Awa Créations','Mode','Paris, France','Réseau',true)$q$, true);
select pg_temp.essai('Public : NE PEUT PAS lire les demandes d''adhésion', 'anon', null, 'select * from public.demandes_adhesion', false);
select pg_temp.essai('Public : NE PEUT PAS envoyer une demande déjà « acceptée »', 'anon', null, $q$insert into public.demandes_adhesion (prenom,nom,email,entreprise,secteur,ville,attentes,consentement,statut) values ('X','Y','x@y.fr','E','S','V','Réseau',true,'acceptee')$q$, false);
select pg_temp.essai('Public : NE PEUT PAS envoyer sans consentement', 'anon', null, $q$insert into public.demandes_adhesion (prenom,nom,email,entreprise,secteur,ville,attentes,consentement) values ('X','Y','x@y.fr','E','S','V','Réseau',false)$q$, false);
select pg_temp.essai('Public : NE PEUT PAS envoyer un e-mail invalide', 'anon', null, $q$insert into public.demandes_adhesion (prenom,nom,email,entreprise,secteur,ville,attentes,consentement) values ('X','Y','pas-un-email','E','S','V','Réseau',true)$q$, false);
select pg_temp.essai('Public : NE PEUT PAS modifier un membre du bureau', 'anon', null, $q$update public.membres_bureau set nom='Pirate'$q$, false);
select pg_temp.essai('Public : NE PEUT PAS lire la liste des administrateurs', 'anon', null, 'select * from public.administrateurs', false);
select pg_temp.essai('Public : envoie un message de contact', 'anon', null, $q$insert into public.messages_contact (nom,email,objet,message,consentement) values ('Fatou','fatou@exemple.fr','Partenariat','Bonjour',true)$q$, true);
select pg_temp.essai('Public : NE PEUT PAS lire les messages', 'anon', null, 'select * from public.messages_contact', false);
select pg_temp.essai('Compte connecté non autorisé : NE PEUT PAS lire les demandes', 'authenticated', '00000000-0000-0000-0000-000000000003', 'select * from public.demandes_adhesion', false);
select pg_temp.essai('Compte non autorisé : NE PEUT PAS se déclarer administratrice', 'authenticated', '00000000-0000-0000-0000-000000000003', $q$insert into public.administrateurs values ('00000000-0000-0000-0000-000000000003','Pirate','super_admin')$q$, false);
select pg_temp.essai('Secrétariat : lit les demandes d''adhésion', 'authenticated', '00000000-0000-0000-0000-000000000002', 'select * from public.demandes_adhesion', true);
select pg_temp.essai('Secrétariat : traite une demande', 'authenticated', '00000000-0000-0000-0000-000000000002', $q$update public.demandes_adhesion set statut='en_cours'$q$, true);
select pg_temp.essai('Secrétariat : NE PEUT PAS modifier le bureau', 'authenticated', '00000000-0000-0000-0000-000000000002', $q$update public.membres_bureau set fonction='x'$q$, false);
select pg_temp.essai('Secrétariat : NE PEUT PAS supprimer une demande', 'authenticated', '00000000-0000-0000-0000-000000000002', 'delete from public.demandes_adhesion', false);
select pg_temp.essai('Super admin : modifie un événement', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$update public.evenements set lieu='Paris' where titre like 'Journée%'$q$, true);
select pg_temp.essai('Super admin : supprime une demande', 'authenticated', '00000000-0000-0000-0000-000000000001', 'delete from public.demandes_adhesion', true);
select pg_temp.essai('Public : NE PEUT PAS déposer de photo', 'anon', null, $q$insert into storage.objects (bucket_id,name) values ('medias','x.webp')$q$, false);
select pg_temp.essai('Super admin : dépose une photo', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$insert into storage.objects (bucket_id,name) values ('medias','x.webp')$q$, true);
select pg_temp.essai('Annuaire : la Super admin crée une fiche non publiée', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$insert into public.annuaire_membres (slug,nom,entreprise) values ('awa-diallo','Awa Diallo','Awa Créations')$q$, true);
select pg_temp.essai('Annuaire : le public NE VOIT PAS une fiche non publiée', 'anon', null, $q$select * from public.annuaire_membres where slug = 'awa-diallo'$q$, false);
select pg_temp.essai('Annuaire : NE PEUT PAS publier sans l''accord de la membre', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$update public.annuaire_membres set publie=true where slug='awa-diallo'$q$, false);
select pg_temp.essai('Annuaire : le secrétariat publie avec l''accord', 'authenticated', '00000000-0000-0000-0000-000000000002', $q$update public.annuaire_membres set consentement=true, publie=true where slug='awa-diallo'$q$, true);
select pg_temp.essai('Annuaire : le public lit les fiches publiées', 'anon', null, 'select * from public.annuaire_membres', true);
select pg_temp.essai('Annuaire : le public NE PEUT PAS modifier une fiche', 'anon', null, $q$update public.annuaire_membres set entreprise='Pirate'$q$, false);
select pg_temp.essai('Annuaire : un compte non autorisé NE PEUT PAS créer de fiche', 'authenticated', '00000000-0000-0000-0000-000000000003', $q$insert into public.annuaire_membres (slug,nom) values ('pirate','Pirate')$q$, false);
select pg_temp.essai('Actualités : la communication rédige un brouillon', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$insert into public.actualites (slug,titre,resume,contenu) values ('test','Titre test','Résumé','Texte')$q$, true);
select pg_temp.essai('Actualités : le public NE VOIT PAS un brouillon', 'anon', null, $q$select * from public.actualites where slug = 'test'$q$, false);
select pg_temp.essai('Actualités : le public NE PEUT PAS écrire d''article', 'anon', null, $q$insert into public.actualites (slug,titre,resume,contenu,publie) values ('pirate','Pirate','x','x',true)$q$, false);
select pg_temp.essai('Actualités : un compte non autorisé NE PEUT PAS publier', 'authenticated', '00000000-0000-0000-0000-000000000003', $q$update public.actualites set publie=true$q$, false);
-- Espace d'administration
select pg_temp.essai('2FA : la Super admin SANS code 2FA NE PEUT PAS lire les demandes', 'authenticated', '00000000-0000-0000-0000-000000000001', 'select * from public.demandes_adhesion', false, 'aal1');
select pg_temp.essai('2FA : la Super admin SANS code 2FA NE PEUT PAS modifier le bureau', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$update public.membres_bureau set nom=nom$q$, false, 'aal1');
select pg_temp.essai('Rôle : chacune connaît son propre rôle', 'authenticated', '00000000-0000-0000-0000-000000000002', 'select * from public.mon_role()', true);
select pg_temp.essai('Réglages : le public lit les réglages du site', 'anon', null, 'select * from public.parametres_site', true);
select pg_temp.essai('Réglages : le public NE PEUT PAS les modifier', 'anon', null, $q$update public.parametres_site set donnees='{}'$q$, false);
select pg_temp.essai('Réglages : le secrétariat NE PEUT PAS les modifier', 'authenticated', '00000000-0000-0000-0000-000000000002', $q$update public.parametres_site set donnees = donnees || '{"bandeau":"x"}'$q$, false);
select pg_temp.essai('Réglages : la Super admin les modifie', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$update public.parametres_site set donnees = donnees || '{"bandeau":""}'$q$, true);
select pg_temp.essai('Activités : le public les lit', 'anon', null, 'select * from public.activites', true);
select pg_temp.essai('FAQ : le public NE PEUT PAS en ajouter', 'anon', null, $q$insert into public.faq (question,reponse) values ('Pirate ?','Oui')$q$, false);
select pg_temp.essai('Journal : la Super admin le consulte', 'authenticated', '00000000-0000-0000-0000-000000000001', 'select * from public.journal_activite', true);
select pg_temp.essai('Journal : le secrétariat NE PEUT PAS le consulter', 'authenticated', '00000000-0000-0000-0000-000000000002', 'select * from public.journal_activite', false);
select pg_temp.essai('Journal : personne NE PEUT y écrire directement', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$insert into public.journal_activite (table_nom, action) values ('x','y')$q$, false);
select pg_temp.essai('Comptes : le secrétariat NE PEUT PAS lister les comptes', 'authenticated', '00000000-0000-0000-0000-000000000002', 'select * from public.admin_comptes()', false);
select pg_temp.essai('Comptes : la Super admin liste les comptes', 'authenticated', '00000000-0000-0000-0000-000000000001', 'select * from public.admin_comptes()', true);
select pg_temp.essai('Comptes : le secrétariat NE PEUT PAS donner de rôle', 'authenticated', '00000000-0000-0000-0000-000000000002', $q$select public.admin_attribuer_role('inconnue@exemple.fr','Inconnue','super_admin')$q$, false);
select pg_temp.essai('Comptes : la Super admin donne un rôle à un compte invité', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$select public.admin_attribuer_role('inconnue@exemple.fr','Nouvelle','communication')$q$, true);
select pg_temp.essai('Comptes : NE PEUT PAS retirer la dernière super administratrice', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$select public.admin_retirer_acces('00000000-0000-0000-0000-000000000001')$q$, false);
select pg_temp.essai('Départements : la Super admin ajoute une membre à un département', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$insert into public.departement_membres (departement_id, membre_slug, role) select id, 'gylly-jacquet', 'membre' from public.departements where numero='01'$q$, true);
select pg_temp.essai('Départements : le public voit les équipes (fiches publiques)', 'anon', null, 'select * from public.departement_membres', true);
select pg_temp.essai('Départements : DEUX responsables dans un même département est impossible', 'authenticated', '00000000-0000-0000-0000-000000000001', $q$insert into public.departement_membres (departement_id, membre_slug, role) select id, 'gledis-kiala', 'responsable' from public.departements where slug='culture-evenementiel-diaspora'$q$, false);
select pg_temp.essai('Départements : le public NE PEUT PAS modifier une équipe', 'anon', null, $q$delete from public.departement_membres$q$, false);
select pg_temp.essai('Départements : le secrétariat NE PEUT PAS modifier une équipe', 'authenticated', '00000000-0000-0000-0000-000000000002', $q$delete from public.departement_membres$q$, false);
rollback;
