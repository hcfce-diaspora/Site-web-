import { useEffect, useState } from "react";
import { getSupabase, supabaseActif } from "./supabase";
import { SITE } from "./site";
import { ACTUALITES, ANNUAIRE, BUREAU, DEPARTEMENTS, type Departement, type MembreDept, EVENEMENTS, GALERIE, PARTENAIRES, PHOTO_PROVISOIRE, type Actualite, type Evenement, type Reglages, ACTIVITES, FAQ, MOT_PRESIDENTE, type FicheMembre, type Membre, type Partenaire } from "./content";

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
  return useLive<Departement[]>(DEPARTEMENTS, async () => {
    const sb = await getSupabase();
    const [{ data, error }, equipes] = await Promise.all([
      sb.from("departements").select("id, numero, slug, titre, description, couleur, mission, actions, image_url, email_contact").eq("publie", true).order("numero"),
      sb.from("departement_membres").select("departement_id, membre_slug, role, mission, ordre").order("ordre"),
    ]);
    if (error) throw error;
    const ordreRole = { responsable: 0, adjointe: 1, membre: 2 } as const;
    return (data ?? []).map((d) => ({
      n: d.numero,
      slug: d.slug,
      titre: d.titre,
      texte: d.description,
      couleur: d.couleur,
      mission: d.mission ?? undefined,
      actions: d.actions ?? [],
      image: d.image_url ?? undefined,
      email: d.email_contact ?? undefined,
      equipe: ((equipes.data ?? []) as { departement_id: string; membre_slug: string; role: MembreDept["role"]; mission: string | null }[])
        .filter((e) => e.departement_id === d.id)
        .sort((x, y) => ordreRole[x.role] - ordreRole[y.role])
        .map((e) => ({ slug: e.membre_slug, role: e.role, mission: e.mission ?? undefined })),
    }));
  });
}

