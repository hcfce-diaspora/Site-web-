import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/600.css";
import "./styles.css";

// Après une mise à jour du site, un fichier ancien peut manquer : on recharge proprement (une fois).
window.addEventListener("vite:preloadError", (e) => {
  e.preventDefault();
  try {
    if (sessionStorage.getItem("hcfced-reloaded") === "1") return;
    sessionStorage.setItem("hcfced-reloaded", "1");
  } catch {
    /* ignoré */
  }
  window.location.reload();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
