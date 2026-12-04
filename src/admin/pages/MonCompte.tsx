import { useState, type FormEvent } from "react";
import I from "../Icones";
import { client, erreurLisible, ROLES, type Role } from "../lib";
import { regleMdp } from "../Auth";

type Diag = { connectee: boolean; niveau: string; role: string | null; droits_contenus: boolean; droits_adhesions: boolean; droits_comptes: boolean };

export default function MonCompte({ nom, email, role, notifier }: { nom: string; email: string; role: Role; notifier: (m: string, ok?: boolean) => void }) {
  const [diag, setDiag] = useState<Diag | null>(null);
  const [diagErreur, setDiagErreur] = useState("");
  async function verifier() {
    setDiagErreur("");
    const sb = await client();
    const { data, error } = await sb.rpc("diagnostic_acces");
    if (error) return setDiagErreur(/does not exist|Could not find/i.test(error.message) ? "La vérification n'est pas encore installée : relancez le script complet dans Supabase (SQL Editor)." : error.message);
    setDiag(data as Diag);
  }
  const [m1, setM1] = useState("");
  const [m2, setM2] = useState("");
  async function changer(e: FormEvent) {
    e.preventDefault();
    const r = regleMdp(m1);
    if (r) return notifier(r, false);
    if (m1 !== m2) return notifier("Les deux mots de passe ne correspondent pas.", false);
    const { error } = await (await client()).auth.updateUser({ password: m1 });
    if (error) return notifier(erreurLisible(error), false);
    setM1("");
    setM2("");
    notifier("Mot de passe modifié.");
  }
  return (
    <section>
      <header className="a-entete"><div><h1>Mon compte</h1></div></header>
      <div className="a-carte">
        <dl className="a-dl">
          <div><dt>Nom</dt><dd>{nom}</dd></div>
          <div><dt>E-mail</dt><dd>{email}</dd></div>
          <div><dt>Rôle</dt><dd>{ROLES[role]}</dd></div>
          <div><dt>Double authentification</dt><dd>Activée ✓</dd></div>
        </dl>
      </div>
      <div className="a-carte">
        <h2>Vérification des accès</h2>
        <p className="a-aide">Si une action est refusée, lancez cette vérification : elle indique ce que la base de données reconnaît pour votre session.</p>
        <button className="a-btn" onClick={verifier} style={{ marginTop: "0.8rem" }}><I n="comptes" /> Vérifier mes accès</button>
        {diagErreur && <p className="a-alerte">{diagErreur}</p>}
        {diag && (
          <ul className="a-diag">
            <li className={diag.connectee ? "ok" : "ko"}>Session reconnue par la base : {diag.connectee ? "oui" : "non"}</li>
            <li className={diag.niveau === "aal2" ? "ok" : "ko"}>
              Double authentification validée : {diag.niveau === "aal2" ? "oui" : `non (niveau « ${diag.niveau} »)`}
              {diag.niveau !== "aal2" && <small> → déconnectez-vous puis reconnectez-vous en saisissant le code à 6 chiffres.</small>}
            </li>
            <li className={diag.role ? "ok" : "ko"}>Rôle enregistré : {diag.role ?? "aucun"}</li>
            <li className={diag.droits_contenus ? "ok" : "ko"}>Modifier les contenus du site : {diag.droits_contenus ? "autorisé" : "refusé"}</li>
            <li className={diag.droits_adhesions ? "ok" : "ko"}>Gérer les adhésions et messages : {diag.droits_adhesions ? "autorisé" : "refusé"}</li>
            <li className={diag.droits_comptes ? "ok" : "ko"}>Gérer les comptes : {diag.droits_comptes ? "autorisé" : "refusé"}</li>
          </ul>
        )}
      </div>
      <form className="a-carte a-form" onSubmit={changer}>
        <h2>Changer de mot de passe</h2>
        <label>Nouveau mot de passe (12 caractères min., majuscules, minuscules, chiffres)
          <input type="password" autoComplete="new-password" value={m1} onChange={(e) => setM1(e.target.value)} required />
        </label>
        <label>Confirmer
          <input type="password" autoComplete="new-password" value={m2} onChange={(e) => setM2(e.target.value)} required />
        </label>
        <button className="a-btn a-btn-plein">Enregistrer</button>
      </form>
    </section>
  );
}
