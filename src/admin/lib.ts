import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabase, supabaseActif } from "../lib/supabase";

export { supabaseActif };
export type Role = "super_admin" | "bureau" | "secretariat" | "communication";

export const ROLES: Record<Role, string> = {
  super_admin: "Super administratrice",
  bureau: "Bureau",
  secretariat: "Secrétariat",
  communication: "Communication",
};

/** Qui peut faire quoi (le contrôle réel est fait par la base : ceci n'adapte que l'affichage). */
export const DROITS = {
  contenus: ["super_admin", "bureau", "communication"] as Role[],
  adhesions: ["super_admin", "bureau", "secretariat"] as Role[],
  comptes: ["super_admin"] as Role[],
};

let sb: SupabaseClient | null = null;
export async function client(): Promise<SupabaseClient> {
  sb ??= await getSupabase();
  return sb;
}

/** Message d'erreur lisible pour une personne non technique. */
export function erreurLisible(e: unknown): string {
  const m = (e as { message?: string })?.message ?? String(e);
  if (/row-level security|permission denied|Accès refusé/i.test(m))
    return `Action refusée par la base de données. Vérifiez vos accès dans « Mon compte ». (Détail : ${m})`;
  if (/duplicate key/i.test(m)) return "Cet élément existe déjà (identifiant en double).";
  if (/violates check constraint/i.test(m)) return "Une valeur ne respecte pas le format attendu (longueur, adresse https://…).";
  if (/Invalid login credentials/i.test(m)) return "Adresse e-mail ou mot de passe incorrect.";
  if (/Invalid TOTP|invalid.*code/i.test(m)) return "Code incorrect ou expiré. Réessayez avec le nouveau code.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "Connexion impossible. Vérifiez votre accès à internet.";
  return m;
}

/** Réduit une image (max 1600 px) et la convertit en WebP avant envoi : pages plus légères. */
export async function versWebp(f: File, max = 1600): Promise<Blob> {
  if (f.type === "image/svg+xml") return f;
  const img = await createImageBitmap(f);
  const r = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * r);
  c.height = Math.round(img.height * r);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, ko) => c.toBlob((b) => (b ? ok(b) : ko(new Error("Conversion impossible"))), "image/webp", 0.85));
}

/** Envoie une image dans le stockage « medias » et renvoie son adresse publique. */
export async function envoyerImage(f: File, dossier: string): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) throw new Error("Format accepté : JPG, PNG ou WebP.");
  if (f.size > 15 * 1024 * 1024) throw new Error("Image trop lourde (15 Mo maximum).");
  const s = await client();
  const blob = await versWebp(f);
  const nom = `${dossier}/${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID().slice(0, 8)}.webp`;
  const { error } = await s.storage.from("medias").upload(nom, blob, { contentType: "image/webp", upsert: false });
  if (error) throw error;
  return s.storage.from("medias").getPublicUrl(nom).data.publicUrl;
}

/** Envoi d'une vidéo MP4 (diaporama de l'accueil) ; renvoie son adresse publique. */
export async function envoyerVideo(f: File, dossier: string): Promise<string> {
  if (f.type !== "video/mp4") throw new Error("Format accepté : MP4.");
  if (f.size > 20 * 1024 * 1024) throw new Error("Vidéo trop lourde (20 Mo maximum). Raccourcissez-la ou compressez-la.");
  const s = await client();
  const nom = `${dossier}/${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID().slice(0, 8)}.mp4`;
  const { error } = await s.storage.from("medias").upload(nom, f, { contentType: "video/mp4", upsert: false });
  if (error) throw error;
  return s.storage.from("medias").getPublicUrl(nom).data.publicUrl;
}

/** Envoi d'un PDF (règlement intérieur…) dans la médiathèque ; renvoie son adresse publique. */
export async function envoyerPdf(f: File, dossier: string): Promise<string> {
  if (f.type !== "application/pdf") throw new Error("Format accepté : PDF.");
  if (f.size > 10 * 1024 * 1024) throw new Error("PDF trop lourd (10 Mo maximum).");
  const s = await client();
  const nom = `${dossier}/${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID().slice(0, 8)}.pdf`;
  const { error } = await s.storage.from("medias").upload(nom, f, { contentType: "application/pdf", upsert: false });
  if (error) throw error;
  return s.storage.from("medias").getPublicUrl(nom).data.publicUrl;
}

/** Export CSV (séparateur « ; » pour Excel en français, BOM pour les accents). */
export function exporterCsv(nom: string, lignes: Record<string, unknown>[]) {
  if (!lignes.length) return;
  const cols = Object.keys(lignes[0]!);
  const cell = (v: unknown) => {
    const t = v == null ? "" : String(v);
    // Neutralise les formules (=, +, -, @) : protection contre l'injection dans Excel.
    const sur = /^[=+\-@]/.test(t) ? `'${t}` : t;
    return `"${sur.replace(/"/g, '""')}"`;
  };
  const csv = "﻿" + [cols.join(";"), ...lignes.map((l) => cols.map((c) => cell(l[c])).join(";"))].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `${nom}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export const dateHeure = (d?: string | null) =>
  d ? new Date(d).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
