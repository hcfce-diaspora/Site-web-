import annuaireJson from "../data/annuaire.json";
/**
 * Contenus du site, en un seul endroit (en attendant l'espace d'administration).
 * Sources : ancien site du HCFCED (bureau exécutif 2026, départements, agenda), statuts, affiches officielles.
 */

export type Membre = { slug: string; nom: string; fonction: string; photo: string };

/** Photo provisoire (buste) utilisée partout tant que les vraies photos des membres ne sont pas fournies. */
export const PHOTO_PROVISOIRE = "/img/membres/membre-temp.webp";

export const BUREAU: Membre[] = [
  { slug: "ange-sephora-boua", nom: "Ange Sephora Boua", fonction: "Présidente" },
  { slug: "gylly-jacquet", nom: "Gylly Jacquet", fonction: "Vice-présidente" },
].map((m) => ({ ...m, photo: `/img/membres/${m.slug}.webp` }));

/** Mot de la Présidente (accueil) : à remplir avec son texte validé. Vide = la devise du réseau est affichée. */
export const MOT_PRESIDENTE = "";

export const AXES = [
  { titre: "Leadership au féminin", texte: "Faire émerger une nouvelle génération de femmes dirigeantes.", couleur: "var(--magenta)" },
  { titre: "Réseau & solidarité", texte: "Mettre en commun expériences, compétences et carnets d'adresses.", couleur: "var(--blue-light)" },
  { titre: "Entrepreneuriat & innovation", texte: "Développer les activités et créer de nouvelles opportunités.", couleur: "var(--green)" },
  { titre: "Diaspora en action", texte: "Bâtir des ponts économiques entre les entrepreneures de la diaspora.", couleur: "var(--yellow)" },
];

/** Valeurs du Haut Conseil (dossier de présentation). */
export const VALEURS = [
  { titre: "Solidarité", texte: "L'entraide et le soutien mutuel.", couleur: "var(--green)" },
  { titre: "Excellence", texte: "La compétence, la rigueur et la performance.", couleur: "var(--magenta)" },
  { titre: "Leadership féminin", texte: "La confiance et la légitimité des femmes.", couleur: "var(--blue-light)" },
  { titre: "Transmission", texte: "Partager les savoirs et les expériences.", couleur: "var(--yellow)" },
  { titre: "Impact", texte: "Chaque action au service d'une transformation durable.", couleur: "var(--green)" },
];

/** Documents à télécharger. */
export const DOCUMENTS = [
  { titre: "Règlement intérieur (charte de comportement)", texte: "Les 12 principes que chaque membre s'engage à respecter.", url: "/docs/charte-de-comportement-hcfced.pdf", poids: "120 Ko" },
  { titre: "Dossier de présentation", texte: "L'association, sa mission, ses valeurs et sa gouvernance.", url: "/docs/dossier-presentation-hcfced.pdf", poids: "2 Mo" },
  { titre: "Programme annuel 2027", texte: "Toutes les dates de l'année 2027.", url: "/docs/programme-2027-hcfced.pdf", poids: "1,4 Mo" },
  { titre: "Programme annuel 2026", texte: "Les rendez-vous de l'année 2026.", url: "/docs/programme-2026-hcfced.pdf", poids: "2,3 Mo" },
];

/** Rôle d'une personne dans un département (reliée par son identifiant, comme le bureau et l'annuaire). */
export type MembreDept = { slug: string; role: "responsable" | "adjointe" | "membre"; mission?: string };
export type Departement = {
  n: string;
  slug: string;
  titre: string;
  texte: string;
  couleur: string;
  mission?: string;
  actions: string[];
  image?: string;
  email?: string;
  equipe: MembreDept[];
};

