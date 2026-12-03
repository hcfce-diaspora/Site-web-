import { useState, type FormEvent } from "react";
import { client, erreurLisible, ROLES, type Role } from "../lib";
import { regleMdp } from "../Auth";

export default function MonCompte({ nom, email, role, notifier }: { nom: string; email: string; role: Role; notifier: (m: string, ok?: boolean) => void }) {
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
