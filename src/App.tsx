import { Suspense, useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import { useReveal } from "./hooks/useReveal";
import { lazyPage, prefetchPages } from "./lib/lazyPage";
import ErrorBoundary from "./components/ErrorBoundary";
import Head from "./components/Head";

// Les pages intérieures sont chargées à la demande : l'accueil reste léger.
const APropos = lazyPage(() => import("./pages/APropos"));
const Activites = lazyPage(() => import("./pages/Activites"));
const Actualites = lazyPage(() => import("./pages/Actualites"));
const Membres = lazyPage(() => import("./pages/Membres"));
const Membre = lazyPage(() => import("./pages/Membre"));
const Departements = lazyPage(() => import("./pages/Departements"));
const Departement = lazyPage(() => import("./pages/Departement"));
const Evenements = lazyPage(() => import("./pages/Evenements"));
const Evenement = lazyPage(() => import("./pages/Evenement"));
const Galerie = lazyPage(() => import("./pages/Galerie"));
const Adherer = lazyPage(() => import("./pages/Adherer"));
const Don = lazyPage(() => import("./pages/Don"));
const Partenaires = lazyPage(() => import("./pages/Partenaires"));
const Contact = lazyPage(() => import("./pages/Contact"));
const MentionsLegales = lazyPage(() => import("./pages/MentionsLegales"));
const Confidentialite = lazyPage(() => import("./pages/Confidentialite"));
const Placeholder = lazyPage(() => import("./pages/Placeholder"));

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
  const { pathname, hash } = useLocation();
  // Accolades obligatoires : dans les navigateurs récents, scrollTo renvoie une promesse,
  // que React prendrait pour une fonction de nettoyage (cause du blocage au changement de page).
  // Avec une ancre de section (#bureau), on descend jusqu'à elle une fois la page affichée.
  useEffect(() => {
    if (hash && pathname !== "/membres") {
      let n = 0;
      const t = window.setInterval(() => {
        const el = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (el || ++n > 20) {
          window.clearInterval(t);
          el?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
      return () => window.clearInterval(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  useEffect(() => {
    prefetchPages();
  }, []);
  const page = (el: React.ReactNode) => <Inner>{el}</Inner>;
  return (
    <Layout>
      <Head />
      <ErrorBoundary resetKey={pathname}>
      <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/a-propos" element={page(<APropos />)} />
          <Route path="/le-hcfced" element={<Navigate to="/a-propos" replace />} />
          <Route path="/activites" element={page(<Activites />)} />
          <Route path="/actualites" element={page(<Actualites />)} />
          <Route path="/bureau" element={<Navigate to="/a-propos#bureau" replace />} />
          <Route path="/membres" element={page(<Membres />)} />
          <Route path="/membres/:slug" element={page(<Membre />)} />
          <Route path="/departements" element={page(<Departements />)} />
          <Route path="/departements/:slug" element={page(<Departement />)} />
          <Route path="/evenements" element={page(<Evenements />)} />
          <Route path="/evenements/:slug" element={page(<Evenement />)} />
          <Route path="/galerie" element={page(<Galerie />)} />
          <Route path="/adherer" element={page(<Adherer />)} />
          <Route path="/faire-un-don" element={page(<Don />)} />
          <Route path="/partenaires" element={page(<Partenaires />)} />
          <Route path="/contact" element={page(<Contact />)} />
          <Route path="/mentions-legales" element={page(<MentionsLegales />)} />
          <Route path="/confidentialite" element={page(<Confidentialite />)} />
          <Route path="*" element={page(<Placeholder title="Page introuvable" intro="Cette page n'existe pas ou a été déplacée." />)} />
        </Routes>
      </Suspense>
      </ErrorBoundary>
    </Layout>
  );
}
