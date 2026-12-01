import { test, expect, type Page } from '@playwright/test';
import es from '../src/i18n/es.json' with { type: 'json' };

const TOOL_NAMES = [
  'get_services',
  'list_case_studies',
  'get_case_study',
  'get_contact_options',
  'get_resume',
];

/** Stand-in for the browser's WebMCP implementation: records every registered tool. */
async function stubModelContext(page: Page) {
  await page.addInitScript(() => {
    const tools: any[] = [];
    (window as any).__webmcpTools = tools;
    Object.defineProperty(document, 'modelContext', {
      configurable: true,
      value: {
        registerTool: (tool: any) => {
          tools.push(tool);
          return Promise.resolve();
        },
      },
    });
  });
}

function runTool(page: Page, name: string, input: Record<string, unknown> = {}) {
  return page.evaluate(
    async ([toolName, toolInput]) => {
      const tool = (window as any).__webmcpTools.find((t: any) => t.name === toolName);
      return tool.execute(toolInput);
    },
    [name, input] as const
  );
}

test.describe('WebMCP tools', () => {
  test('registers read-only tools that answer from the English site data', async ({ page }) => {
    await stubModelContext(page);
    await page.goto('/en/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => (window as any).__webmcpTools.length === 5);

    const registered = await page.evaluate(() =>
      (window as any).__webmcpTools.map((t: any) => ({
        name: t.name,
        readOnly: t.annotations?.readOnlyHint,
      }))
    );
    expect(registered.map(t => t.name)).toEqual(TOOL_NAMES);
    expect(registered.every(t => t.readOnly === true)).toBe(true);

    const study = await runTool(page, 'get_case_study', { slug: 'pbxai-voice-orchestrator' });
    expect(study).toMatchObject({
      slug: 'pbxai-voice-orchestrator',
      url: 'https://www.juanelojga.com/en/projects/pbxai-voice-orchestrator/',
    });

    const missing = await runTool(page, 'get_case_study', { slug: 'nope' });
    expect(missing).toHaveProperty('availableSlugs');

    const contact = await runTool(page, 'get_contact_options');
    expect(contact).toMatchObject({ bookingUrl: expect.stringMatching(/^https:\/\//) });
  });

  test('answers in Spanish on the Spanish site', async ({ page }) => {
    await stubModelContext(page);
    await page.goto('/es/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => (window as any).__webmcpTools.length === 5);

    const list = (await runTool(page, 'list_case_studies')) as {
      caseStudies: { headline: string; details?: unknown }[];
    };
    expect(list.caseStudies[0].headline).toBe(es.home.work.items[0].title);
    expect(list.caseStudies[0].details).toBeUndefined();

    const resume = await runTool(page, 'get_resume');
    expect(resume).toMatchObject({ headline: es.resume.headline });
  });

  test('does nothing, without errors, when the browser has no WebMCP', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto('/en/', { waitUntil: 'load' });
    expect(await page.evaluate(() => (window as any).__webmcpRegistered)).toBeFalsy();
    expect(errors).toEqual([]);
  });
});