const resp = (slug: string): MembreDept[] => [{ slug, role: "responsable" }];
export const DEPARTEMENTS: Departement[] = [
  { n: "01", slug: "tresorerie", image: "/img/activites/projets-2.webp", titre: "Trésorerie", texte: "Gestion des finances, des cotisations et du budget de l'association.", couleur: "var(--green)", actions: [], equipe: [] },
  { n: "02", slug: "actions-sociales-leadership-feminin", image: "/img/departements/dept-05.webp", titre: "Commission actions sociales & leadership féminin", texte: "Initiatives solidaires et programmes dédiés à l'autonomie des femmes.", couleur: "var(--yellow)", actions: [], equipe: [] },
  { n: "03", slug: "entrepreneuriat-developpement-economique", image: "/img/departements/dept-01.webp", titre: "Entrepreneuriat & développement économique", texte: "Accompagnement, mentorat et création d'opportunités économiques.", couleur: "var(--blue-light)", actions: [], equipe: [] },
  { n: "04", slug: "formation-renforcement-capacites", image: "/img/departements/dept-03.webp", titre: "Formation & renforcement des capacités", texte: "Ateliers pratiques, partage d'expertise et montée en compétences.", couleur: "var(--green)", actions: [], equipe: resp("manuela-pokou") },
  { n: "05", slug: "communication-relations-publiques", image: "/img/activites/visibilite-2.webp", titre: "Communication & relations publiques", texte: "Image du Haut Conseil, réseaux sociaux, presse et relations publiques.", couleur: "var(--magenta)", actions: [], equipe: [] },
  { n: "06", slug: "culture-evenementiel-diaspora", image: "/img/departements/dept-04.webp", titre: "Culturel, événementiel & diaspora", texte: "Organisation des rencontres, galas, salons et marchés, et valorisation des richesses de la diaspora.", couleur: "var(--yellow)", actions: [], equipe: resp("saly-keita") },
  { n: "07", slug: "commerce-international-achats-groupes", image: "/img/departements/dept-06.webp", titre: "Commerce international & achats groupés", texte: "Import, groupage, achats groupés et ouverture vers de nouveaux marchés.", couleur: "var(--blue-light)", actions: [], equipe: resp("manuela-pokou") },
  { n: "08", slug: "jeunesse-entrepreneuriat-feminin", image: "/img/activites/formation-2.webp", titre: "Commission jeunesse & entrepreneuriat féminin", texte: "Accompagner les jeunes femmes vers l'entrepreneuriat.", couleur: "var(--green)", actions: [], equipe: [] },
  { n: "09", slug: "numerique-innovation", image: "/img/departements/dept-02.webp", titre: "Numérique & innovation", texte: "Outils digitaux, présence en ligne et innovation au service des membres.", couleur: "var(--magenta)", actions: [], equipe: resp("carole-tchany") },
  { n: "10", slug: "voyages-mobilite-internationale", image: "/img/activites/international-2.webp", titre: "Voyages & mobilité internationale", texte: "Missions, voyages d'affaires et sorties entre femmes entrepreneures.", couleur: "var(--yellow)", actions: [], equipe: [] },
];

