-- =====================================================================
-- Donner le rôle d'administration à un compte Supabase
-- Prérequis : le compte existe (Authentication → Users → Add user → Create new user,
--             « Auto Confirm User » coché).
-- Remplacer l'adresse e-mail et le nom, puis exécuter dans SQL Editor.
-- Rôles possibles : super_admin, bureau, secretariat, communication
-- =====================================================================
insert into public.administrateurs (user_id, nom, role)
select id, 'Carole', 'super_admin'
from auth.users
where email = 'ADRESSE_EMAIL_DU_COMPTE'
on conflict (user_id) do update set role = excluded.role, nom = excluded.nom;

-- Vérification : doit afficher une ligne avec l'e-mail et le rôle
select u.email, a.nom, a.role
from public.administrateurs a
join auth.users u on u.id = a.user_id;

-- Retirer un rôle (à utiliser le jour où une personne quitte l'équipe) :
-- delete from public.administrateurs where user_id = (select id from auth.users where email = 'ADRESSE_EMAIL');
