import { describe, it, expect } from 'vitest';
import en from '../../i18n/en.json';
import es from '../../i18n/es.json';
import { buildAgentData, SITE_ORIGIN } from '../agentData';
import { projects } from '../projects';

const caseStudyCount = projects.filter(p => p.metadata).length;

describe('buildAgentData', () => {
  describe.each([
    ['en', en],
    ['es', es],
  ] as const)('%s', (lang, t) => {
    const data = buildAgentData(lang);

    it('lists every service from the translations', () => {
      expect(data.services).toEqual(
        t.home.services.items.map(({ title, body }) => ({ title, body }))
      );
    });

    it('includes every case study with a localized link and metrics', () => {
      expect(data.caseStudies).toHaveLength(caseStudyCount);
      for (const study of data.caseStudies) {
        expect(study.url).toBe(`${SITE_ORIGIN}/${lang}/projects/${study.slug}/`);
        expect(study.metrics.length).toBeGreaterThan(0);
        expect(study.details.techStack.length).toBeGreaterThan(0);
      }
    });

    it('uses the translated framing, in homepage order', () => {
      const first = t.home.work.items[0];
      expect(data.caseStudies[0]).toMatchObject({
        slug: first.slug,
        headline: first.title,
        summary: first.body,
      });
    });

    it('points contact and resume at absolute, non-empty URLs', () => {
      expect(data.contact.bookingUrl).toMatch(/^https:\/\//);
      expect(data.contact.email).toContain('@');
      expect(data.resume.pdfUrl).toBe(`${SITE_ORIGIN}/documents/juan-almeida-resume-${lang}.pdf`);
      expect(data.resume.pageUrl).toBe(`${SITE_ORIGIN}/${lang}/resume/`);
    });
  });

  it('serves Spanish copy for es', () => {
    const esData = buildAgentData('es');
    expect(esData.resume.headline).toBe(es.resume.headline);
    expect(esData.resume.headline).not.toBe(en.resume.headline);
  });
});
