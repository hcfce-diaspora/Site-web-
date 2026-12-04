import { useCallback, useEffect, useState } from "react";
import { Navigate, NavLink, Route, Routes, useParams } from "react-router-dom";
import type { Utilisatrice } from "./Auth";
import { COLLECTIONS } from "./collections";
import Collection from "./Collection";
import { client, DROITS, ROLES } from "./lib";
import I from "./Icones";
import Tableau from "./pages/Tableau";
import Parametres from "./pages/Parametres";
import Demandes from "./pages/Demandes";
import Messages from "./pages/Messages";
import Medias from "./pages/Medias";
import Comptes from "./pages/Comptes";
import Journal from "./pages/Journal";
import MonCompte from "./pages/MonCompte";
import Equipes from "./pages/Equipes";

type Notif = { id: number; texte: string; ok: boolean };

/** Cadre de l'administration : menu selon le rôle, notifications, routes. */
export default function Shell({ user, deconnexion }: { user: Utilisatrice; deconnexion: () => void }) {
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [menu, setMenu] = useState(false);
  const notifier = useCallback((texte: string, ok = true) => {
    const id = Date.now() + Math.random();
    setNotifs((n) => [...n, { id, texte, ok }]);
    window.setTimeout(() => setNotifs((n) => n.filter((x) => x.id !== id)), ok ? 3500 : 7000);
  }, []);

  const peut = (r: keyof typeof DROITS) => DROITS[r].includes(user.role);
  const collections = COLLECTIONS.filter((c) => c.roles.includes(user.role));

  // Compteurs du menu (demandes et messages à traiter), rafraîchis chaque minute
  const [compteurs, setCompteurs] = useState({ demandes: 0, messages: 0 });
  useEffect(() => {
    if (!peut("adhesions")) return;
    const lire = async () => {
      const sb = await client();
      const [d, m] = await Promise.all([
        sb.from("demandes_adhesion").select("id", { count: "exact", head: true }).eq("statut", "nouvelle"),
        sb.from("messages_contact").select("id", { count: "exact", head: true }).eq("traite", false),
      ]);
      setCompteurs({ demandes: d.count ?? 0, messages: m.count ?? 0 });
    };
    void lire();
    const t = window.setInterval(lire, 60000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lien = (to: string, icone: string, libelle: string, badge?: number, end?: boolean) => (
    <NavLink to={to} end={end}>
      <I n={icone} />
      <span>{libelle}</span>
      {badge ? <em className="a-badge">{badge}</em> : null}
    </NavLink>
  );
  const initiales = user.nom.split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="a-app">
      <aside className={menu ? "a-menu ouvert" : "a-menu"}>
        <div className="a-marque">
          <img src="/logo-hcfce-sm.webp" alt="" width="46" height="40" />
          <span>
            <strong>HCFCED</strong>
            <small>Administration</small>
          </span>
        </div>
        <nav onClick={() => setMenu(false)}>
          {lien("/", "accueil", "Tableau de bord", 0, true)}
          {peut("adhesions") && (
            <>
              <p className="a-menu-titre">Suivi</p>
              {lien("/adhesions", "adhesion", "Demandes d'adhésion", compteurs.demandes)}
              {lien("/messages", "message", "Messages", compteurs.messages)}
            </>
          )}
          <p className="a-menu-titre">Contenus du site</p>
          {peut("contenus") && lien("/reglages", "reglages", "Réglages du site")}
          {collections.map((c) => <span key={c.id}>{lien(`/contenus/${c.id}`, c.id, c.titre)}</span>)}
          {peut("contenus") && lien("/equipes", "equipes", "Équipes des départements")}
          {peut("contenus") && lien("/medias", "medias", "Médiathèque")}
          {peut("comptes") && (
            <>
              <p className="a-menu-titre">Sécurité</p>
              {lien("/comptes", "comptes", "Comptes et rôles")}
              {lien("/journal", "journal", "Journal des actions")}
            </>
          )}
        </nav>
        <div className="a-moi">
          <NavLink to="/compte" className="a-moi-lien" onClick={() => setMenu(false)}>
            <span className="a-avatar-rond" aria-hidden="true">{initiales}</span>
            <span>
              <strong>{user.nom}</strong>
              <small>{ROLES[user.role]}</small>
            </span>
          </NavLink>
          <div className="a-moi-actions">
            <a href="/" target="_blank" rel="noopener" className="a-btn a-petit"><I n="externe" /> Le site</a>
            <button className="a-btn a-petit" onClick={deconnexion}><I n="sortie" /> Quitter</button>
          </div>
        </div>
      </aside>
      <button className="a-burger" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}>☰</button>
      {menu && <div className="a-voile" onClick={() => setMenu(false)} aria-hidden="true" />}

      <main className="a-contenu">
        <Routes>
          <Route path="/" element={<Tableau role={user.role} nom={user.nom} />} />
          {peut("adhesions") && <Route path="/adhesions" element={<Demandes role={user.role} notifier={notifier} />} />}
          {peut("adhesions") && <Route path="/messages" element={<Messages role={user.role} notifier={notifier} />} />}
          {peut("contenus") && <Route path="/reglages" element={<Parametres notifier={notifier} />} />}
          {peut("contenus") && <Route path="/equipes" element={<Equipes notifier={notifier} />} />}
          {peut("contenus") && <Route path="/medias" element={<Medias notifier={notifier} />} />}
          <Route path="/contenus/:id" element={<ContenuRoute role={user.role} notifier={notifier} />} />
          {peut("comptes") && <Route path="/comptes" element={<Comptes moi={user.id} notifier={notifier} />} />}
          {peut("comptes") && <Route path="/journal" element={<Journal notifier={notifier} />} />}
          <Route path="/compte" element={<MonCompte nom={user.nom} email={user.email} role={user.role} notifier={notifier} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <div className="a-notifs" aria-live="polite">
        {notifs.map((n) => (
          <p key={n.id} className={n.ok ? "a-notif" : "a-notif erreur"} role={n.ok ? "status" : "alert"}>
            <I n={n.ok ? "ok" : "alerte"} />
            {n.texte}
          </p>
        ))}
      </div>
    </div>
  );
}

function ContenuRoute({ role, notifier }: { role: Utilisatrice["role"]; notifier: (m: string, ok?: boolean) => void }) {
  const { id } = useParams();
  const def = COLLECTIONS.find((c) => c.id === id && c.roles.includes(role));
  return def ? <Collection def={def} notifier={notifier} /> : <Navigate to="/" replace />;
}
