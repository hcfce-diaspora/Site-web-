import { SITE } from "./site";
import { ACTIVITES, ACTUALITES, ANNUAIRE, BUREAU, DEPARTEMENTS, EVENEMENTS, FAQ } from "./content";

/**
 * Référencement de chaque page : titre (≤ 60 caractères), description (≤ 155 caractères),
 * données structurées schema.org (comprises par Google) et fil d'Ariane.
 */
export type PageSeo = { path: string; title: string; description: string; image?: string; jsonld?: object[]; breadcrumb?: string; parent?: { path: string; nom: string } };

const ORG_ID = `${SITE.url}/#organisation`;
const abs = (p: string) => `${SITE.url}${p}`;

export const ORGANISATION = {
  "@context": "https://schema.org",
  "@type": "NGO",
  "@id": ORG_ID,
  name: SITE.nom,
  alternateName: [SITE.sigle, "HCFCE Diaspora", "Haut Conseil des Femmes Cheffes d'Entreprise de la Diaspora"],
  legalName: SITE.denominationOfficielle,
  url: SITE.url,
  logo: abs("/icon-512.png"),
  image: abs("/og-image.png"),
  description: "Association loi 1901 qui promeut l'entrepreneuriat féminin et fédère les femmes chefs d'entreprise de la diaspora.",
  slogan: SITE.devise,
  email: SITE.email,
  foundingDate: "2025-09-19",
  address: { "@type": "PostalAddress", streetAddress: "7 allée Hervé Bazin", postalCode: "93160", addressLocality: "Noisy-le-Grand", addressRegion: "Île-de-France", addressCountry: "FR" },
  knowsAbout: ["Entrepreneuriat féminin", "Diaspora africaine", "Leadership féminin", "Commerce international", "Mentorat"],
  identifier: [
    { "@type": "PropertyValue", propertyID: "SIREN", value: SITE.siren.replace(/\s/g, "") },
    { "@type": "PropertyValue", propertyID: "RNA", value: SITE.rna },
  ],
  sameAs: SITE.reseaux.map((r) => r.url),
  member: BUREAU.map((b) => ({ "@type": "OrganizationRole", roleName: b.fonction, member: { "@type": "Person", name: b.nom } })),
};

const WEBSITE = { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE.url}/#site`, url: SITE.url, name: SITE.sigle, inLanguage: "fr-FR", publisher: { "@id": ORG_ID } };

