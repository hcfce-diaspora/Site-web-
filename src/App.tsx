import { lazy, Suspense, useEffect, useRef } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import { useReveal } from "./hooks/useReveal";

// Les pages intérieures sont chargées à la demande : l'accueil reste léger.
const LeHcfced = lazy(() => import("./pages/LeHcfced"));
const Bureau = lazy(() => import("./pages/Bureau"));
const Departements = lazy(() => import("./pages/Departements"));
const Evenements = lazy(() => import("./pages/Evenements"));
const Galerie = lazy(() => import("./pages/Galerie"));
const Adherer = lazy(() => import("./pages/Adherer"));
const Partenaires = lazy(() => import("./pages/Partenaires"));
const Contact = lazy(() => import("./pages/Contact"));
const MentionsLegales = lazy(() => import("./pages/MentionsLegales"));
const Confidentialite = lazy(() => import("./pages/Confidentialite"));
const Placeholder = lazy(() => import("./pages/Placeholder"));

/** Enveloppe des pages intérieures : animations d'apparition au défilement. */
function Inner({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  return <PageShell key={pathname}>{children}</PageShell>;
}
function PageShell({ children }: { children: React.ReactNode }) {
  const ref = useRevealRef();
  return <div ref={ref} className="inner">{children}</div>;
}
function useRevealRef() {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref);
  return ref;
}

export default function App() {
  const { pathname } = useLocation();
  // Accolades obligatoires : dans les navigateurs récents, scrollTo renvoie une promesse,
  // que React prendrait pour une fonction de nettoyage (cause du blocage au changement de page).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const page = (el: React.ReactNode) => <Inner>{el}</Inner>;
  return (
    <Layout>
      <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/le-hcfced" element={page(<LeHcfced />)} />
          <Route path="/bureau" element={page(<Bureau />)} />
          <Route path="/departements" element={page(<Departements />)} />
          <Route path="/evenements" element={page(<Evenements />)} />
          <Route path="/galerie" element={page(<Galerie />)} />
          <Route path="/adherer" element={page(<Adherer />)} />
          <Route path="/partenaires" element={page(<Partenaires />)} />
          <Route path="/contact" element={page(<Contact />)} />
          <Route path="/mentions-legales" element={page(<MentionsLegales />)} />
          <Route path="/confidentialite" element={page(<Confidentialite />)} />
          <Route path="*" element={page(<Placeholder title="Page introuvable" intro="Cette page n'existe pas ou a été déplacée." />)} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