/** Agenda : « debut » et « fin » au format AAAA-MM-JJ ; le statut (à venir, en cours, passé) est calculé automatiquement. */
export type Evenement = {
  slug: string;
  titre: string;
  debut: string;
  fin: string;
  lieu: string;
  texte: string; // résumé (cartes)
  contenu?: string; // description complète (page détail)
  horaires?: string;
  adresse?: string;
  tarif?: string;
  inscription?: string; // lien d'inscription ou de billetterie
  image?: string;
  photos: string[]; // photos de l'événement (après coup)
};
export const EVENEMENTS: Evenement[] = [
  { slug: "rencontre-inaugurale-2026", image: "/img/accueil-groupe-1200.webp", titre: "Rencontre inaugurale de la nouvelle année", debut: "2026-01-24", fin: "2026-01-24", lieu: "", texte: "Orientations stratégiques de l'année, liens entre les membres et vision du Haut Conseil.", photos: [] },
  { slug: "lancement-officiel-2026", image: "/img/galerie/affiche-1.webp", titre: "Lancement officiel du HCFCED", debut: "2026-03-27", fin: "2026-03-27", lieu: "", texte: "Reconnaissance officielle de l'association, présentation des instances dirigeantes, de la mission et des valeurs.", photos: [] },
  { slug: "journee-octobre-rose-2026", image: "/videos/octobre-rose-2026.webp", titre: "Journée Octobre rose", debut: "2026-10-24", fin: "2026-10-24", lieu: "", horaires: "13 h – 18 h", texte: "Ensemble contre le cancer du sein : prévenir, sensibiliser, soutenir.", photos: [] },
  { slug: "journee-portes-ouvertes-2026", image: "/img/evenements/journee-portes-ouvertes-2026.webp", titre: "Journée portes ouvertes", debut: "2026-10-17", fin: "2026-10-17", lieu: "", horaires: "14 h – 20 h", texte: "Rencontre, présentation des départements et échanges avec les membres.", photos: [] },
  { slug: "marche-de-noel-2026", image: "/img/evenements/marche-de-noel-2026.webp", titre: "Marché de Noël — 3 jours d'exception", debut: "2026-12-04", fin: "2026-12-06", lieu: "Paris Bastille", texte: "Mode, beauté, artisanat, gastronomie, décoration et idées cadeaux.", photos: [] },
  { slug: "diner-gala-2026", image: "/img/departements/dept-04.webp", titre: "Dîner gala de fin d'année", debut: "2026-12-12", fin: "2026-12-12", lieu: "", texte: "Célébrer les réalisations de l'année et récompenser l'engagement des membres, dans l'élégance et la convivialité.", photos: [] },
  { slug: "presentation-des-voeux-2027", image: "/img/evenements/presentation-des-voeux-2027.webp", titre: "Fête des vœux 2027", debut: "2027-01-02", fin: "2027-01-02", lieu: "Noisy-le-Grand", horaires: "9 h – 17 h", tarif: "Dress code : tenue de soirée", texte: "Une journée de partage, de solidarité et de convivialité, avec la présentation des projets 2027.", photos: [] },
  { slug: "galette-2027", image: "/img/activites/reseau-2.webp", titre: "La galette du Haut Conseil", debut: "2027-01-30", fin: "2027-01-30", lieu: "Salle Jacqueline Zatloukal", horaires: "Horaires à définir", tarif: "Participation : 10 €", texte: "Un moment convivial entre membres autour de la galette.", photos: [] },
  { slug: "gala-remise-de-prix-2027", image: "/img/departements/dept-04.webp", titre: "Cérémonie de remise de prix & Gala des Femmes Entrepreneures", debut: "2027-03-20", fin: "2027-03-20", lieu: "Paris 15e", horaires: "19 h – 1 h", adresse: "18–20 rue du Colonel Pierre Avia, 75015 Paris", texte: "Mettre à l'honneur les femmes entrepreneures, valoriser leurs parcours et réunir acteurs économiques et associatifs.", photos: [] },
  { slug: "formation-montage-floral-2027", image: "/img/activites/formation-2.webp", titre: "Formation : montage floral pour événements et maison", debut: "2027-04-24", fin: "2027-04-24", lieu: "Salle Jacqueline Zatloukal", horaires: "12 h – 18 h", texte: "Des compétences pratiques et de nouvelles perspectives d'activité dans l'art floral.", photos: [] },
  { slug: "atelier-bien-etre-2027", image: "/img/activites/mentorat-2.webp", titre: "Rencontre bien-être : gestion du stress", debut: "2027-05-22", fin: "2027-05-22", lieu: "Salle Jacqueline Zatloukal", horaires: "12 h – 18 h", texte: "Prendre soin de soi et gérer le stress dans la vie d'entrepreneure.", photos: [] },
  { slug: "formation-developper-son-activite-2027", image: "/img/activites/projets-2.webp", titre: "Formation : développer son activité", debut: "2027-06-12", fin: "2027-06-12", lieu: "Salle Jacqueline Zatloukal et en visio", horaires: "12 h – 18 h", texte: "Renforcer ses compétences pour développer son activité. Créneaux de formation sur réservation.", photos: [] },
  { slug: "brunch-femmes-entrepreneures-2027", image: "/img/galerie/soiree-presidente.webp", titre: "Le brunch des femmes entrepreneures", debut: "2027-06-26", fin: "2027-06-26", lieu: "Lieu à venir", horaires: "Horaires à venir", texte: "Rencontres, partage et connexions. Ouvert à toutes les femmes entrepreneures.", photos: [] },
  { slug: "sortie-femmes-entrepreneures-2027", image: "/img/activites/international-2.webp", titre: "La sortie des femmes entrepreneures", debut: "2027-07-16", fin: "2027-07-18", lieu: "Lieu à préciser", horaires: "Horaires à préciser", texte: "Trois jours d'escapade entre femmes entrepreneures.", photos: [] },
  { slug: "formation-import-groupage-2027", image: "/img/departements/dept-06.webp", titre: "Formation import et lancement du groupage", debut: "2027-09-25", fin: "2027-09-25", lieu: "Lieu à définir", horaires: "14 h – 18 h", texte: "S'initier à l'import et lancer le groupage, avec dédicace de livres et créneaux de formation.", photos: [] },
  { slug: "formation-vendre-communiquer-2027", image: "/img/activites/visibilite-2.webp", titre: "Formation : vendre et communiquer pour mieux gagner", debut: "2027-11-20", fin: "2027-11-20", lieu: "En ligne", horaires: "10 h – 17 h", texte: "Renforcer ses compétences en vente et en communication. Créneaux de formation sur réservation.", photos: [] },
  { slug: "marche-de-noel-2027", image: "/img/evenements/marche-de-noel-2026.webp", titre: "Marché de Noël du Haut Conseil", debut: "2027-12-03", fin: "2027-12-05", lieu: "Espace Guiffi, Paris 11e", horaires: "Horaires à définir", adresse: "Espace Guiffi, 18 rue Sedaine, 75011 Paris", texte: "Les exposantes du réseau : mode, beauté, artisanat, gastronomie, décoration et idées cadeaux.", photos: [] },
  { slug: "bilan-annee-2027", image: "/img/departements/dept-01.webp", titre: "Remise des commandes du groupage et bilan de l'année", debut: "2027-12-11", fin: "2027-12-11", lieu: "Lieu à définir", horaires: "Horaires à définir", texte: "Remise des commandes aux membres et bilan de l'année 2027.", photos: [] },
];

