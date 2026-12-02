import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * Client Supabase côté navigateur. La clé « anon » est publique par conception :
 * ce sont les règles RLS de la base qui protègent les données.
 * La clé « service_role » ne doit JAMAIS apparaître dans ce projet.
 */
export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null;
