import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdirSync, readFileSync } from 'node:fs';

// Read the content files directly: src/utils/projects.ts relies on Vite's import.meta.glob.
const dir = 'src/content/projects';
const projects = readdirSync(dir)
  .filter(file => file.endsWith('.json'))
  .map(file => ({
    slug: file.replace(/\.json$/, ''),
    featured: Boolean(JSON.parse(readFileSync(`${dir}/${file}`, 'utf8')).featured),
  }));

const total = projects.length;
const featuredCount = projects.filter(p => p.featured).length;

test.describe('Case studies', () => {
  test('homepage shows only featured studies and links to the full list', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'domcontentloaded' });
    const work = page.locator('#work');

    await expect(work.locator('ul > li')).toHaveCount(featuredCount);
    const viewAll = work.getByRole('link', { name: `See all ${total} case studies` });
    await expect(viewAll).toHaveAttribute('href', '/en/projects/');
  });

  for (const lang of ['en', 'es'] as const) {
    test(`/${lang}/projects/ lists every case study`, async ({ page }) => {
      await page.goto(`/${lang}/projects/`, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('h1')).toBeVisible();
      const cards = page.locator('main ul[role="list"] > li');
      await expect(cards).toHaveCount(total);

      const hrefs = await cards
        .locator('h2 a')
        .evaluateAll(links => links.map(a => a.getAttribute('href')));
      expect(new Set(hrefs)).toEqual(new Set(projects.map(p => `/${lang}/projects/${p.slug}/`)));
    });
  }

  test('case-study breadcrumb returns to the index', async ({ page }) => {
    await page.goto(`/en/projects/${projects[0].slug}/`, { waitUntil: 'domcontentloaded' });
    await page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('link', {
        name: 'Case studies',
      })
      .click();
    await expect(page).toHaveURL(/\/en\/projects\/$/);
  });

  test('index has no accessibility violations', async ({ page }) => {
    await page.goto('/en/projects/', { waitUntil: 'domcontentloaded' });
    // Contrast is skipped as in blog.spec.ts: cards are measured mid reveal-on-scroll fade.
    const results = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze();
    const serious = results.violations.filter(
      v => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(serious).toEqual([]);
  });
});