export const GALERIE = [
  { src: "/img/galerie/distinction-ddday-ange-boua.webp", mini: "/img/galerie/distinction-ddday-ange-boua-800.webp", legende: "Ange Boua, présidente du HCFCED, lauréate de la distinction DDDAY « Femme inspirante et d'exception » (PLAMFE, 7 mars 2026)" },
  { src: "/img/galerie/soiree-membre-1.webp", mini: "/img/galerie/soiree-membre-1-800.webp", legende: "Moment de convivialité lors d'une rencontre du HCFCED" },
  { src: "/img/galerie/soiree-presidente.webp", mini: "/img/galerie/soiree-presidente-800.webp", legende: "La présidente du HCFCED avec une invitée, devant le mur des partenaires" },
  { src: "/img/galerie/soiree-membre-2.webp", mini: "/img/galerie/soiree-membre-2-800.webp", legende: "Une entrepreneure du réseau devant le mur des partenaires" },
  { src: "/img/galerie/affiche-1.webp", mini: "/img/galerie/affiche-1-800.webp", legende: "HCFCE Diaspora — Femmes leaders : ensemble, pour une égalité de chance et une diaspora plus forte" },
  { src: "/img/galerie/affiche-2.webp", mini: "/img/galerie/affiche-2-800.webp", legende: "Leadership, engagement, impact : les membres du réseau" },
];

