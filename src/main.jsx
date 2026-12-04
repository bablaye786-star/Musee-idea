import React from "react";
import { createRoot } from "react-dom/client";
// Polices locales (aucun appel réseau) : titres en Playfair Display, texte en Source Sans 3, arabe en Noto Sans Arabic.
import "@fontsource/playfair-display/500.css";
import "@fontsource/source-sans-3/400.css";
import "@fontsource/source-sans-3/600.css";
import "@fontsource/noto-sans-arabic/400.css";
import "@fontsource/noto-sans-arabic/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "./index.css";
import App from "./App.jsx";
createRoot(document.getElementById("root")).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");
