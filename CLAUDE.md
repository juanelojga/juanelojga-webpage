# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Bilingual (English/Spanish) lead-generation site for Juan Almeida (AI engineer, product manager, full-stack developer, infra) built with Astro, deployed on Netlify at https://www.juanelojga.com. The site's job is to turn visitors into booked calls: clients first, recruiters second.

## Commands

```bash
pnpm install         # Install dependencies (Node 24 required, see .nvmrc)
pnpm dev             # Dev server at localhost:4321
pnpm build           # Production build to ./dist/
pnpm preview         # Preview production build
pnpm lint            # ESLint check
pnpm lint:fix        # ESLint auto-fix
pnpm format          # Prettier format
```

Tests: `pnpm test` (Vitest) and `pnpm e2e` (Playwright). Use `@testing-library/react` for React component tests.

## Architecture

**Framework stack:** Astro + Tailwind CSS 4 (tokens in `src/css/global.css` under `@theme`) + TypeScript (strict). Pages are static Astro components; the only React island is the blog index filter (`src/components/blog/BlogIndex.tsx`).

**Single layout:** `src/layouts/Layout.astro` wraps every page with `Navbar`, `<main><slot/></main>`, `Footer`, plus `ClientRouter`, SEO metadata (JSON-LD, OG tags) and Google Analytics via Partytown. It also arms reveal-on-scroll (`data-reveal`) and CTA click tracking (`data-cta="<location>"` sends a `cta_click` event).

**Routing:** Root `/` redirects to `/en/`. Pages live under `src/pages/[lang]/`: `index.astro` (homepage), `blog/` (index, post, RSS), `projects/[slug].astro` (case studies).

**Homepage sections** (`src/components/home/`), in order: `Hero` (`#home`), `Proof`, `Services` (`#services`), `Process` (`#process`), `CaseStudies` (`#work`), `Recruiters` (`#hiring`), `Writing` (`#writing`), `Contact` (`#contact`). The navbar links to these IDs.

**Contact settings:** `src/config/site.ts` holds `BOOKING_URL`, `CONTACT_EMAIL`, resume and social links. While `BOOKING_URL` is empty, "Book a call" buttons fall back to the contact section / an email so no button is dead.

### i18n

Translation files: `src/i18n/en.json` and `src/i18n/es.json` — nested JSON with identical key structures (enforced by `src/components/__tests__/i18n.test.ts`). Both must be updated together.

1. **Shell components** (Navbar, Footer, Layout): `useTranslations(Astro)` from `src/utils/translate.ts` with dot-notation keys like `t('navbar.blog')`
2. **Page sections**: the page imports `src/i18n/${lang}.json` and passes a block as a `labels` prop

### Content management

- Case studies: one JSON file per study in `src/content/projects/<slug>.json` (English-only body copy; the slug is the filename), loaded by `src/utils/projects.ts`. The client-facing headline, summary and metric labels for each case study are translated in `home.work.items` (keyed by `slug`) and reused on the case-study page.
- Blog: Markdown in `src/content/blog/{en,es}/` (Astro content collection, schema in `src/content.config.ts`). The filename is the slug; use `getPostSlug()` from `src/utils/blog.ts`, since Keystatic-saved posts have no `slug` in frontmatter.
- CMS: Keystatic (`keystatic.config.ts`) edits these same files at `/keystatic`: local mode in `pnpm dev`, GitHub mode (saves are commits) on the live site, sign-in limited to `KEYSTATIC_ALLOWED_USERS` by `src/middleware.ts`. A field missing from the Keystatic schema is dropped on save, so update `keystatic.config.ts` whenever a content schema changes. Setup: `docs/keystatic.md`.

## Code Style

- **TypeScript:** extends `astro/tsconfigs/strict`, `@typescript-eslint/no-explicit-any` is OFF
- **Prettier:** single quotes, semicolons, 2-space indent, `arrowParens: "avoid"`, 100 char width, LF endings, `prettier-plugin-astro`
- **ESLint:** flat config extending eslint/typescript/astro/tailwind/prettier recommended; `tailwindcss/no-custom-classname` is OFF
- **Pre-commit:** Husky + lint-staged runs `eslint --fix` and `prettier --write` on staged files

**Component structure:** frontmatter (imports, logic) → HTML template with Tailwind → scoped `<style>` for animations → `<script is:inline>` for DOM logic

## Design Language

> Full design context is in [`.impeccable.md`](.impeccable.md). Key points below.

**Concept**: conversion-first personal site. One message ("You bring the requirement. I ship the product."), proof from real case studies, and one primary action repeated down the page: book a call.