/** Vidéos hébergées sur le site (page Galerie). */
export const VIDEOS = [
  { src: "/videos/soiree-hcfced.mp4", poster: "/videos/soiree-hcfced.webp", legende: "Retour en images sur une soirée du HCFCED" },
  { src: "/videos/marche-de-noel-2027.mp4", poster: "/videos/marche-de-noel-2027.webp", legende: "Marché de Noël du Haut Conseil, 3, 4 et 5 décembre 2027" },
  { src: "/videos/octobre-rose-2026.mp4", poster: "/videos/octobre-rose-2026.webp", legende: "Journée Octobre rose, ensemble contre le cancer du sein" },
  { src: "/videos/ensemble-contre-les-cancers.mp4", poster: "/videos/ensemble-contre-les-cancers.webp", legende: "Octobre rose : ensemble contre les cancers féminins" },
  { src: "/videos/distinction-ddday.mp4", poster: "/videos/distinction-ddday.webp", legende: "Soirée de distinction DDDAY : Ange Boua lauréate" },
];

/** Questions fréquentes (page Adhérer) : répondent aux recherches courantes sur Google. */
export const FAQ = [
  { q: "Qui peut adhérer ?", r: "Les femmes chefs d'entreprise et porteuses de projet, de tout secteur." },
  { q: "Combien coûte l'adhésion ?", r: "L'adhésion coûte 100 € une seule fois (écharpe, couvre-chef et carte de membre). La contribution est de 20 € par mois, soit 240 € par an, payable en 1, 2, 3 ou 4 fois." },
  { q: "Le réseau est-il réservé à un pays ?", r: "Non. Le réseau est ouvert aux femmes entrepreneures de toute la diaspora, où qu'elles vivent." },
];

/**
 * Annuaire des membres : une fiche par entrepreneure (entreprise, logo, activité, coordonnées professionnelles).
 * Seules des informations professionnelles publiées avec l'accord de chaque membre doivent figurer ici.
 * Les champs vides affichent « à compléter » sur le site.
 */
export type Reseau = { nom: string; libelle: string; url?: string };
export type ActiviteMembre = { nom: string; statut: string; description: string; services: string[]; zone: string; contact: string };
export type FicheMembre = {
  slug: string;
  nom: string;
  photo: string;
  fonction?: string; // rôle au sein du bureau du HCFCED (vient du bureau)
  titre?: string; // accroche : « Fondatrice de … »
  entreprise: string;
  logo?: string;
  secteur: string;
  categorie?: string; // grande famille, pour les filtres de l'annuaire
  ville: string;
  pays: string;
  origine?: string;
  statut?: string; // forme juridique, ancienneté
  resume?: string; // une phrase pour les cartes
  bio?: string[]; // présentation (paragraphes)
  activite: string;
  activites?: ActiviteMembre[];
  services: string[];
  site?: string;
  email?: string;
  telephone?: string;
  whatsapp?: string;
  reseaux?: Reseau[];
  galerie?: string[];
};

/**
 * Annuaire : les 16 entrepreneures de la Vitrine collective 2027 (document public du réseau).
 * Source : src/data/annuaire.json. Les membres du bureau sont reliées par le même identifiant (slug).
 */
export const ANNUAIRE: FicheMembre[] = (annuaireJson as unknown as FicheMembre[]).map((m) => ({
  ...m,
  site: m.site ?? undefined,
  fonction: BUREAU.find((b) => b.slug === m.slug)?.fonction,
}));

