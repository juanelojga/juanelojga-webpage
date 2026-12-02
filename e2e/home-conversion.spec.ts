import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Named by sector, never by project, so the files do not reveal the clients.
const SECTORS = ['e-commerce', 'logistics', 'telecom'];

const pages = [
  {
    lang: 'en',
    fit: 'A good fit, and when it is not',
    security: 'Built for teams that handle sensitive data',
    submit: 'Send message',
  },
  {
    lang: 'es',
    fit: 'Cuándo encajamos, y cuándo no',
    security: 'Hecho para equipos que manejan datos sensibles',
    submit: 'Enviar mensaje',
  },
] as const;

test.describe('Homepage conversion blocks', () => {
  for (const { lang, fit, security, submit } of pages) {
    test(`${lang}: fit, security and contact form render`, async ({ page, request }) => {
      await page.goto(`/${lang}/`, { waitUntil: 'domcontentloaded' });

      await expect(page.getByRole('heading', { level: 2, name: fit })).toBeAttached();
      await expect(page.locator('#fit li')).toHaveCount(11); // 4 + 4 fit items, 3 engagement models
      await expect(page.getByRole('heading', { level: 2, name: security })).toBeAttached();
      await expect(page.locator('#security h3')).toHaveCount(4);

      const form = page.locator('form[name="contact"]');
      await expect(form).toHaveAttribute('data-netlify', 'true');
      await expect(form).toHaveAttribute('netlify-honeypot', 'bot-field');
      await expect(form).toHaveAttribute('action', `/${lang}/thanks/`);
      await expect(form.locator('input[name="form-name"]')).toHaveValue('contact');
      for (const field of ['name', 'email', 'message']) {
        await expect(form.locator(`[name="${field}"]`)).toHaveAttribute('required', '');
      }
      await expect(form.getByRole('button', { name: submit })).toBeAttached();
      await expect(page.locator('#contact')).not.toContainText(/narbox|aiecommerce|pbxai/i);

      for (const sector of SECTORS) {
        const href = `/documents/case-study-${sector}-${lang}.pdf`;
        await expect(page.locator(`#contact a[href="${href}"]`)).toHaveCount(1);
        const pdf = await request.get(href);
        expect(pdf.ok()).toBe(true);
        expect(pdf.headers()['content-type']).toContain('pdf');
      }
    });

    test(`${lang}: thanks page is noindex`, async ({ page }) => {
      await page.goto(`/${lang}/thanks/`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('h1')).toBeVisible();
    });
  }

  test('new sections have no accessibility violations', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'networkidle' });
    await page.addStyleTag({
      content: '[data-reveal]{opacity:1!important;transform:none!important}',
    });
    const results = await new AxeBuilder({ page })
      .include('#fit')
      .include('#security')
      .include('#contact')
      // color-contrast is off as in the other specs: axe samples reveal-on-scroll mid-fade.
      .disableRules(['color-contrast'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
