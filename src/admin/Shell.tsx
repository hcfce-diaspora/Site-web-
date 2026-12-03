import { useCallback, useState } from "react";
import { Navigate, NavLink, Route, Routes, useParams } from "react-router-dom";
import type { Utilisatrice } from "./Auth";
import { COLLECTIONS } from "./collections";
import Collection from "./Collection";
import { DROITS, ROLES } from "./lib";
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

  return (
    <div className="a-app">
      <aside className={menu ? "a-menu ouvert" : "a-menu"}>
        <div className="a-marque">
          <img src="/logo-hcfce-sm.webp" alt="" width="46" height="40" />
          <span>Administration</span>
        </div>
        <nav onClick={() => setMenu(false)}>
          <NavLink to="/" end>Tableau de bord</NavLink>
          {peut("adhesions") && (
            <>
              <p className="a-menu-titre">Suivi</p>
              <NavLink to="/adhesions">Demandes d'adhésion</NavLink>
              <NavLink to="/messages">Messages</NavLink>
            </>
          )}
          <p className="a-menu-titre">Contenus du site</p>
          {peut("contenus") && <NavLink to="/reglages">Réglages du site</NavLink>}
          {collections.map((c) => (
            <NavLink key={c.id} to={`/contenus/${c.id}`}>{c.titre}</NavLink>
          ))}
          {peut("contenus") && <NavLink to="/equipes">Équipes des départements</NavLink>}
          {peut("contenus") && <NavLink to="/medias">Médiathèque</NavLink>}
          {peut("comptes") && (
            <>
              <p className="a-menu-titre">Sécurité</p>
              <NavLink to="/comptes">Comptes et rôles</NavLink>
              <NavLink to="/journal">Journal des actions</NavLink>
            </>
          )}
        </nav>
        <div className="a-moi">
          <NavLink to="/compte" onClick={() => setMenu(false)}>
            <strong>{user.nom}</strong>
            <span>{ROLES[user.role]}</span>
          </NavLink>
          <button className="a-btn a-petit" onClick={deconnexion}>Se déconnecter</button>
        </div>
      </aside>
      <button className="a-burger" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}>☰</button>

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
          <p key={n.id} className={n.ok ? "a-notif" : "a-notif erreur"} role={n.ok ? "status" : "alert"}>{n.texte}</p>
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
