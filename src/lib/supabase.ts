import type { SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Supabase est-il configuré (variables présentes dans Vercel ou .env.local) ? */
export const supabaseActif = Boolean(url && anonKey);

let client: Promise<SupabaseClient> | null = null;

/**
 * Client Supabase, chargé seulement quand on en a besoin (le site reste léger).
 * La clé « anon » est publique par conception : ce sont les règles RLS de la base qui protègent les données.
 * La clé « service_role » ne doit JAMAIS apparaître dans ce projet.
 */
export function getSupabase(): Promise<SupabaseClient> {
  if (!supabaseActif) return Promise.reject(new Error("Supabase n'est pas configuré"));
  client ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(url!, anonKey!, { auth: { persistSession: true, autoRefreshToken: true } }),
  );
  return client;
}