export const PAGES: PageSeo[] = [
  {
    path: "/",
    title: "HCFCED — Réseau des femmes chefs d'entreprise de la diaspora",
    description: "Le Haut Conseil des Femmes Chefs d'Entreprise de la Diaspora fédère les entrepreneures de la diaspora : réseau, mentorat, formation, visibilité.",
    jsonld: [ORGANISATION, WEBSITE],
  },
  {
    path: "/a-propos",
    breadcrumb: "Qui sommes-nous",
    title: "Qui sommes-nous ? Réseau de femmes entrepreneures | HCFCED",
    description: "Découvrez le HCFCED : association de femmes chefs d'entreprise de la diaspora qui connecte, accompagne et valorise l'entrepreneuriat féminin.",
    image: "/img/galerie/affiche-1.webp",
    jsonld: [{ "@context": "https://schema.org", "@type": "AboutPage", about: { "@id": ORG_ID } }],
  },
  {
    path: "/activites",
    breadcrumb: "Nos activités",
    title: "Nos activités : formations, mentorat, réseautage | HCFCED",
    description: "Ateliers et formations, mentorat, rencontres, appui aux projets, commerce international : les activités du HCFCED pour les femmes chefs d'entreprise.",
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Activités du HCFCED",
        itemListElement: ACTIVITES.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a.titre, description: a.texte })),
      },
    ],
  },
  {
    path: "/actualites",
    breadcrumb: "Actualités",
    title: "Actualités du réseau des femmes chefs d'entreprise | HCFCED",
    description: "Les dernières nouvelles du HCFCED : événements, rencontres et vie du réseau des femmes chefs d'entreprise de la diaspora.",
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Actualités du HCFCED",
        itemListElement: ACTUALITES.map((a, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "NewsArticle",
            headline: a.titre,
            datePublished: a.date,
            description: a.resume,
            url: abs(`/actualites#${a.slug}`),
            publisher: { "@id": ORG_ID },
            ...(a.image ? { image: abs(a.image) } : {}),
          },
        })),
      },
    ],
  },
  {
    path: "/membres",
    breadcrumb: "Annuaire",
    title: "Annuaire des femmes entrepreneures de la diaspora | HCFCED",
    description: `${ANNUAIRE.length} entrepreneures du réseau HCFCED : traiteur, pâtisserie, mode, beauté, bien-être, événementiel, voyage, commerce international… Trouvez une professionnelle et contactez-la directement.`,
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Annuaire des membres du HCFCED",
        itemListElement: ANNUAIRE.map((m, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/membres/${m.slug}`), name: m.nom })),
      },
    ],
  },
  ...ANNUAIRE.map((m) => ({
    path: `/membres/${m.slug}`,
    breadcrumb: m.nom,
    parent: { path: "/membres", nom: "Annuaire" },
    title: `${m.nom} — ${m.entreprise || m.secteur} | Annuaire HCFCED`,
    description: `${m.nom}, ${m.titre ? m.titre.charAt(0).toLowerCase() + m.titre.slice(1) : m.secteur}${m.ville ? ` (${m.ville})` : ""}. ${m.resume ?? ""}`.slice(0, 300),
    image: m.photo,
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url: abs(`/membres/${m.slug}`),
        mainEntity: {
          "@type": "Person",
          name: m.nom,
          image: abs(m.photo),
          ...(m.titre ? { jobTitle: m.titre } : {}),
          description: m.resume,
          memberOf: { "@id": ORG_ID },
          ...(m.ville || m.pays ? { address: { "@type": "PostalAddress", addressLocality: m.ville || undefined, addressRegion: m.pays || undefined } } : {}),
          worksFor: (m.activites ?? []).map((a) => ({ "@type": "Organization", name: a.nom, description: a.description, ...(a.zone ? { areaServed: a.zone } : {}) })),
          ...(m.site || m.reseaux?.some((r) => r.url) ? { sameAs: [m.site, ...(m.reseaux ?? []).map((r) => r.url)].filter(Boolean) } : {}),
          knowsAbout: m.services,
        },
      },
    ],
  })),


  {
    path: "/departements",
    breadcrumb: "Départements",
    title: "Départements : entrepreneuriat, formation, commerce | HCFCED",
    description: "Entrepreneuriat, partenariats, formation, événementiel, actions sociales et commerce international : les 6 pôles d'action du HCFCED.",
  },
  ...DEPARTEMENTS.map((d) => ({
    path: `/departements/${d.slug}`,
    breadcrumb: d.titre,
    parent: { path: "/departements", nom: "Départements" },
    title: `${d.titre} : département ${d.n} | HCFCED`,
    description: `${d.texte} Découvrez la responsable et l'équipe du département ${d.titre} du HCFCED.`,
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: `${d.titre} — HCFCED`,
        description: d.texte,
        url: abs(`/departements/${d.slug}`),
        parentOrganization: { "@id": ORG_ID },
        ...(d.equipe.length
          ? {
              member: d.equipe
                .map((e) => ({ e, b: BUREAU.find((m) => m.slug === e.slug) }))
                .filter((x) => x.b)
                .map(({ e, b }) => ({ "@type": "OrganizationRole", roleName: e.role === "responsable" ? "Responsable" : e.role, member: { "@type": "Person", name: b!.nom } })),
            }
          : {}),
      },
    ],
  })),
  {
    path: "/evenements",
    breadcrumb: "Événements",
    title: "Événements et agenda des femmes entrepreneures | HCFCED",
    description: "Rencontres, marché de Noël, portes ouvertes, vœux : l'agenda des événements du réseau des femmes chefs d'entreprise de la diaspora.",
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Agenda du HCFCED",
        itemListElement: EVENEMENTS.map((e, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/evenements/${e.slug}`), name: e.titre })),
      },
    ],
  },
  ...EVENEMENTS.map((e) => ({
    path: `/evenements/${e.slug}`,
    breadcrumb: e.titre,
    parent: { path: "/evenements", nom: "Événements" },
    title: `${e.titre} | Événements HCFCED`,
    description: `${e.texte}${e.lieu ? ` ${e.lieu}.` : ""} Un événement du réseau des femmes chefs d'entreprise de la diaspora.`.slice(0, 300),
    ...(e.image ? { image: e.image } : {}),
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "Event",
        name: e.titre,
        description: e.contenu || e.texte,
        startDate: e.debut,
        endDate: e.fin,
        url: abs(`/evenements/${e.slug}`),
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        ...(e.lieu || e.adresse
          ? { location: { "@type": "Place", name: e.lieu || e.adresse, address: { "@type": "PostalAddress", streetAddress: e.adresse ?? "", addressLocality: e.lieu || "Paris", addressCountry: "FR" } } }
          : {}),
        organizer: { "@id": ORG_ID },
        image: abs(e.image ?? "/og-image.png"),
        ...(e.inscription ? { offers: { "@type": "Offer", url: e.inscription, availability: "https://schema.org/InStock" } } : {}),
      },
    ],
  })),
  {
    path: "/galerie",
    breadcrumb: "Galerie",
    title: "Galerie photos et vidéos du réseau | HCFCED",
    description: "Photos et vidéos des rencontres du Haut Conseil des Femmes Chefs d'Entreprise de la Diaspora : femmes leaders, engagement, impact.",
    image: "/img/galerie/affiche-1.webp",
  },
  {
    path: "/faire-un-don",
    breadcrumb: "Faire un don",
    title: "Faire un don au HCFCED | Soutenir l'entrepreneuriat féminin de la diaspora",
    description: "Soutenez les actions du HCFCED par un don de 5 € ou d'un montant libre : formations, mentorat et événements pour les entrepreneures de la diaspora.",
  },
  {
    path: "/adherer",
    breadcrumb: "Adhésion et paiement",
    title: "Adhésion et paiement en ligne | HCFCED",
    description: "Rejoignez le HCFCED : réseau, mentorat, formations et visibilité pour les femmes entrepreneures de la diaspora. Demande d'adhésion en ligne.",
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.r } })),
      },
    ],
  },
  {
    path: "/partenaires",
    breadcrumb: "Partenaires",
    title: "Devenir partenaire de l'entrepreneuriat féminin | HCFCED",
    description: "Entreprises, institutions, réseaux : soutenez l'entrepreneuriat féminin de la diaspora et gagnez en visibilité en devenant partenaire du HCFCED.",
  },
  {
    path: "/contact",
    breadcrumb: "Contact",
    title: "Contacter le HCFCED : adhésion, partenariat, presse",
    description: "Contactez le HCFCED pour une adhésion, un partenariat, la presse ou un événement. Siège à Noisy-le-Grand, réponse par e-mail.",
    jsonld: [{ "@context": "https://schema.org", "@type": "ContactPage", about: { "@id": ORG_ID } }],
  },
  {
    path: "/mentions-legales",
    breadcrumb: "Mentions légales",
    title: "Mentions légales | HCFCED",
    description: "Mentions légales du site du Haut Conseil des Femmes Chefs d'Entreprise de la Diaspora : éditeur, RNA, SIREN, hébergement.",
  },
  {
    path: "/confidentialite",
    breadcrumb: "Confidentialité",
    title: "Politique de confidentialité | HCFCED",
    description: "Comment le HCFCED protège vos données personnelles : finalités, durées de conservation, droits RGPD et contact.",
  },
];

