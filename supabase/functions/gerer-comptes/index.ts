// Fonction Supabase « gerer-comptes » : créer (inviter) un compte d'administration
// et réinitialiser la double authentification, depuis l'espace d'administration.
//
// Sécurité :
// - la clé « service_role » reste chez Supabase (variable fournie automatiquement à la fonction) :
//   elle n'apparaît ni dans le site, ni dans le dépôt ;
// - seule une super administratrice connectée AVEC sa double authentification (aal2) peut l'utiliser ;
// - l'attribution du rôle passe par la fonction SQL admin_attribuer_role (mêmes contrôles + journal).
import { createClient } from "jsr:@supabase/supabase-js@2";

const ROLES = ["super_admin", "bureau", "secretariat", "communication"];
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const rep = (corps: unknown, status = 200) =>
  new Response(JSON.stringify(corps), { status, headers: { ...cors, "Content-Type": "application/json" } });

function niveau(jwt: string): string {
  try {
    const charge = JSON.parse(atob(jwt.split(".")[1]!.replace(/-/g, "+").replace(/_/g, "/")));
    return charge.aal ?? "aal1";
  } catch {
    return "aal1";
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return rep({ erreur: "Méthode non autorisée" }, 405);

  const jeton = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jeton) return rep({ erreur: "Non connectée" }, 401);
  if (niveau(jeton) !== "aal2") return rep({ erreur: "Double authentification requise" }, 403);

  const url = Deno.env.get("SUPABASE_URL")!;
  // Client « au nom de » la personne connectée : soumis aux règles de la base
  const moi = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: `Bearer ${jeton}` } } });
  const { data: u, error: eu } = await moi.auth.getUser(jeton);
  if (eu || !u.user) return rep({ erreur: "Session invalide" }, 401);
  const { data: r } = await moi.rpc("mon_role");
  if ((r as { role: string }[] | null)?.[0]?.role !== "super_admin") return rep({ erreur: "Réservé à la super administratrice" }, 403);

  // Client administrateur : uniquement ici, côté serveur
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  let corps: { action?: string; email?: string; nom?: string; role?: string; user_id?: string; redirection?: string };
  try {
    corps = await req.json();
  } catch {
    return rep({ erreur: "Requête invalide" }, 400);
  }

  if (corps.action === "inviter") {
    const email = String(corps.email ?? "").trim().toLowerCase();
    const nom = String(corps.nom ?? "").trim();
    const role = String(corps.role ?? "");
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) return rep({ erreur: "Adresse e-mail invalide" }, 400);
    if (nom.length < 2 || nom.length > 120) return rep({ erreur: "Nom invalide" }, 400);
    if (!ROLES.includes(role)) return rep({ erreur: "Rôle inconnu" }, 400);
    const redirectTo = /^https:\/\//.test(corps.redirection ?? "") ? corps.redirection : undefined;

    // Invitation par e-mail (la personne choisit elle-même son mot de passe) ; si le compte existe déjà, on garde le compte
    const { error: ei } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo, data: { nom } });
    const existe = ei && /already|registered|exists/i.test(ei.message);
    if (ei && !existe) return rep({ erreur: `Invitation impossible : ${ei.message}` }, 400);

    const { error: er } = await moi.rpc("admin_attribuer_role", { p_email: email, p_nom: nom, p_role: role });
    if (er) return rep({ erreur: er.message }, 400);
    return rep({ ok: true, message: existe ? "Ce compte existait déjà : son rôle a été mis à jour." : "Invitation envoyée par e-mail." });
  }

  if (corps.action === "reinitialiser_2fa") {
    const cible = String(corps.user_id ?? "");
    if (cible === u.user.id) return rep({ erreur: "Vous ne pouvez pas réinitialiser votre propre double authentification." }, 400);
    const { data: f, error: ef } = await admin.auth.admin.mfa.listFactors({ userId: cible });
    if (ef) return rep({ erreur: ef.message }, 400);
    for (const x of f?.factors ?? []) await admin.auth.admin.mfa.deleteFactor({ userId: cible, id: x.id });
    return rep({ ok: true, message: "Double authentification réinitialisée : la personne en configurera une nouvelle à sa prochaine connexion." });
  }

  return rep({ erreur: "Action inconnue" }, 400);
});
