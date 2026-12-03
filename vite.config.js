import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import horsLigne from "./hors-ligne.js";

export default defineConfig({ plugins: [react(), tailwindcss(), horsLigne()] });