/** Partenaires : remplacer les emplacements par les vrais logos dès réception. */
export type Partenaire = { nom: string; logo?: string; site?: string; categorie: "sponsor" | "institutionnel" | "media" | "partenaire" };
export const PARTENAIRES: Partenaire[] = [
  { nom: "Inguewa Défilé", logo: "/img/partenaires/inguewa-defile.webp", categorie: "partenaire" },
  { nom: "Kwinda Events", logo: "/img/partenaires/kwinda-events.webp", categorie: "partenaire" },
  { nom: "NatShow", logo: "/img/partenaires/natshow.webp", categorie: "media" },
  { nom: "LemFi", logo: "/img/partenaires/lemfi.webp", categorie: "partenaire" },
  { nom: "Ange Traiteur & Déco", logo: "/img/partenaires/ange-traiteur-deco.webp", categorie: "partenaire" },
  { nom: "Afrocast", logo: "/img/partenaires/afrocast.webp", categorie: "media" },
  { nom: "GESFI Group", logo: "/img/partenaires/gesfi-group.webp", categorie: "partenaire" },
];

/** Nos activités (inspirées des départements et des statuts) : une ligne chacune. */
export const ACTIVITES = [
  { cle: "formation", titre: "Ateliers et formations", texte: "Gestion, finance, numérique, prise de parole." },
  { cle: "mentorat", titre: "Mentorat", texte: "Une dirigeante expérimentée vous accompagne." },
  { cle: "reseau", titre: "Rencontres et réseautage", texte: "Afterworks, dîners, échanges entre membres." },
  { cle: "projets", titre: "Appui aux projets", texte: "Conseils pour créer, financer et développer." },
  { cle: "international", titre: "Commerce international", texte: "Missions d'affaires et achats groupés." },
  { cle: "visibilite", titre: "Visibilité", texte: "Salons, annuaire et réseaux sociaux du HCFCED." },
] as const;

/** Repères de l'histoire de l'association (sources : déclaration en préfecture, Journal officiel). */
export const HISTOIRE = [
  { date: "19 septembre 2025", titre: "Naissance de l'association", texte: "Déclaration du HCFCED, association loi 1901." },
  { date: "23 septembre 2025", titre: "Publication officielle", texte: "Parution au Journal officiel." },
  { date: "24 janvier 2026", titre: "Rencontre inaugurale", texte: "Les orientations de l'année partagées avec les membres." },
  { date: "27 mars 2026", titre: "Lancement officiel", texte: "Présentation des instances dirigeantes, de la mission et des valeurs." },
  { date: "2027", titre: "Un programme annuel", texte: "Formations, rencontres, gala et marché de Noël tout au long de l'année." },
];

/**
 * Actualités : articles courts, du plus récent au plus ancien.
 * Uniquement des faits vérifiés (événements annoncés, documents officiels).
 */
