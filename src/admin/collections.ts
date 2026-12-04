import type { Role } from "./lib";

export type Champ = {
  nom: string;
  label: string;
  type: "texte" | "texte_long" | "date" | "booleen" | "entier" | "image" | "images" | "activites" | "reseaux" | "url" | "email" | "tel" | "choix" | "liste" | "slug" | "ref";
  requis?: boolean;
  max?: number;
  aide?: string;
  options?: [string, string][];
  ref?: { table: string; label: string };
  source?: string; // pour « slug » : champ à partir duquel l'identifiant est proposé
  defaut?: unknown;
  section?: string; // titre de partie affiché avant ce champ dans le formulaire
};

export type Collection = {
  id: string;
  table: string;
  titre: string;
  description: string;
  roles: Role[];
  ordre: { col: string; asc: boolean };
  libelle: string; // colonne principale affichée
  detail?: string; // colonne secondaire
  vignette?: string; // colonne image
  champs: Champ[];
};

const CONTENUS: Role[] = ["super_admin", "bureau", "communication"];
const publie: Champ = { nom: "publie", label: "Visible sur le site", type: "booleen", defaut: true };
const ordre: Champ = { nom: "ordre", label: "Ordre d'affichage", type: "entier", defaut: 100, aide: "Plus petit = affiché en premier." };

