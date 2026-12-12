import { useState } from "react";
import { useReglages } from "../lib/data";

/** Coordonnées de virement (saisies dans le tableau de bord) : adhésion, contribution ou don. */
export default function Virement({ montants, libelle, titre = "Coordonnées pour le virement" }: { montants?: string; libelle: string; titre?: string }) {
  const R = useReglages();
  const [copie, setCopie] = useState(false);
  if (!R.virement_iban) return null;
  return (
    <div className="paiement virement">
      <h3>{titre}</h3>
      {montants && <p className="muted">{montants}</p>}
      <dl>
        <div><dt>Bénéficiaire</dt><dd>{R.virement_titulaire}</dd></div>
        <div>
          <dt>IBAN</dt>
          <dd>
            <code>{R.virement_iban}</code>{" "}
            <button type="button" className="copier" onClick={() => { navigator.clipboard?.writeText(R.virement_iban.replace(/\s/g, "")); setCopie(true); }}>
              {copie ? "Copié ✓" : "Copier"}
            </button>
          </dd>
        </div>
        {R.virement_bic && <div><dt>BIC</dt><dd><code>{R.virement_bic}</code></dd></div>}
        {R.virement_banque && <div><dt>Banque</dt><dd>{R.virement_banque}</dd></div>}
      </dl>
      <p className="muted">Libellé : {libelle}.</p>
    </div>
  );
}
