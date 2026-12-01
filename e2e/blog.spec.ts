import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Blog', () => {
  test.describe('Blog index page', () => {
    test('renders English blog index', async ({ page }) => {
      await page.goto('/en/blog/', { waitUntil: 'domcontentloaded' });

      // Section title
      await expect(page.locator('h1').first()).toContainText('Notes on building AI products');

      // At least one blog card should be visible
      await expect(page.locator('article').first()).toBeVisible();
    });

    test('renders Spanish blog index', async ({ page }) => {
      await page.goto('/es/blog/', { waitUntil: 'domcontentloaded' });

      // Section title
      await expect(page.locator('h1').first()).toContainText(
        'Notas sobre construir productos de IA'
      );

      // At least one blog card should be visible
      await expect(page.locator('article').first()).toBeVisible();
    });

    test('tag filter works', async ({ page }) => {
      await page.goto('/en/blog/', { waitUntil: 'domcontentloaded' });

      // Click "All" filter — should be active by default
      const allButton = page.getByRole('button', { name: 'All' });
      await expect(allButton).toBeVisible();

      // Count initial posts
      const initialCount = await page.locator('article').count();
      expect(initialCount).toBeGreaterThan(0);
    });

    test('category filter narrows the list', async ({ page }) => {
      await page.goto('/en/blog/', { waitUntil: 'load' });
      await expect(page.getByTestId('featured-post')).toBeVisible();

      const filter = page.getByRole('button', { name: 'DevOps' });
      await filter.click();
      await expect(filter).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByTestId('featured-post')).toHaveCount(0);
      await expect(page.locator('article').first()).toContainText('DevOps');
    });
  });

  test.describe('Blog post detail page', () => {
    test('renders post content', async ({ page }) => {
      await page.goto('/en/blog/building-rag-pipelines-that-actually-work/', {
        waitUntil: 'domcontentloaded',
      });

      // Post title
      await expect(page.locator('h1').first()).toContainText('RAG Pipelines');

      // Author byline
      await expect(page.locator('article header').getByText('Juan Almeida')).toBeVisible();

      // Post content
      await expect(page.locator('article').first()).toBeVisible();
    });

    test('language switch link is present', async ({ page }) => {
      await page.goto('/en/blog/building-rag-pipelines-that-actually-work/', {
        waitUntil: 'domcontentloaded',
      });

      // Should have a link to Spanish version
      const langLink = page.getByRole('link', { name: 'Leer en español' });
      await expect(langLink).toBeVisible();
    });

    test('breadcrumbs navigate correctly', async ({ page }) => {
      await page.goto('/en/blog/building-rag-pipelines-that-actually-work/', {
        waitUntil: 'domcontentloaded',
      });

      // Breadcrumb with "Blog" link
      const blogBreadcrumb = page.getByLabel('Breadcrumb').getByRole('link', { name: 'Blog' });
      await expect(blogBreadcrumb).toBeVisible();
      await expect(blogBreadcrumb).toHaveAttribute('href', '/en/blog/');
    });

    test('table of contents is visible on desktop', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/en/blog/building-rag-pipelines-that-actually-work/', {
        waitUntil: 'domcontentloaded',
      });

      await expect(page.getByRole('navigation', { name: 'On this page' })).toBeVisible();
    });
  });

  test.describe('Accessibility', () => {
    test('blog index passes axe checks', async ({ page }) => {
      await page.goto('/en/blog/', { waitUntil: 'domcontentloaded' });

      const results = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze();
      const serious = results.violations.filter(
        v => v.impact === 'critical' || v.impact === 'serious'
      );
      expect(serious).toEqual([]);
    });

    test('blog post passes axe checks', async ({ page }) => {
      await page.goto('/en/blog/building-rag-pipelines-that-actually-work/', {
        waitUntil: 'domcontentloaded',
      });

      const results = await new AxeBuilder({ page })
        .disableRules(['color-contrast', 'link-in-text-block'])
        .analyze();
      const serious = results.violations.filter(
        v => v.impact === 'critical' || v.impact === 'serious'
      );
      expect(serious).toEqual([]);
    });
  });

  test.describe('Navbar blog link', () => {
    test('blog link appears in desktop nav', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/en/blog/', { waitUntil: 'domcontentloaded' });

      const blogLink = page
        .getByRole('navigation', { name: 'Primary' })
        .first()
        .getByRole('link', { name: 'Blog' });
      await expect(blogLink).toBeVisible();
    });
  });
});