export type Actualite = { slug: string; titre: string; date: string; resume: string; contenu: string; image?: string };
export const ACTUALITES: Actualite[] = [
  {
    slug: "programme-annuel-2027",
    image: "/img/departements/dept-04.webp",
    titre: "Découvrez le programme 2027",
    date: "2026-12-09",
    resume: "Formations, rencontres, gala et marché de Noël : toute l'année du Haut Conseil.",
    contenu: "Le programme 2027 du HCFCED est en ligne. Au rendez-vous : la fête des vœux le 2 janvier, la galette le 30 janvier, la cérémonie de remise de prix et le gala des femmes entrepreneures le 20 mars, des formations (art floral, développement d'activité, import, vente et communication), un atelier bien-être, le brunch des femmes entrepreneures, une sortie de trois jours en juillet, le Village rose en octobre et le marché de Noël du 3 au 5 décembre. Retrouvez chaque date dans l'agenda et téléchargez le programme complet en PDF.",
  },
  {
    slug: "marche-de-noel-paris-bastille",
    image: "/img/actualites/marche-de-noel.webp",
    titre: "Marché de Noël à Paris Bastille",
    date: "2026-12-03",
    resume: "Du 4 au 6 décembre, les créatrices du réseau vous attendent pour trois jours d'exception.",
    contenu:
      "Mode, beauté, artisanat, gastronomie, décoration et idées cadeaux : venez découvrir le savoir-faire des entrepreneures du réseau. Un moment convivial pour soutenir l'entrepreneuriat féminin avant les fêtes.",
  },
  {
    slug: "presentation-des-voeux-2027",
    image: "/img/actualites/voeux.webp",
    titre: "Fête des vœux le 2 janvier",
    date: "2026-12-03",
    resume: "Une journée de partage, de solidarité et de convivialité à Noisy-le-Grand.",
    contenu: "La présidente, Mme Ange Boua, et le Haut Conseil vous convient à la Fête des vœux 2027, le samedi 2 janvier 2027, de 9 h à 17 h, à Noisy-le-Grand. Dress code : tenue de soirée. Une journée de partage, de solidarité et de convivialité, avec la présentation des projets de l'année.",
  },
  {
    slug: "publication-journal-officiel",
    titre: "Le HCFCED publié au Journal officiel",
    date: "2025-09-23",
    resume: "L'association, déclarée le 19 septembre 2025, est officiellement publiée.",
    contenu:
      "Le Haut Conseil des Femmes Chefs d'Entreprise de la Diaspora a été déclaré le 19 septembre 2025 et publié au Journal officiel du 23 septembre 2025 (annonce n° 2416). Son objet : promouvoir l'entrepreneuriat féminin.",
    image: "/img/galerie/affiche-1-800.webp",
  },
];

/** Réglages modifiables depuis l'administration (valeurs par défaut = contenu intégré). */
export type Reglages = {
  slogan: string;
  email: string;
  telephone: string;
  adresse_rue: string;
  adresse_ville: string;
  reseaux: { nom: string; url: string }[];
  accueil_surtitre: string;
  accueil_titre: string;
  accueil_titre_accent: string;
  accueil_texte: string;
  mot_presidente: string;
  chiffres: { valeur: string; libelle: string }[];
  bandeau: string;
  /** Diaporama de l'accueil (vide = diaporama par défaut) */
  diaporama: VueDiapo[];
  /** Paiements en ligne (liens HelloAsso ou autre plateforme) et règlement intérieur */
  don_lien: string;
  don_lien_5: string;
  adhesion_lien: string;
  cotisation_lien: string;
  adhesion_tarif: string;
  reglement_url: string;
  /** Virement bancaire (saisis dans le tableau de bord, jamais dans le code) */
  virement_titulaire: string;
  virement_iban: string;
  virement_bic: string;
  virement_banque: string;
  reglement_version: string;
};

/** Une vue du diaporama de l'accueil : une photo ou une vidéo plein écran. */
export type VueDiapo = { type: "photo" | "video"; src: string; alt: string; position?: string; poster?: string };

export const DIAPORAMA_DEFAUT: VueDiapo[] = [
  { type: "photo", src: "/img/accueil-groupe.webp", alt: "Les membres du HCFCED réunies, écharpe bleue aux couleurs du réseau", position: "50% 12%" },
  { type: "photo", src: "/img/galerie/soiree-presidente.webp", alt: "La présidente avec une invitée devant le mur des partenaires", position: "50% 18%" },
  { type: "video", src: "/videos/accueil-membres.mp4", poster: "/videos/accueil-membres.webp", alt: "Les membres du HCFCED en soirée", position: "50% 30%" },
  { type: "photo", src: "/img/groupe-qui-sommes-nous.webp", alt: "Femmes leaders du HCFCED : leadership, engagement, impact", position: "50% 30%" },
  { type: "photo", src: "/img/galerie/soiree-membre-2.webp", alt: "Une entrepreneure du réseau lors d'une soirée", position: "50% 15%" },
  { type: "photo", src: "/img/galerie/soiree-membre-1.webp", alt: "Moment de convivialité lors d'une rencontre", position: "50% 20%" },
];

