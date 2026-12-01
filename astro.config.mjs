import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import partytown from '@astrojs/partytown';
import react from '@astrojs/react';
import netlify from '@astrojs/netlify';
import keystatic from '@keystatic/astro';
import { satteri } from '@astrojs/markdown-satteri';
import { markdocTables } from './src/utils/markdocTables';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.juanelojga.com',
  // Astro 7 defaults to 'jsx' whitespace rules, which drop the space between an
  // expression and an inline element on the next line. Keep Astro 6's lossless mode.
  compressHTML: true,
  // Pages stay prerendered; the adapter only serves Keystatic's admin and API routes
  // (/keystatic, /api/keystatic) as Netlify Functions.
  output: 'static',
  adapter: netlify({
    imageCDN: false, // keep build-time sharp images, as before
    // The site has no edge functions. Emulating them in `pnpm dev` starts a Deno server that
    // fails on unsupported Deno flags and blocks every page with an error overlay.
    devFeatures: { edgeFunctions: false },
  }),
  integrations: [
    sitemap({ filter: page => !page.includes('/keystatic') }),
    partytown({
      config: { forward: ['dataLayer.push', 'gtag'] },
    }),
    react(),
    keystatic(),
  ],
  markdown: {
    // Keystatic saves tables as Markdoc `{% table %}` tags; render them as real tables.
    processor: satteri({ mdastPlugins: [markdocTables] }),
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
