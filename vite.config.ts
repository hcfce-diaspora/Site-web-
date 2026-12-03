import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Variables lues par le site (publiques par conception) : VITE_* et NEXT_PUBLIC_* (noms utilisés dans Vercel).
  envPrefix: ["VITE_", "NEXT_PUBLIC_"],
  // Deux entrées : le site public (index.html) et l'espace d'administration (admin.html), totalement séparés.
  build: {
    chunkSizeWarningLimit: 1100,
    rollupOptions: { input: { main: "index.html", admin: "admin.html" } },
  },
});
