import enJson from '../i18n/en.json';

/**
 * Site-wide contact settings.
 *
 * BOOKING_URL: paste your scheduling link here (Calendly, Cal.com, Google Calendar
 * appointment page...). While it is empty, every "Book a call" button falls back
 * to an email to CONTACT_EMAIL so no button is ever dead.
 */
export const BOOKING_URL = 'https://calendly.com/juanelojga/one-on-one-meeting';

export const CONTACT_EMAIL = 'juan@juanelojga.com';

/** Resume PDFs, generated from /[lang]/resume/ by `pnpm generate:resume`. */
export function resumePdfUrl(lang: string): string {
  return `/documents/juan-almeida-resume-${lang === 'es' ? 'es' : 'en'}.pdf`;
}

export function resumePageUrl(lang: string): string {
  return `/${lang}/resume/`;
}

export const SOCIAL = {
  linkedin: 'https://www.linkedin.com/in/juan-almeida-03806367/',
  github: 'https://github.com/juanelojga',
};

export const CORE_STACK = [
  'TypeScript',
  'Python',
  'Node.js',
  'React',
  'Next.js',
  'Vue / Nuxt',
  'Django',
  'GraphQL',
  'LangGraph',
  'RAG pipelines',
  'PostgreSQL',
  'AWS',
  'Terraform',
  'Playwright',
];

export function mailtoHref(subject: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

/** Where "Book a call" buttons point: the scheduling link, or email until one is set. */
export function bookingHref(subject: string): string {
  return BOOKING_URL || mailtoHref(subject);
}

/**
 * Where secondary "Book a call" buttons (nav, blog, case studies) point: straight to
 * the scheduling link when there is one, otherwise to the contact section of the homepage.
 */
export function ctaHref(lang: string): string {
  return BOOKING_URL || `/${lang}/#contact`;
}

export function isExternalBooking(): boolean {
  return BOOKING_URL.startsWith('http');
}

/** Sector from a case-study tag: "AI & Backend · E-commerce" -> "E-commerce". */
export function caseStudySector(tag: string): string {
  return tag.split('·').pop()!.trim();
}

/**
 * One-page case-study PDFs, generated from /[lang]/projects/<slug>/one-pager/ by
 * `pnpm generate:case-studies`. Named by the English sector, never by the project, so the
 * file name does not reveal the client: /documents/case-study-logistics-es.pdf.
 */
export function caseStudyPdfUrl(slug: string, lang: string): string {
  const tag = enJson.home.work.items.find(item => item.slug === slug)?.tag;
  if (!tag) throw new Error(`No case-study tag for ${slug}`);
  const key = caseStudySector(tag)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `/documents/case-study-${key}-${lang === 'es' ? 'es' : 'en'}.pdf`;
}
