import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // Relative URLs let the build run from any path, without server rewrites
  base: "./",
  test: { dir: "tests/unit" },
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      manifest: {
        id: "/",
        name: "Keep Score",
        short_name: "Keep Score",
        description: "Compteur de points pour tous vos jeux, même hors ligne",
        lang: "fr",
        start_url: ".",
        scope: ".",
        display: "standalone",
        theme_color: "#f4fbf9",
        background_color: "#f4fbf9",
        icons: [
          {
            src: "web-app-manifest-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "web-app-manifest-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "web-app-manifest-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,woff2}"],
      },
    }),
  ],
});
