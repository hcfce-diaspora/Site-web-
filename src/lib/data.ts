import { useEffect, useState } from "react";
import { getSupabase, supabaseActif } from "./supabase";
import { ACTUALITES, ANNUAIRE, BUREAU, DEPARTEMENTS, EVENEMENTS, GALERIE, PARTENAIRES, PHOTO_PROVISOIRE, type Actualite, type FicheMembre, type Membre, type Partenaire } from "./content";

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
  photo: r.photo_url || PHOTO_PROVISOIRE,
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

export function usePartenaires() {
  return useLive<Partenaire[]>(PARTENAIRES, async () => {
    const sb = await getSupabase();
    const { data, error } = await sb.from("partenaires").select("nom, logo_url, site_url, categorie").order("ordre");
    if (error) throw error;
    return (data ?? []).map((p) => ({ nom: p.nom, logo: p.logo_url ?? undefined, site: p.site_url ?? undefined, categorie: p.categorie }));
  });
}

/**
 * Bureau et annuaire reliés par le même identifiant (« slug ») : une personne = une seule fiche.
 * La fonction vient du bureau, l'entreprise et l'activité viennent de l'annuaire ;
 * les membres du bureau apparaissent en premier, dans l'ordre du bureau.
 */
export function useAnnuaire() {
  return useLive<FicheMembre[]>(ANNUAIRE, async () => {
    const sb = await getSupabase();
    const [{ data, error }, bureau] = await Promise.all([
      sb
        .from("annuaire_membres")
        .select("slug, nom, photo_url, entreprise, logo_url, secteur, ville, pays, activite, services, site_url, email_pro, telephone_pro, reseaux")
        .order("ordre"),
      fetchMembres().catch(() => [] as RowMembre[]),
    ]);
    if (error) throw error;
    const fiches = new Map(
      (data ?? []).map((m) => [
        m.slug as string,
        {
          slug: m.slug,
          nom: m.nom,
          photo: m.photo_url || PHOTO_PROVISOIRE,
          entreprise: m.entreprise ?? "",
          logo: m.logo_url ?? undefined,
          secteur: m.secteur ?? "",
          ville: m.ville ?? "",
          pays: m.pays ?? "",
          activite: m.activite ?? "",
          services: m.services ?? [],
          site: m.site_url ?? undefined,
          email: m.email_pro ?? undefined,
          telephone: m.telephone_pro ?? undefined,
          reseaux: m.reseaux ?? [],
        } as FicheMembre,
      ]),
    );
    const vide = (slug: string, nom: string): FicheMembre => ({ slug, nom, photo: PHOTO_PROVISOIRE, entreprise: "", secteur: "", ville: "", pays: "", activite: "", services: [] });
    const duBureau = bureau.map((b) => {
      const f = fiches.get(b.slug) ?? vide(b.slug, b.nom);
      fiches.delete(b.slug);
      return { ...f, nom: b.nom, fonction: b.fonction, photo: f.photo !== PHOTO_PROVISOIRE ? f.photo : b.photo_url || PHOTO_PROVISOIRE };
    });
    return [...duBureau, ...fiches.values()];
  });
}

export function useActualites() {
  return useLive<Actualite[]>(ACTUALITES, async () => {
    const sb = await getSupabase();
    const { data, error } = await sb.from("actualites").select("slug, titre, date_pub, resume, contenu, image_url").order("date_pub", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((a) => ({ slug: a.slug, titre: a.titre, date: a.date_pub, resume: a.resume, contenu: a.contenu, image: a.image_url ?? undefined }));
  });
}
