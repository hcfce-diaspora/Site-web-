import { Component, type ReactNode } from "react";

/** Filet de sécurité : si une page plante, on affiche un message et un bouton au lieu d'un écran figé. */
export default class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidUpdate(prev: { resetKey?: string }) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="page">
        <p className="eyebrow">Mise à jour</p>
        <h1>Le site vient d'être mis à jour</h1>
        <p className="lead">Rechargez la page pour afficher la dernière version.</p>
        <p>
          <button className="btn btn-gold" onClick={() => window.location.reload()}>Recharger</button>
        </p>
      </section>
    );
  }
}
