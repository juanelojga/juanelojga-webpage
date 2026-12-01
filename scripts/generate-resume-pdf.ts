/**
 * Prints /en/resume/ and /es/resume/ to PDF so the downloadable resume always matches the
 * page. Run against a running dev or preview server:
 *
 *   pnpm generate:resume                      # http://localhost:4321
 *   pnpm generate:resume http://127.0.0.1:4322
 *
 * Writes public/documents/juan-almeida-resume-{en,es}.pdf and keeps the legacy
 * public/documents/resume.pdf (English) for links shared before the split.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'documents');
const baseUrl = (process.argv[2] ?? 'http://localhost:4321').replace(/\/$/, '');

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print' });

  for (const lang of ['en', 'es'] as const) {
    const url = `${baseUrl}/${lang}/resume/`;
    const response = await page.goto(url, { waitUntil: 'networkidle' });
    if (!response?.ok()) throw new Error(`${url} answered ${response?.status()}`);
    await page.evaluate(() => document.fonts.ready);

    const file = path.join(OUT_DIR, `juan-almeida-resume-${lang}.pdf`);
    await page.pdf({
      path: file,
      format: 'A4',
      printBackground: true,
      margin: { top: '13mm', bottom: '13mm', left: '14mm', right: '14mm' },
    });
    console.log(`✓ ${path.relative(ROOT, file)}`);

    if (lang === 'en') {
      fs.copyFileSync(file, path.join(OUT_DIR, 'resume.pdf'));
      console.log('✓ public/documents/resume.pdf (legacy link)');
    }
  }
} finally {
  await browser.close();
}
