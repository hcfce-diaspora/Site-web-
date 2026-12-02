import { useEffect, useState } from "react";
import { getSupabase, supabaseActif } from "./supabase";
import { BUREAU, DEPARTEMENTS, EVENEMENTS, GALERIE, type Membre } from "./content";

/**
 * Contenus du site : affichés immédiatement depuis src/lib/content.ts (et dans les pages pré-générées pour Google),
 * puis remplacés par la version à jour de la base Supabase dès qu'elle est disponible.
 */
function useLive<T>(initial: T, load: () => Promise<T | null>): T {
  const [data, setData] = useState(initial);
  useEffect(() => {
    if (!supabaseActif) return;
    let alive = true;
    load()
      .then((d) => {
        if (alive && d && (!Array.isArray(d) || d.length)) setData(d);
      })
      .catch(() => {
        /* en cas de souci réseau, on garde les contenus intégrés */
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return data;
}

type RowMembre = { id: string; slug: string; nom: string; fonction: string; photo_url: string | null; biographie: string | null };

let membresCache: Promise<RowMembre[]> | null = null;
const fetchMembres = () =>
  (membresCache ??= getSupabase().then(async (sb) => {
    const { data, error } = await sb.from("membres_bureau").select("id, slug, nom, fonction, photo_url, biographie").order("ordre");
    if (error) throw error;
    return data as RowMembre[];
  }));

const toMembre = (r: RowMembre): Membre & { biographie?: string } => ({
  slug: r.slug,
  nom: r.nom,
  fonction: r.fonction,
  photo: r.photo_url || "/og-image.png",
  biographie: r.biographie ?? undefined,
});

export function useBureau() {
  return useLive<(Membre & { biographie?: string })[]>(BUREAU, () => fetchMembres().then((rows) => rows.map(toMembre)));
}

export function useDepartements() {
  return useLive(DEPARTEMENTS as (typeof DEPARTEMENTS[number] & { responsable?: string })[], async () => {
    const sb = await getSupabase();
    const [{ data, error }, membres] = await Promise.all([
      sb.from("departements").select("numero, titre, description, couleur, responsable_id").order("numero"),
      fetchMembres(),
    ]);
    if (error) throw error;
    return (data ?? []).map((d) => ({
      n: d.numero,
      titre: d.titre,
      texte: d.description,
      couleur: d.couleur,
      responsable: membres.find((m) => m.id === d.responsable_id)?.slug,
    }));
  });
}

export function useEvenements() {
  return useLive(EVENEMENTS, async () => {
    const sb = await getSupabase();
    const { data, error } = await sb.from("evenements").select("titre, debut, fin, lieu, description").order("debut");
    if (error) throw error;
    return (data ?? []).map((e) => ({ titre: e.titre, debut: e.debut, fin: e.fin, lieu: e.lieu ?? "", texte: e.description }));
  });
}

export function useGalerie() {
  return useLive(GALERIE, async () => {
    const sb = await getSupabase();
    const { data, error } = await sb.from("galerie").select("image_url, mini_url, legende").order("ordre");
    if (error) throw error;
    return (data ?? []).map((g) => ({ src: g.image_url, mini: g.mini_url || g.image_url, legende: g.legende }));
  });
}
