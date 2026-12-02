import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Placeholder from "./pages/Placeholder";
import MentionsLegales from "./pages/MentionsLegales";

const PAGES: { path: string; title: string; intro: string }[] = [
  { path: "/le-hcfced", title: "Le HCFCED", intro: "Histoire, vision, mission, valeurs et gouvernance du Haut Conseil." },
  { path: "/bureau", title: "Le bureau", intro: "Les membres du bureau, leurs fonctions et leurs parcours, dans une galerie 3D." },
  { path: "/departements", title: "Les départements", intro: "Les six départements, leurs responsables, objectifs et projets." },
  { path: "/evenements", title: "Événements", intro: "L'agenda des rencontres à venir et les comptes rendus des événements passés." },
  { path: "/galerie", title: "Galerie", intro: "Photos et vidéos des événements du HCFCED." },
  { path: "/adherer", title: "Adhérer", intro: "Conditions, avantages et formulaire d'adhésion sécurisé." },
  { path: "/partenaires", title: "Partenaires", intro: "Les partenaires du HCFCED et comment le devenir." },
  { path: "/contact", title: "Contact", intro: "Écrire au HCFCED : adhésion, partenariat, presse, événements." },
  { path: "/confidentialite", title: "Politique de confidentialité", intro: "Données collectées, finalités, durées de conservation et droits." },
];

export default function App() {
  const { pathname } = useLocation();
  // Accolades obligatoires : dans les navigateurs récents, scrollTo renvoie une promesse,
  // que React prendrait pour une fonction de nettoyage (cause du blocage au changement de page).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/mentions-legales" element={<MentionsLegales />} />
        {PAGES.map((p) => (
          <Route key={p.path} path={p.path} element={<Placeholder title={p.title} intro={p.intro} />} />
        ))}
        <Route path="*" element={<Placeholder title="Page introuvable" intro="Cette page n'existe pas ou a été déplacée." />} />
      </Routes>
    </Layout>
  );
}