/** Règlement intérieur : charte de comportement du HCFCED (12 principes). */
export const CHARTE: { titre: string; texte: string; retenir: string }[] = [
  { titre: "Respect et bienveillance", texte: "Chaque femme s'engage à respecter les autres membres, leurs histoires, leurs opinions, leurs différences, leurs croyances, leurs choix de vie et leurs limites personnelles.", retenir: "Les échanges doivent se faire avec écoute, douceur et considération, même en cas de désaccord." },
  { titre: "Confidentialité", texte: "Ce qui est partagé dans le cadre de l'association reste dans l'association.", retenir: "Chaque membre s'engage à ne pas répéter à l'extérieur les informations personnelles ou les confidences d'une autre femme, sauf en cas de danger grave." },
  { titre: "Écoute sans jugement", texte: "L'association est un espace où chacune peut s'exprimer librement, sans peur d'être critiquée, humiliée ou jugée.", retenir: "Chaque membre s'engage à écouter avec attention, à éviter les interruptions et à ne pas imposer son avis aux autres." },
  { titre: "Solidarité et entraide", texte: "L'association encourage le soutien mutuel entre femmes.", retenir: "Chaque membre est invitée à contribuer à un climat d'encouragement, de coopération et d'entraide, dans la mesure de ses possibilités." },
  { titre: "Non-discrimination", texte: "Aucune forme de discrimination ne sera acceptée, qu'elle soit liée à l'origine, la couleur de peau, la religion, l'âge, le handicap, la situation familiale, sociale, financière, l'orientation sexuelle, l'apparence physique ou toute autre différence.", retenir: "Chaque femme doit pouvoir se sentir accueillie, respectée et à sa place." },
  { titre: "Communication respectueuse", texte: "Les paroles blessantes, moqueries, insultes, menaces, humiliations, agressivité, harcèlement ou comportements intimidants ne sont pas acceptés.", retenir: "En cas de tension ou de conflit, les membres sont encouragées à communiquer calmement et à demander l'aide d'une responsable si nécessaire." },
  { titre: "Respect des limites personnelles", texte: "Chaque membre a le droit de participer à son rythme, de dire non, de ne pas répondre à une question ou de ne pas partager une expérience personnelle.", retenir: "Aucune pression ne doit être exercée sur une autre femme pour parler, participer ou se confier." },
  { titre: "Participation responsable", texte: "Chaque membre s'engage à participer aux activités avec sérieux, ponctualité et respect du cadre proposé.", retenir: "Si une personne ne peut pas assister à une activité prévue, elle est encouragée à prévenir l'association dès que possible." },
  { titre: "Utilisation des réseaux sociaux", texte: "Aucune photo, vidéo, témoignage ou information concernant une autre membre ne doit être publié sur les réseaux sociaux sans son accord clair et explicite.", retenir: "L'image et la vie privée de chaque femme doivent être protégées en toutes circonstances." },
  { titre: "Gestion des désaccords", texte: "Les désaccords peuvent exister, mais ils doivent être exprimés avec respect.", retenir: "En cas de conflit, l'association privilégiera le dialogue, la médiation et la recherche d'une solution juste et apaisée." },
  { titre: "Sécurité et protection", texte: "Toute situation de violence, d'abus, de harcèlement ou de danger doit être signalée à une responsable de l'association.", retenir: "L'association s'engage à prendre au sérieux toute parole de souffrance ou de mise en danger." },
  { titre: "Engagement personnel", texte: "Chaque membre est responsable de son comportement et de l'impact de ses paroles ou de ses actes sur les autres.", retenir: "En cas de non-respect répété ou grave de cette charte, l'association pourra prendre des mesures allant jusqu'à l'exclusion temporaire ou définitive." },
];
