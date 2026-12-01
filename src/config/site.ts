/**
 * Site-wide contact settings.
 *
 * BOOKING_URL: paste your scheduling link here (Calendly, Cal.com, Google Calendar
 * appointment page...). While it is empty, every "Book a call" button falls back
 * to an email to CONTACT_EMAIL so no button is ever dead.
 */
export const BOOKING_URL = 'https://calendly.com/juanelojga/one-on-one-meeting';

export const CONTACT_EMAIL = 'juanelojga@gmail.com';

export const RESUME_URL = '/documents/resume.pdf';

export const SOCIAL = {
  linkedin: 'https://www.linkedin.com/in/juan-almeida-03806367/',
  github: 'https://github.com/juanelojga',
};

export const CORE_STACK = [
  'TypeScript',
  'Python',
  'React',
  'Next.js',
  'Django',
  'LangGraph',
  'RAG pipelines',
  'PostgreSQL',
  'AWS',
  'Docker',
  'CI/CD',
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
