/**
 * Prints the one-page summary of every featured case study (/[lang]/projects/<slug>/one-pager/)
 * to PDF, in English and Spanish. Run against a running dev or preview server:
 *
 *   pnpm generate:case-studies                      # http://localhost:4321
 *   pnpm generate:case-studies http://127.0.0.1:4322
 *
 * Writes public/documents/case-study-<sector>-<lang>.pdf (see caseStudyPdfUrl), then checks
 * that no PDF text names any case-study project.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { caseStudyPdfUrl } from '../src/config/site';

const ROOT = path.resolve(import.meta.dirname, '..');
const PROJECTS_DIR = path.join(ROOT, 'src', 'content', 'projects');
const baseUrl = (process.argv[2] ?? 'http://localhost:4321').replace(/\/$/, '');

const all = fs
  .readdirSync(PROJECTS_DIR)
  .filter(file => file.endsWith('.json'))
  .map(file => ({
    slug: file.replace(/\.json$/, ''),
    ...(JSON.parse(fs.readFileSync(path.join(PROJECTS_DIR, file), 'utf8')) as {
      title: string;
      featured: boolean;
    }),
  }));
const featured = all.filter(p => p.featured).map(p => p.slug);
// "Narbox - Package Consolidation..." -> "Narbox": the PDFs must not name any client.
const names = all.map(p => p.title.split(' - ')[0].trim());

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print' });

  for (const slug of featured) {
    for (const lang of ['en', 'es'] as const) {
      const url = `${baseUrl}/${lang}/projects/${slug}/one-pager/`;
      const response = await page.goto(url, { waitUntil: 'networkidle' });
      if (!response?.ok()) throw new Error(`${url} answered ${response?.status()}`);
      await page.evaluate(() => document.fonts.ready);
      // The sheet is a fixed A4 box in print; fail instead of silently clipping content.
      const overflow = await page.$eval('.sheet', el => el.scrollHeight - el.clientHeight);
      if (overflow > 1) throw new Error(`${url} overflows one A4 page by ${overflow}px`);
      const text = (await page.innerText('body')).toLowerCase();
      const leaked = names.filter(name => text.includes(name.toLowerCase()));
      if (leaked.length) throw new Error(`${url} names ${leaked.join(', ')}`);

      const file = path.join(ROOT, 'public', caseStudyPdfUrl(slug, lang));
      await page.pdf({ path: file, format: 'A4', printBackground: true });
      console.log(`✓ ${path.relative(ROOT, file)}`);
    }
  }
} finally {
  await browser.close();
}
