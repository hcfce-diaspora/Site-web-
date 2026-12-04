import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { client, erreurLisible, supabaseActif, type Role } from "./lib";

export type Utilisatrice = { id: string; email: string; nom: string; role: Role };

type Etape = "chargement" | "connexion" | "mfa-inscription" | "mfa-code" | "nouveau-mdp" | "refus" | "pret";

const INACTIVITE_MS = 30 * 60 * 1000; // déconnexion automatique après 30 minutes sans activité

/**
 * Contrôle d'accès : mot de passe, puis code à 6 chiffres (application d'authentification) obligatoire,
 * puis vérification du rôle. La base refuse de toute façon toute action sans ces trois étapes.
 */
export default function Auth({ children }: { children: (u: Utilisatrice, deconnexion: () => void) => ReactNode }) {
  const [etape, setEtape] = useState<Etape>("chargement");
  const [user, setUser] = useState<Utilisatrice | null>(null);
  const [erreur, setErreur] = useState("");

  async function evaluer(session: Session | null) {
    setErreur("");
    if (!session) return setEtape("connexion");
    const sb = await client();
    const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.currentLevel !== "aal2") {
      const { data: f } = await sb.auth.mfa.listFactors();
      return setEtape(f?.totp?.some((x) => x.status === "verified") ? "mfa-code" : "mfa-inscription");
    }
    const { data, error } = await sb.rpc("mon_role");
    const r = (data as { nom: string; role: Role }[] | null)?.[0];
    if (error || !r) return setEtape("refus");
    setUser({ id: session.user.id, email: session.user.email ?? "", nom: r.nom, role: r.role });
    setEtape("pret");
  }

  useEffect(() => {
    if (!supabaseActif) return;
    let sub: { unsubscribe: () => void } | undefined;
    client().then(async (sb) => {
      const { data } = sb.auth.onAuthStateChange((evt, session) => {
        if (evt === "PASSWORD_RECOVERY") setEtape("nouveau-mdp");
        else if (evt === "SIGNED_OUT") {
          setUser(null);
          setEtape("connexion");
        }
        else if (evt === "SIGNED_IN" || evt === "MFA_CHALLENGE_VERIFIED") void evaluer(session);
      });
      sub = data.subscription;
      if (!/type=recovery/.test(location.hash)) await evaluer((await sb.auth.getSession()).data.session);
    });
    return () => sub?.unsubscribe();
  }, []);

  const deconnexion = async () => {
    await (await client()).auth.signOut();
    setUser(null);
    setEtape("connexion");
  };

  // Déconnexion automatique en cas d'inactivité
  useEffect(() => {
    if (etape !== "pret") return;
    let t = window.setTimeout(deconnexion, INACTIVITE_MS);
    const relance = () => {
      window.clearTimeout(t);
      t = window.setTimeout(deconnexion, INACTIVITE_MS);
    };
    const evts = ["pointerdown", "keydown", "scroll"];
    evts.forEach((e) => window.addEventListener(e, relance, { passive: true }));
    return () => {
      window.clearTimeout(t);
      evts.forEach((e) => window.removeEventListener(e, relance));
    };
  }, [etape]);

  if (!supabaseActif)
    return (
      <Ecran titre="Espace d'administration">
        <p className="a-alerte">La base de données n'est pas reliée à ce site (variables Supabase absentes dans Vercel).</p>
      </Ecran>
    );
  if (etape === "chargement") return <Ecran titre="Chargement…" />;
  if (etape === "pret" && user) return <>{children(user, deconnexion)}</>;
  if (etape === "connexion") return <Connexion erreur={erreur} setErreur={setErreur} />;
  if (etape === "mfa-inscription") return <MfaInscription onFini={async () => evaluer((await (await client()).auth.getSession()).data.session)} deconnexion={deconnexion} />;
  if (etape === "mfa-code") return <MfaCode onFini={async () => evaluer((await (await client()).auth.getSession()).data.session)} deconnexion={deconnexion} />;
  if (etape === "nouveau-mdp") return <NouveauMdp onFini={async () => evaluer((await (await client()).auth.getSession()).data.session)} />;
  return (
    <Ecran titre="Accès refusé">
      <p>Ce compte n'a pas de rôle dans l'espace d'administration. Demandez à la super administratrice de vous en attribuer un.</p>
      <button className="a-btn" onClick={deconnexion}>Se déconnecter</button>
    </Ecran>
  );
}