export function useEvenements() {
  return useLive<Evenement[]>(EVENEMENTS, async () => {
    const sb = await getSupabase();
    const { data, error } = await sb
      .from("evenements")
      .select("slug, titre, debut, fin, lieu, description, contenu, horaires, adresse, tarif, lien_inscription, image_url, photos")
      .order("debut");
    if (error) throw error;
    return (data ?? []).map((e) => ({
      slug: e.slug,
      titre: e.titre,
      debut: e.debut,
      fin: e.fin,
      lieu: e.lieu ?? "",
      texte: e.description,
      contenu: e.contenu ?? undefined,
      horaires: e.horaires ?? undefined,
      adresse: e.adresse ?? undefined,
      tarif: e.tarif ?? undefined,
      inscription: e.lien_inscription ?? undefined,
      image: e.image_url ?? undefined,
      photos: e.photos ?? [],
    }));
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
        .select("slug, nom, photo_url, titre, entreprise, logo_url, secteur, categorie, ville, pays, origine, statut, resume, bio, activite, activites, services, site_url, email_pro, telephone_pro, whatsapp, reseaux, galerie")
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
          titre: m.titre ?? undefined,
          entreprise: m.entreprise ?? "",
          logo: m.logo_url ?? undefined,
          secteur: m.secteur ?? "",
          categorie: m.categorie ?? undefined,
          ville: m.ville ?? "",
          pays: m.pays ?? "",
          origine: m.origine ?? undefined,
          statut: m.statut ?? undefined,
          resume: m.resume ?? undefined,
          bio: m.bio ? String(m.bio).split(/\n{2,}/) : undefined,
          activite: m.activite ?? m.bio ?? "",
          activites: m.activites ?? [],
          services: m.services ?? [],
          site: m.site_url ?? undefined,
          email: m.email_pro ?? undefined,
          telephone: m.telephone_pro ?? undefined,
          whatsapp: m.whatsapp ?? undefined,
          reseaux: m.reseaux ?? [],
          galerie: m.galerie ?? [],
        } as FicheMembre,
      ]),
    );
    const vide = (slug: string, nom: string): FicheMembre => ({ slug, nom, photo: PHOTO_PROVISOIRE, entreprise: "", secteur: "", ville: "", pays: "", activite: "", services: [] });
    // Bureau et annuaire reliés par l'identifiant : le bureau d'abord, la fonction vient du bureau
    const duBureau = bureau.map((b) => {
      const f = fiches.get(b.slug) ?? vide(b.slug, b.nom);
      fiches.delete(b.slug);
      return { ...f, fonction: b.fonction, photo: f.photo !== PHOTO_PROVISOIRE ? f.photo : b.photo_url || PHOTO_PROVISOIRE };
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

export const REGLAGES_DEFAUT: Reglages = {
  slogan: SITE.slogan,
  email: SITE.email,
  telephone: "07 64 41 40 33",
  adresse_rue: SITE.siege.rue,
  adresse_ville: SITE.siege.ville,
  reseaux: [...SITE.reseaux],
  accueil_surtitre: "Entreprendre · Transmettre · Rayonner",
  accueil_titre: "La force d'un réseau,",
  accueil_titre_accent: "l'audace des femmes.",
  accueil_texte: "Le Haut Conseil des Femmes Chefs d’Entreprise de la Diaspora (HCFCED) est une association engagée dans la promotion de l’entrepreneuriat féminin au sein de la diaspora.",
  mot_presidente: MOT_PRESIDENTE,
  chiffres: [
    { valeur: "2025", libelle: "Création" },
    { valeur: "6", libelle: "Activités" },
    { valeur: "10", libelle: "Départements" },
    { valeur: "", libelle: "Membres" }, // vide = nombre de membres présentes sur le site, calculé automatiquement
  ],
  bandeau: "",
  diaporama: [],
  don_lien: "",
  don_lien_5: "",
  adhesion_lien: "",
  cotisation_lien: "",
  adhesion_tarif: "Adhésion : 100 € · Contribution : 20 € par mois, soit 240 € par an (du 1er janvier au 31 décembre 2027).",
  reglement_url: "/docs/charte-de-comportement-hcfced.pdf",
  virement_titulaire: "",
  virement_iban: "",
  virement_bic: "",
  virement_banque: "",
  reglement_version: "Charte de comportement du HCFCED",
};

/** Une seule lecture des réglages, partagée par tout le site. */
let reglagesCache: Promise<Reglages | null> | null = null;
export function useReglages() {
  return useLive<Reglages>(REGLAGES_DEFAUT, () =>
    (reglagesCache ??= getSupabase().then(async (sb) => {
      const { data, error } = await sb.from("parametres_site").select("donnees").eq("id", 1).maybeSingle();
      if (error || !data) return null;
      const d = data.donnees as Record<string, unknown>;
      const txt = (k: keyof Reglages) => (typeof d[k] === "string" && (d[k] as string).trim() !== "" ? (d[k] as string) : (REGLAGES_DEFAUT[k] as string));
      // Lien externe : uniquement https (jamais de javascript: ou autre schéma)
      const lien = (k: string) => (typeof d[k] === "string" && /^https:\/\//.test(d[k] as string) ? (d[k] as string) : "");
      const reseaux = (["Facebook", "TikTok", "YouTube", "Instagram", "LinkedIn"] as const)
        .map((nom) => ({ nom, url: String(d[nom.toLowerCase()] ?? "") }))
        .filter((r) => /^https:\/\//.test(r.url));
      const chiffres = Array.isArray(d.chiffres) ? (d.chiffres as Reglages["chiffres"]).filter((c) => c?.valeur && c?.libelle) : [];
      return {
        slogan: txt("slogan"),
        email: txt("email"),
        telephone: typeof d.telephone === "string" ? d.telephone : "",
        adresse_rue: txt("adresse_rue"),
        adresse_ville: txt("adresse_ville"),
        reseaux: reseaux.length ? reseaux : REGLAGES_DEFAUT.reseaux,
        accueil_surtitre: txt("accueil_surtitre"),
        accueil_titre: txt("accueil_titre"),
        accueil_titre_accent: txt("accueil_titre_accent"),
        accueil_texte: txt("accueil_texte"),
        mot_presidente: typeof d.mot_presidente === "string" ? d.mot_presidente : "",
        chiffres: chiffres.length ? chiffres : REGLAGES_DEFAUT.chiffres,
        bandeau: typeof d.bandeau === "string" ? d.bandeau : "",
        diaporama: Array.isArray(d.diaporama)
          ? (d.diaporama as Record<string, unknown>[])
              .filter((v) => v && (v.type === "photo" || v.type === "video") && typeof v.src === "string" && /^(https:\/\/|\/)/.test(v.src as string))
              .slice(0, 12)
              .map((v) => ({
                type: v.type as "photo" | "video",
                src: v.src as string,
                alt: typeof v.alt === "string" ? (v.alt as string).slice(0, 200) : "",
                position: typeof v.position === "string" && /^\d{1,3}% \d{1,3}%$/.test(v.position as string) ? (v.position as string) : "50% 30%",
                poster: typeof v.poster === "string" && /^(https:\/\/|\/)/.test(v.poster as string) ? (v.poster as string) : undefined,
              }))
          : [],
        don_lien: lien("don_lien"),
        don_lien_5: lien("don_lien_5"),
        adhesion_lien: lien("adhesion_lien"),
        cotisation_lien: lien("cotisation_lien"),
        adhesion_tarif: txt("adhesion_tarif"),
        // PDF envoyé depuis le tableau de bord, sinon la charte de comportement publiée avec le site
        reglement_url: lien("reglement_url") || (typeof d.reglement_url === "string" && /^\/docs\/[a-z0-9-]+\.pdf$/.test(d.reglement_url) ? d.reglement_url : REGLAGES_DEFAUT.reglement_url),
        virement_titulaire: txt("virement_titulaire").slice(0, 80),
        virement_iban: txt("virement_iban").replace(/[^A-Za-z0-9 ]/g, "").slice(0, 42),
        virement_bic: txt("virement_bic").replace(/[^A-Za-z0-9]/g, "").slice(0, 11),
        virement_banque: txt("virement_banque").slice(0, 160),
        reglement_version: typeof d.reglement_version === "string" && d.reglement_version ? d.reglement_version : REGLAGES_DEFAUT.reglement_version,
      };
    })),
  );
}

type Activite = { cle: string; titre: string; texte: string; image?: string };
export function useActivites() {
  return useLive<Activite[]>(ACTIVITES.map((a) => ({ ...a, image: `/img/activites/${a.cle}-2.webp` })), async () => {
    const sb = await getSupabase();
    const { data, error } = await sb.from("activites").select("cle, titre, texte, image_url").order("ordre");
    if (error) throw error;
    return (data ?? []).map((a) => ({ cle: a.cle, titre: a.titre, texte: a.texte, image: a.image_url ?? undefined }));
  });
}

export function useFaq() {
  return useLive(FAQ, async () => {
    const sb = await getSupabase();
    const { data, error } = await sb.from("faq").select("question, reponse").order("ordre");
    if (error) throw error;
    return (data ?? []).map((f) => ({ q: f.question, r: f.reponse }));
  });
}
