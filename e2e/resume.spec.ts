import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = [
  { lang: 'en', heading: 'Experience', download: 'Download PDF' },
  { lang: 'es', heading: 'Experiencia', download: 'Descargar PDF' },
] as const;

test.describe('Resume', () => {
  for (const { lang, heading, download } of pages) {
    test(`renders the ${lang} resume with a working PDF download`, async ({ page, request }) => {
      await page.goto(`/${lang}/resume/`, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('h1')).toHaveText('Juan Almeida');
      await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible();
      await expect(
        page.getByRole('heading', { level: 3, name: 'Palo Alto Collaboration Company' })
      ).toBeVisible();

      const pdfLink = page.getByRole('link', { name: download });
      await expect(pdfLink).toHaveAttribute('href', `/documents/juan-almeida-resume-${lang}.pdf`);
      const pdf = await request.get(`/documents/juan-almeida-resume-${lang}.pdf`);
      expect(pdf.ok()).toBe(true);
      expect(pdf.headers()['content-type']).toContain('pdf');
    });

    test(`${lang} resume has no accessibility violations`, async ({ page }) => {
      await page.goto(`/${lang}/resume/`, { waitUntil: 'load' });
      // color-contrast is off as in the other specs: axe samples reveal-on-scroll
      // elements mid-fade. The colors themselves are covered by design-tokens.test.ts.
      const results = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze();
      const serious = results.violations.filter(
        v => v.impact === 'critical' || v.impact === 'serious'
      );
      expect(serious).toEqual([]);
    });
  }

  test('homepage recruiter section links to the resume page and PDF', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'domcontentloaded' });
    const hiring = page.locator('#hiring');
    await expect(hiring.getByRole('link', { name: 'View full resume' })).toHaveAttribute(
      'href',
      '/en/resume/'
    );
    await expect(hiring.getByRole('link', { name: 'Download resume (PDF)' })).toHaveAttribute(
      'href',
      '/documents/juan-almeida-resume-en.pdf'
    );
    await expect(hiring).toContainText('Palo Alto Collaboration Company');
  });

  test('legacy resume.pdf link still works', async ({ request }) => {
    const pdf = await request.get('/documents/resume.pdf');
    expect(pdf.ok()).toBe(true);
  });
});