function Ecran({ titre, children }: { titre: string; children?: ReactNode }) {
  return (
    <main className="a-auth">
      <aside className="a-auth-marque" aria-hidden="true">
        <div>
          <img src="/logo-hcfce-sm.webp" alt="" width="120" height="104" />
          <p className="a-auth-titre">Espace d'administration</p>
          <p className="a-auth-texte">Haut Conseil des Femmes Chefs d'Entreprise de la Diaspora</p>
        </div>
        <p className="a-auth-securite">🔒 Connexion protégée par double authentification</p>
      </aside>
      <div className="a-auth-carte">
        <img className="a-auth-logo" src="/logo-hcfce-sm.webp" alt="HCFCED" width="96" height="83" />
        <h1>{titre}</h1>
        {children}
      </div>
    </main>
  );
}

function Connexion({ erreur, setErreur }: { erreur: string; setErreur: (e: string) => void }) {
  const [email, setEmail] = useState("");
  const [mdp, setMdp] = useState("");
  const [oubli, setOubli] = useState(false);
  const [info, setInfo] = useState("");
  const [occupe, setOccupe] = useState(false);

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    setOccupe(true);
    setErreur("");
    try {
      const sb = await client();
      if (oubli) {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/admin` });
        if (error) throw error;
        setInfo("Si un compte existe pour cette adresse, un e-mail de réinitialisation vient d'être envoyé.");
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password: mdp });
        if (error) throw error;
      }
    } catch (err) {
      setErreur(erreurLisible(err));
    } finally {
      setOccupe(false);
    }
  }

  return (
    <Ecran titre={oubli ? "Mot de passe oublié" : "Espace d'administration"}>
      <form className="a-form" onSubmit={envoyer}>
        <label>
          Adresse e-mail
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {!oubli && (
          <label>
            Mot de passe
            <input type="password" autoComplete="current-password" required value={mdp} onChange={(e) => setMdp(e.target.value)} />
          </label>
        )}
        {erreur && <p className="a-alerte" role="alert">{erreur}</p>}
        {info && <p className="a-ok">{info}</p>}
        <button className="a-btn a-btn-plein" disabled={occupe}>{oubli ? "Recevoir le lien" : "Se connecter"}</button>
        <button type="button" className="a-lien" onClick={() => { setOubli(!oubli); setInfo(""); setErreur(""); }}>
          {oubli ? "← Retour à la connexion" : "Mot de passe oublié ?"}
        </button>
      </form>
    </Ecran>
  );
}

function MfaInscription({ onFini, deconnexion }: { onFini: () => void; deconnexion: () => void }) {
  const [qr, setQr] = useState("");
  const [secret, setSecret] = useState("");
  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    (async () => {
      const sb = await client();
      // Nettoie une inscription commencée mais jamais terminée
      const { data: f } = await sb.auth.mfa.listFactors();
      for (const x of f?.all ?? []) if (x.status !== "verified") await sb.auth.mfa.unenroll({ factorId: x.id });
      const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: `HCFCED ${new Date().toISOString().slice(0, 10)}` });
      if (error) return setErreur(erreurLisible(error));
      setFactorId(data.id);
      setQr(data.totp.qr_code);
      setSecret(data.totp.secret);
    })();
  }, []);

  async function valider(e: FormEvent) {
    e.preventDefault();
    const { error } = await (await client()).auth.mfa.challengeAndVerify({ factorId, code: code.trim() });
    if (error) return setErreur(erreurLisible(error));
    onFini();
  }

  return (
    <Ecran titre="Sécuriser votre compte">
      <ol className="a-etapes">
        <li>Installez une application d'authentification sur votre téléphone : Google Authenticator ou Microsoft Authenticator.</li>
        <li>Dans l'application, ajoutez un compte puis scannez ce code :</li>
      </ol>
      {qr && <img className="a-qr" src={qr} alt="Code QR à scanner avec l'application d'authentification" width="180" height="180" />}
      {secret && (
        <details className="a-secret">
          <summary>Impossible de scanner ? Saisir la clé à la main</summary>
          <code>{secret}</code>
        </details>
      )}
      <form className="a-form" onSubmit={valider}>
        <label>
          3. Saisissez le code à 6 chiffres affiché dans l'application
          <input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value)} />
        </label>
        {erreur && <p className="a-alerte" role="alert">{erreur}</p>}
        <button className="a-btn a-btn-plein">Activer et continuer</button>
        <button type="button" className="a-lien" onClick={deconnexion}>Se déconnecter</button>
      </form>
    </Ecran>
  );
}

function MfaCode({ onFini, deconnexion }: { onFini: () => void; deconnexion: () => void }) {
  const [code, setCode] = useState("");
  const [erreur, setErreur] = useState("");
  async function valider(e: FormEvent) {
    e.preventDefault();
    const sb = await client();
    const { data: f } = await sb.auth.mfa.listFactors();
    const facteur = f?.totp?.find((x) => x.status === "verified");
    if (!facteur) return setErreur("Aucune application d'authentification enregistrée.");
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: facteur.id, code: code.trim() });
    if (error) return setErreur(erreurLisible(error));
    onFini();
  }
  return (
    <Ecran titre="Code de sécurité">
      <form className="a-form" onSubmit={valider}>
        <label>
          Code à 6 chiffres de votre application d'authentification
          <input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required autoFocus value={code} onChange={(e) => setCode(e.target.value)} />
        </label>
        {erreur && <p className="a-alerte" role="alert">{erreur}</p>}
        <button className="a-btn a-btn-plein">Valider</button>
        <p className="a-aide">Téléphone perdu ? La super administratrice peut réinitialiser votre double authentification depuis « Comptes et rôles ».</p>
        <button type="button" className="a-lien" onClick={deconnexion}>Se déconnecter</button>
      </form>
    </Ecran>
  );
}

export function regleMdp(m: string): string {
  if (m.length < 12) return "12 caractères minimum.";
  if (!/[a-z]/.test(m) || !/[A-Z]/.test(m) || !/[0-9]/.test(m)) return "Mélangez minuscules, majuscules et chiffres.";
  return "";
}

function NouveauMdp({ onFini }: { onFini: () => void }) {
  const [m1, setM1] = useState("");
  const [m2, setM2] = useState("");
  const [erreur, setErreur] = useState("");
  async function valider(e: FormEvent) {
    e.preventDefault();
    const r = regleMdp(m1);
    if (r) return setErreur(r);
    if (m1 !== m2) return setErreur("Les deux mots de passe ne correspondent pas.");
    const { error } = await (await client()).auth.updateUser({ password: m1 });
    if (error) return setErreur(erreurLisible(error));
    history.replaceState(null, "", "/admin");
    onFini();
  }
  return (
    <Ecran titre="Nouveau mot de passe">
      <form className="a-form" onSubmit={valider}>
        <label>
          Nouveau mot de passe (12 caractères minimum)
          <input type="password" autoComplete="new-password" required value={m1} onChange={(e) => setM1(e.target.value)} />
        </label>
        <label>
          Confirmer
          <input type="password" autoComplete="new-password" required value={m2} onChange={(e) => setM2(e.target.value)} />
        </label>
        {erreur && <p className="a-alerte" role="alert">{erreur}</p>}
        <button className="a-btn a-btn-plein">Enregistrer</button>
      </form>
    </Ecran>
  );
}
