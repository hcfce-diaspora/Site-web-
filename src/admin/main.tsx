import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/600.css";
import "./admin.css";
import Auth from "./Auth";
import Shell from "./Shell";

createRoot(document.getElementById("admin")!).render(
  <StrictMode>
    <BrowserRouter basename="/admin">
      <Auth>{(u, deconnexion) => <Shell user={u} deconnexion={deconnexion} />}</Auth>
    </BrowserRouter>
  </StrictMode>,
);
