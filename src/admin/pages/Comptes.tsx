import { useEffect, useState, type FormEvent } from "react";
import { client, dateHeure, erreurLisible, ROLES, type Role } from "../lib";

type C = { user_id: string; email: string; nom: string; role: Role; created_at: string; derniere_connexion: string | null };

const DESCRIPTIFS: Record<Role, string> = {
  super_admin: "Tout, y compris les comptes, le journal et les suppressions.",
  bureau: "Contenus du site, adhésions et messages.",
  secretariat: "Adhésions, messages et annuaire.",
  communication: "Contenus du site (actualités, événements, galerie, partenaires…).",
};

/** Comptes et rôles : réservé à la super administratrice. */
export default function Comptes({ moi, notifier }: { moi: string; notifier: (m: string, ok?: boolean) => void }) {
  const [comptes, setComptes] = useState<C[]>([]);
  const [email, setEmail] = useState("");
  const [nom, setNom] = useState("");
  const [role, setRole] = useState<Role>("communication");
  const [occupe, setOccupe] = useState(false);
  const [sansFonction, setSansFonction] = useState(false);

  async function charger() {
    const { data, error } = await (await client()).rpc("admin_comptes");
    if (error) notifier(erreurLisible(error), false);
    setComptes((data as C[]) ?? []);
  }
  useEffect(() => {
    void charger();
  }, []);

  async function appeler(corps: Record<string, string>) {
    const sb = await client();
    const { data, error } = await sb.functions.invoke("gerer-comptes", { body: corps });
    if (error) {
      const reponse = (error as { context?: Response }).context;
      // Fonction pas encore installée chez Supabase (404) ou injoignable : on explique la marche à suivre
      if (!reponse || reponse.status === 404) {
        setSansFonction(true);
        throw new Error("La fonction « gerer-comptes » n'est pas encore installée dans Supabase (voir l'encadré).");
      }
      const detail = (await reponse.json().catch(() => null)) as { erreur?: string } | null;
      throw new Error(detail?.erreur ?? error.message);
    }
    return data as { message: string };
  }

  async function attribuer(e: FormEvent) {
    e.preventDefault();
    setOccupe(true);
    try {
      const r = await appeler({ action: "inviter", email, nom, role, redirection: `${location.origin}/admin` });
      notifier(r.message);
      setEmail("");
      setNom("");
      void charger();
    } catch (err) {
      notifier(erreurLisible(err), false);
    }
    setOccupe(false);
  }

  async function reinitialiser2fa(c: C) {
    if (!window.confirm(`Réinitialiser la double authentification de ${c.nom} ? (téléphone perdu ou changé)`)) return;
    try {
      notifier((await appeler({ action: "reinitialiser_2fa", user_id: c.user_id })).message);
    } catch (err) {
      notifier(erreurLisible(err), false);
    }
  }

  async function changer(c: C, r: Role) {
    const { error } = await (await client()).rpc("admin_attribuer_role", { p_email: c.email, p_nom: c.nom, p_role: r });
    if (error) return notifier(erreurLisible(error), false);
    notifier("Rôle modifié.");
    void charger();
  }
  async function retirer(c: C) {
    if (!window.confirm(`Retirer l'accès de ${c.nom} (${c.email}) ?`)) return;
    const { error } = await (await client()).rpc("admin_retirer_acces", { p_user: c.user_id });
    if (error) return notifier(erreurLisible(error), false);
    notifier("Accès retiré.");
    void charger();
  }

  return (
    <section>
      <header className="a-entete">
        <div>
          <h1>Comptes et rôles</h1>
          <p className="a-aide">Chaque compte doit activer la double authentification à sa première connexion.</p>
        </div>
      </header>

      <div className="a-carte">
        <h2>Créer un compte</h2>
        <p className="a-aide">La personne reçoit un e-mail d'invitation pour choisir son mot de passe, puis active sa double authentification à la première connexion.</p>
        <form className="a-ligne" onSubmit={attribuer}>
          <input type="email" required placeholder="Adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Adresse e-mail" />
          <input required placeholder="Nom" minLength={2} maxLength={120} value={nom} onChange={(e) => setNom(e.target.value)} aria-label="Nom" />
          <select value={role} onChange={(e) => setRole(e.target.value as Role)} aria-label="Rôle">
            {Object.entries(ROLES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <button className="a-btn a-btn-plein" disabled={occupe}>{occupe ? "Envoi…" : "Inviter"}</button>
        </form>
        {sansFonction && (
          <p className="a-alerte">
            Installez d'abord la fonction « gerer-comptes » dans Supabase (Edge Functions). En attendant : invitez la personne depuis
            Supabase › Authentication › Users › « Invite user », puis revenez ici avec la même adresse pour lui donner son rôle.
          </p>
        )}
        <ul className="a-roles">
          {Object.entries(DESCRIPTIFS).map(([k, d]) => <li key={k}><strong>{ROLES[k as Role]}</strong> : {d}</li>)}
        </ul>
      </div>

      <ul className="a-liste">
        {comptes.map((c) => (
          <li key={c.user_id}>
            <span className="a-liste-texte">
              <strong>{c.nom}{c.user_id === moi && " (vous)"}</strong>
              <span>{c.email} · dernière connexion : {dateHeure(c.derniere_connexion)}</span>
            </span>
            <select value={c.role} onChange={(e) => changer(c, e.target.value as Role)} aria-label={`Rôle de ${c.nom}`}>
              {Object.entries(ROLES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            {c.user_id !== moi && <button className="a-btn a-petit" onClick={() => reinitialiser2fa(c)}>Réinitialiser la 2FA</button>}
            <button className="a-btn a-petit a-danger" onClick={() => retirer(c)}>Retirer l'accès</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
