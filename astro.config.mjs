// @ts-check
import { defineConfig, envField, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";

const google = fontProviders.google();

// Feeds canonical URLs, hreflang, Open Graph, robots.txt and the sitemap.
const site = "https://www.dev-arielnavas.me";

// https://astro.build/config
export default defineConfig({
  site,

  // Every page is static HTML; only /api/ask (the console's AI) runs on the server.
  adapter: vercel(),
  env: {
    schema: {
      ANTHROPIC_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
    },
  },

  // English at "/", Spanish at "/es/"
  i18n: {
    locales: ["en", "es"],
    defaultLocale: "en",
  },

  integrations: [
    sitemap({ i18n: { defaultLocale: "en", locales: { en: "en", es: "es" } } }),
  ],

  // Fonts are downloaded at build time and served from this site (no request to Google).
  fonts: [
    { provider: google, name: "Pixelify Sans", cssVariable: "--font-pixelify", weights: [700], styles: ["normal"], subsets: ["latin"], fallbacks: ["monospace"] },
    { provider: google, name: "JetBrains Mono", cssVariable: "--font-jetbrains", weights: [400, 500, 700], styles: ["normal"], subsets: ["latin"], fallbacks: ["ui-monospace", "Menlo", "monospace"] },
    { provider: google, name: "IBM Plex Sans", cssVariable: "--font-plex", weights: [400], styles: ["normal"], subsets: ["latin"], fallbacks: ["system-ui", "sans-serif"] },
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
