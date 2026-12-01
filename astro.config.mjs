import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import partytown from '@astrojs/partytown';
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.juanelojga.com',
  // Astro 7 defaults to 'jsx' whitespace rules, which drop the space between an
  // expression and an inline element on the next line. Keep Astro 6's lossless mode.
  compressHTML: true,
  integrations: [
    sitemap(),
    partytown({
      config: { forward: ['dataLayer.push', 'gtag'] },
    }),
    react(),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    // English lives under /en/ like Spanish under /es/. Without this, Astro
    // treats /en/* as an invalid prefixed default locale and answers 404.
    routing: { prefixDefaultLocale: true },
  },
});
