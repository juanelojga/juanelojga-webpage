import { describe, it, expect, vi, afterEach } from 'vitest';

afterEach(() => {
  vi.resetModules();
  vi.doUnmock('../site');
});

describe('site contact config', () => {
  it('builds a mailto link with an encoded subject', async () => {
    const { mailtoHref, CONTACT_EMAIL } = await import('../site');
    expect(mailtoHref('Project inquiry & more')).toBe(
      `mailto:${CONTACT_EMAIL}?subject=Project%20inquiry%20%26%20more`
    );
  });

  it('never leaves a "Book a call" button without a destination', async () => {
    const { BOOKING_URL, bookingHref, ctaHref, mailtoHref } = await import('../site');
    if (BOOKING_URL) {
      expect(BOOKING_URL).toMatch(/^https:\/\//);
      expect(bookingHref('x')).toBe(BOOKING_URL);
      expect(ctaHref('en')).toBe(BOOKING_URL);
    } else {
      expect(bookingHref('x')).toBe(mailtoHref('x'));
      expect(ctaHref('en')).toBe('/en/#contact');
      expect(ctaHref('es')).toBe('/es/#contact');
    }
  });

  it('treats only http(s) scheduling links as external', async () => {
    const { BOOKING_URL, isExternalBooking } = await import('../site');
    expect(isExternalBooking()).toBe(BOOKING_URL.startsWith('http'));
  });

  it('points the resume and profiles at real destinations', async () => {
    const { resumePdfUrl, resumePageUrl, SOCIAL, CORE_STACK } = await import('../site');
    expect(resumePdfUrl('en')).toBe('/documents/juan-almeida-resume-en.pdf');
    expect(resumePdfUrl('es')).toBe('/documents/juan-almeida-resume-es.pdf');
    expect(resumePageUrl('es')).toBe('/es/resume/');
    expect(SOCIAL.linkedin).toMatch(/^https:\/\/www\.linkedin\.com\/in\//);
    expect(SOCIAL.github).toMatch(/^https:\/\/github\.com\//);
    expect(CORE_STACK.length).toBeGreaterThan(0);
  });

  it('points case-study one-pagers at per-language PDFs', async () => {
    const { caseStudyPdfUrl, CONTACT_EMAIL } = await import('../site');
    expect(caseStudyPdfUrl('narbox-logistics-system', 'en')).toBe(
      '/documents/case-study-logistics-en.pdf'
    );
    expect(caseStudyPdfUrl('narbox-logistics-system', 'es')).toBe(
      '/documents/case-study-logistics-es.pdf'
    );
    // Names come from the sector, so two featured studies must not share one.
    const { projects } = await import('../../utils/projects');
    const urls = projects.filter(p => p.featured).map(p => caseStudyPdfUrl(p.slug, 'en'));
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) expect(url).not.toMatch(/narbox|aiecommerce|pbxai/);
    expect(CONTACT_EMAIL).toBe('juan@juanelojga.com');
  });
});