**Brand personality**: Direct · Capable · Approachable

**Theme**: single dark theme (no light mode, no theme toggle).

- Ground: ink black `#06090b`; cards `#0d1216`; bands `#0a0e12`; hairlines `#1e2830`
- Accent: electric violet `#9b8cff` (text on accent fills: `#0c0822`) — buttons, highlighted headline text, eyebrows, metrics, one filled block per section at most
- Text: `#eef3f5` primary, `#b4c0cb` secondary, `#9ba9b5` muted
- Styling priority: Tailwind utilities → the shared classes in `global.css` (`.shell`, `.btn*`, `.card`, `.chip`, `.eyebrow`) → scoped `<style>`

**Typography**: Geist (everything) + Geist Mono (eyebrows, meta, chips). Headings weight 600 with tight tracking; fluid sizes via the `text-hero/page/section/subsection/card/lead` tokens.

**Shape**: pill buttons, large radii (20–32px) on cards, 1px borders, faint grid-line texture in the hero.

**Motion**: restrained. Sections fade/slide in once on scroll; `prefers-reduced-motion` disables it.

**Anti-references**: generic dev portfolio templates, gradient-heavy AI landing pages, terminal/"hello world" developer clichés.

**Design principles**:

1. Sell the outcome, not the stack — client problem and result first, technology last
2. One primary action per page, repeated
3. Proof is real: only metrics and facts from actual projects
4. Bilingual by default — every string exists in English and Spanish
5. Mobile is the first layout, not an afterthought (44px touch targets, no horizontal scroll)
6. Machine-readable always (semantic HTML, WCAG AA contrast, JSON-LD)

## Deployment

Netlify config in `netlify.toml`: builds with `pnpm run build`, publishes `dist/`. All pages are prerendered; the `@astrojs/netlify` adapter only exists to serve Keystatic's `/keystatic` and `/api/keystatic` routes as a function. Cache headers set 1-year immutable for `/_astro/*` and `/assets/*`. Redirect `/` → `/en/` (301, force).

## Images & Icons

- Use `Image` from `astro:assets` with explicit width/height; hero=`loading="eager"`, others=`loading="lazy"`
- Icons are inline stroke SVGs (see `src/components/Arrow.astro`); no icon font is loaded

## Playwright MCP (Visual Verification & Browser Automation)

The project uses `@playwright/mcp` to give Claude Code direct browser control for visual verification, debugging, and development feedback loops. The MCP server is configured in `.claude/settings.json` and runs headless Chromium.

### When to use Playwright MCP

- **After any UI change**: verify the result visually before considering the task done
- **Debugging layout/style issues**: inspect the live page instead of guessing from code
- **Checking i18n**: navigate both `/en/` and `/es/` to confirm translations render correctly
- **Validating responsive design**: resize the browser to test breakpoints
- **Checking console errors**: use `browser_console_messages` after navigation to catch runtime issues

### Verification workflow

1. Ensure dev server is running (`pnpm dev` on port 4321)
2. `browser_navigate` to `http://localhost:4321/en/` (or `/es/`)
3. `browser_snapshot` to get the accessibility tree / DOM state
4. `browser_take_screenshot` for visual verification
5. `browser_resize` to 375px width, then screenshot again for mobile
6. `browser_console_messages` to check for errors
7. Compare against expected behavior and flag issues

### Available Playwright MCP tools

| Tool                       | Purpose                                   |
| :------------------------- | :---------------------------------------- |
| `browser_navigate`         | Go to a URL                               |
| `browser_take_screenshot`  | Capture current viewport                  |
| `browser_snapshot`         | Get page accessibility tree               |
| `browser_resize`           | Change viewport dimensions                |
| `browser_click`            | Click elements (use accessible selectors) |
| `browser_fill_form`        | Fill input fields                         |
| `browser_hover`            | Hover over elements                       |
| `browser_press_key`        | Simulate keyboard input                   |
| `browser_console_messages` | Read browser console output               |
| `browser_network_requests` | Inspect network activity                  |
| `browser_evaluate`         | Run JS in page context                    |
| `browser_tabs`             | List open tabs                            |
| `browser_close`            | Close the browser                         |

### Screenshot conventions

- Always take full-page screenshots at both desktop (1280px) and mobile (375px) widths
- Save to `.screenshots/` with descriptive names like `navbar-desktop.png`, `hero-mobile-es.png`

### What to flag

- Broken layouts or overflow issues
- Missing or misaligned elements
- Console errors during navigation
- Scroll-snap sections not aligning correctly
- i18n content missing or displaying wrong locale
- Network errors or failed resource loads