export const COLLECTIONS: Collection[] = [
  {
    id: "bureau",
    table: "membres_bureau",
    titre: "Bureau",
    description: "Membres du bureau exécutif (page À propos et accueil).",
    roles: CONTENUS,
    ordre: { col: "ordre", asc: true },
    libelle: "nom",
    detail: "fonction",
    vignette: "photo_url",
    champs: [
      { nom: "nom", label: "Nom complet", type: "texte", requis: true, max: 120 },
      { nom: "slug", label: "Identifiant", type: "slug", source: "nom", requis: true, aide: "Sert à relier la fiche de l'annuaire. Ne pas changer ensuite." },
      { nom: "fonction", label: "Fonction", type: "texte", requis: true, max: 300 },
      { nom: "photo_url", label: "Photo (buste)", type: "image" },
      { nom: "biographie", label: "Biographie", type: "texte_long", max: 2000 },
      ordre,
      publie,
    ],
  },
  {
    id: "annuaire",
    table: "annuaire_membres",
    titre: "Annuaire",
    description: "Fiches entreprises des membres. Publication seulement avec l'accord écrit de la membre.",
    roles: ["super_admin", "bureau", "communication", "secretariat"],
    ordre: { col: "ordre", asc: true },
    libelle: "nom",
    detail: "entreprise",
    vignette: "photo_url",
    champs: [
      { nom: "nom", label: "Nom complet", type: "texte", requis: true, max: 120, section: "Fiche" },
      { nom: "slug", label: "Identifiant", type: "slug", source: "nom", requis: true, aide: "Pour un membre du bureau : le même identifiant que dans « Bureau »." },
      { nom: "photo_url", label: "Portrait", type: "image", section: "Identité" },
      { nom: "titre", label: "Titre (accroche)", type: "texte", max: 200, aide: "Ex. : Fondatrice de SublimCake" },
      { nom: "entreprise", label: "Entreprise(s)", type: "texte", max: 160, aide: "Plusieurs marques : séparez par « · »" },
      { nom: "logo_url", label: "Logo de l'entreprise", type: "image" },
      { nom: "secteur", label: "Secteur", type: "texte", max: 80, aide: "Ex. : Pâtisserie événementielle" },
      {
        nom: "categorie",
        label: "Domaine (filtre de l'annuaire)",
        type: "choix",
        options: [
          ["Restauration & alimentation", "Restauration & alimentation"], ["Beauté & bien-être", "Beauté & bien-être"], ["Mode & beauté", "Mode & beauté"],
          ["Événementiel", "Événementiel"], ["Commerce & distribution", "Commerce & distribution"], ["Conseil & services", "Conseil & services"],
          ["Voyage", "Voyage"], ["Associatif", "Associatif"],
        ],
      },
      { nom: "ville", label: "Ville", type: "texte", max: 80 },
      { nom: "pays", label: "Région / pays", type: "texte", max: 80 },
      { nom: "origine", label: "Origine", type: "texte", max: 120, aide: "Ex. : Ivoirienne" },
      { nom: "statut", label: "Statut et ancienneté", type: "texte", max: 200, aide: "Ex. : Micro-entreprise · Depuis 2019" },
      { nom: "resume", section: "Présentation et activités", label: "Résumé (carte de l'annuaire)", type: "texte_long", max: 400, aide: "Une ou deux phrases." },
      { nom: "bio", label: "Présentation (page de la membre)", type: "texte_long", max: 5000, aide: "Laissez une ligne vide entre deux paragraphes." },
      { nom: "activites", label: "Activités", type: "activites", aide: "Une fiche par activité ou par marque (8 maximum)." },
      { nom: "services", label: "Produits et services (recherche)", type: "liste", aide: "Un par ligne. Servent à la recherche de l'annuaire." },
      { nom: "galerie", label: "Photos (réalisations, produits)", type: "images", section: "Photos" },
      { nom: "telephone_pro", label: "Téléphone", type: "tel", section: "Contact" },
      { nom: "whatsapp", label: "WhatsApp", type: "tel" },
      { nom: "email_pro", label: "E-mail", type: "email" },
      { nom: "site_url", label: "Site web", type: "url" },
      { nom: "reseaux", label: "Réseaux sociaux", type: "reseaux" },
      { nom: "consentement", label: "Accord écrit de la membre pour publier sa fiche", type: "booleen", defaut: false, section: "Publication" },
      ordre,
      { ...publie, defaut: false, aide: "Impossible sans l'accord de la membre." },
    ],
  },
  {
    id: "departements",
    table: "departements",
    titre: "Départements",
    description: "Les pôles d'action et leur page. L'équipe (responsable, adjointes, membres) se gère dans « Équipes des départements ».",
    roles: CONTENUS,
    ordre: { col: "numero", asc: true },
    libelle: "titre",
    detail: "numero",
    champs: [
      { nom: "numero", label: "Numéro (2 chiffres)", type: "texte", requis: true, max: 2 },
      { nom: "titre", label: "Titre", type: "texte", requis: true, max: 160 },
      { nom: "slug", label: "Identifiant (adresse de la page)", type: "slug", source: "titre", requis: true, aide: "Ex. : 02-partenariats-sponsors. Éviter de le changer une fois publié." },
      { nom: "description", label: "Résumé (une phrase)", type: "texte_long", requis: true, max: 1000 },
      { nom: "mission", label: "Mission détaillée", type: "texte_long", max: 3000 },
      { nom: "actions", label: "Actions et projets", type: "liste", aide: "Une action par ligne (15 maximum)." },
      { nom: "image_url", label: "Image du département", type: "image" },
      { nom: "email_contact", label: "E-mail de contact du département", type: "email" },
      {
        nom: "couleur",
        label: "Couleur",
        type: "choix",
        defaut: "var(--green)",
        options: [["var(--green)", "Vert"], ["var(--magenta)", "Magenta"], ["var(--yellow)", "Jaune"], ["var(--blue-light)", "Bleu clair"]],
      },
      publie,
    ],
  },
  {
    id: "evenements",
    table: "evenements",
    titre: "Événements",
    description: "Agenda public : les événements passés passent automatiquement dans « Événements passés ».",
    roles: CONTENUS,
    ordre: { col: "debut", asc: false },
    libelle: "titre",
    detail: "debut",
    vignette: "image_url",
    champs: [
      { nom: "titre", label: "Titre", type: "texte", requis: true, max: 160 },
      { nom: "slug", label: "Identifiant (adresse de la page)", type: "slug", source: "titre", requis: true, aide: "Ex. : marche-de-noel-2026. Ajoutez l'année pour les événements qui reviennent." },
      { nom: "debut", label: "Date de début", type: "date", requis: true, section: "Date et lieu" },
      { nom: "fin", label: "Date de fin", type: "date", requis: true, aide: "Identique au début pour un événement d'une journée." },
      { nom: "horaires", label: "Horaires", type: "texte", max: 120, aide: "Ex. : 14 h – 20 h" },
      { nom: "lieu", label: "Lieu (court)", type: "texte", max: 200, aide: "Ex. : Paris Bastille" },
      { nom: "adresse", label: "Adresse complète", type: "texte", max: 300, aide: "Affiche un lien « Itinéraire »." },
      { nom: "tarif", label: "Tarif", type: "texte", max: 120, aide: "Ex. : Entrée libre, 15 €…" },
      { nom: "lien_inscription", label: "Lien d'inscription ou de billetterie", type: "url" },
      { nom: "description", section: "Textes", label: "Résumé (cartes de l'agenda)", type: "texte_long", requis: true, max: 2000 },
      { nom: "contenu", label: "Description complète (page de l'événement)", type: "texte_long", max: 6000 },
      { nom: "image_url", label: "Affiche ou photo principale", type: "image", section: "Images" },
      { nom: "photos", label: "Photos de l'événement", type: "images", aide: "Ajoutez les photos après l'événement : elles forment la galerie de la page." },
      publie,
    ],
  },
  {
    id: "actualites",
    table: "actualites",
    titre: "Actualités",
    description: "Articles de la page Actualités. Un nouvel article est en brouillon tant qu'il n'est pas rendu visible.",
    roles: CONTENUS,
    ordre: { col: "date_pub", asc: false },
    libelle: "titre",
    detail: "date_pub",
    vignette: "image_url",
    champs: [
      { nom: "titre", label: "Titre", type: "texte", requis: true, max: 160 },
      { nom: "slug", label: "Identifiant (adresse)", type: "slug", source: "titre", requis: true },
      { nom: "date_pub", label: "Date de publication", type: "date", requis: true },
      { nom: "resume", label: "Résumé (1 à 2 phrases)", type: "texte_long", requis: true, max: 300 },
      { nom: "contenu", label: "Texte complet", type: "texte_long", requis: true, max: 6000 },
      { nom: "image_url", label: "Image", type: "image" },
      { ...publie, defaut: false },
    ],
  },
  {
    id: "galerie",
    table: "galerie",
    titre: "Galerie",
    description: "Photos de la page Galerie.",
    roles: CONTENUS,
    ordre: { col: "ordre", asc: true },
    libelle: "legende",
    vignette: "image_url",
    champs: [
      { nom: "image_url", label: "Photo", type: "image", requis: true },
      { nom: "legende", label: "Légende", type: "texte", requis: true, max: 300 },
      ordre,
      publie,
    ],
  },
  {
    id: "partenaires",
    table: "partenaires",
    titre: "Partenaires",
    description: "Logos affichés sur l'accueil et la page Partenaires. Avec l'accord de chaque partenaire.",
    roles: CONTENUS,
    ordre: { col: "ordre", asc: true },
    libelle: "nom",
    detail: "categorie",
    vignette: "logo_url",
    champs: [
      { nom: "nom", label: "Nom", type: "texte", requis: true, max: 120 },
      { nom: "logo_url", label: "Logo", type: "image" },
      { nom: "site_url", label: "Site web", type: "url" },
      {
        nom: "categorie",
        label: "Catégorie",
        type: "choix",
        defaut: "partenaire",
        options: [["partenaire", "Partenaire"], ["sponsor", "Sponsor"], ["institutionnel", "Institutionnel"], ["media", "Média"]],
      },
      ordre,
      publie,
    ],
  },
  {
    id: "activites",
    table: "activites",
    titre: "Activités",
    description: "Cartes de la page Nos activités (et ligne d'activités de l'accueil).",
    roles: CONTENUS,
    ordre: { col: "ordre", asc: true },
    libelle: "titre",
    detail: "texte",
    vignette: "image_url",
    champs: [
      { nom: "titre", label: "Titre", type: "texte", requis: true, max: 120 },
      { nom: "cle", label: "Identifiant", type: "slug", source: "titre", requis: true, aide: "Choisit aussi l'icône : formation, mentorat, reseau, projets, international, visibilite." },
      { nom: "texte", label: "Texte (une ligne)", type: "texte", requis: true, max: 400 },
      { nom: "image_url", label: "Image", type: "image" },
      ordre,
      publie,
    ],
  },
  {
    id: "faq",
    table: "faq",
    titre: "Questions fréquentes",
    description: "Questions de la page Adhérer.",
    roles: CONTENUS,
    ordre: { col: "ordre", asc: true },
    libelle: "question",
    detail: "reponse",
    champs: [
      { nom: "question", label: "Question", type: "texte", requis: true, max: 200 },
      { nom: "reponse", label: "Réponse", type: "texte_long", requis: true, max: 1500 },
      ordre,
      publie,
    ],
  },
];
