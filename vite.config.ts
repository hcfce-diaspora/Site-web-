import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// La 3D (Three.js) est chargée à part grâce à l'import différé dans Home.tsx :
// le texte s'affiche d'abord, le globe arrive ensuite.
export default defineConfig({
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1100 },
});