export const NOT_FOUND: PageSeo = { path: "", title: "Page introuvable | HCFCED", description: "Cette page n'existe pas ou a été déplacée." };

export function seoFor(path: string): PageSeo {
  return PAGES.find((p) => p.path === path) ?? NOT_FOUND;
}

/** Fil d'Ariane (BreadcrumbList) pour les pages intérieures. */
export function breadcrumb(p: PageSeo) {
  if (!p.breadcrumb) return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: abs("/") },
      ...(p.parent ? [{ "@type": "ListItem", position: 2, name: p.parent.nom, item: abs(p.parent.path) }] : []),
      { "@type": "ListItem", position: p.parent ? 3 : 2, name: p.breadcrumb, item: abs(p.path) },
    ],
  };
}

/** Balises <head> d'une page, sous forme de texte HTML (utilisé pour générer les pages statiques). */
export function headTags(p: PageSeo): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const url = abs(p.path || "/");
  const img = abs(p.image ?? "/og-image.png");
  const ld = [...(p.jsonld ?? []), breadcrumb(p)].filter(Boolean);
  return [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(p.description)}" />`,
    `<meta name="robots" content="${SITE.indexable ? "index, follow, max-image-preview:large" : "noindex, nofollow"}" />`,
    p.path ? `<link rel="canonical" href="${url}" />` : "",
    `<meta property="og:site_name" content="${SITE.sigle}" />`,
    `<meta property="og:locale" content="fr_FR" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(p.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...ld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`),
  ]
    .filter(Boolean)
    .join("\n    ");
}
