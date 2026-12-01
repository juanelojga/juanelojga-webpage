import { BOOKING_URL, CONTACT_EMAIL, SOCIAL } from '../config/site';

/**
 * Shared SEO constants and JSON-LD builders. The Person and ProfessionalService entities
 * carry stable `@id`s so every page (and AI crawler) links back to the same two nodes.
 */

export const SITE_ORIGIN = 'https://www.juanelojga.com';
export const PERSON_ID = `${SITE_ORIGIN}/#person`;
export const BUSINESS_ID = `${SITE_ORIGIN}/#business`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;

export type Lang = 'en' | 'es';

/** Where Juan is based. Used by schema, meta tags and llms.txt. */
export const LOCATION = {
  city: 'Quito',
  region: 'Pichincha',
  regionCode: 'EC-P',
  country: 'Ecuador',
  countryCode: 'EC',
  timeZone: 'America/Guayaquil, UTC-5',
};

/** Markets served: US first (main buyer), then Latin America. */
export const AREAS_SERVED = [
  'United States',
  'Canada',
  'Ecuador',
  'Colombia',
  'Peru',
  'Chile',
  'Mexico',
  'Argentina',
  'Latin America',
];

export const absoluteUrl = (path: string) =>
  path.startsWith('http') ? path : `${SITE_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`;

/** Canonical URL of the homepage in a locale. Never the bare origin, which redirects. */
export const homeUrl = (lang: Lang) => `${SITE_ORIGIN}/${lang}/`;

const postalAddress = {
  '@type': 'PostalAddress',
  addressLocality: LOCATION.city,
  addressRegion: LOCATION.region,
  addressCountry: LOCATION.countryCode,
};

const areaServed = AREAS_SERVED.map(name =>
  name === 'Latin America' ? { '@type': 'Place', name } : { '@type': 'Country', name }
);

interface PersonInput {
  lang: Lang;
  jobTitle: string;
  description: string;
  imageUrl: string;
}

export function personSchema({ lang, jobTitle, description, imageUrl }: PersonInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Juan Almeida',
    givenName: 'Juan',
    familyName: 'Almeida',
    jobTitle,
    description,
    url: homeUrl(lang),
    image: absoluteUrl(imageUrl),
    email: `mailto:${CONTACT_EMAIL}`,
    address: postalAddress,
    homeLocation: {
      '@type': 'Place',
      name: `${LOCATION.city}, ${LOCATION.country}`,
      address: postalAddress,
    },
    nationality: { '@type': 'Country', name: LOCATION.country },
    sameAs: Object.values(SOCIAL),
    knowsAbout: [
      'Artificial Intelligence',
      'AI Agents',
      'Large Language Models',
      'LLM Integration',
      'Retrieval-Augmented Generation',
      'LangGraph',
      'LangChain',
      'Workflow Automation',
      'Voice AI',
      'Product Management',
      'Full-Stack Development',
      'TypeScript',
      'Python',
      'React',
      'Next.js',
      'Vue.js',
      'Node.js',
      'Django',
      'GraphQL',
      'PostgreSQL',
      'AWS',
      'Terraform',
      'CI/CD',
      'System Design',
    ],
    knowsLanguage: [
      { '@type': 'Language', name: 'English', alternateName: 'en' },
      { '@type': 'Language', name: 'Spanish', alternateName: 'es' },
    ],
    hasOccupation: [
      {
        '@type': 'Occupation',
        name: 'AI Engineer',
        occupationLocation: areaServed,
        skills: 'AI agents, RAG pipelines, LLM integration, workflow automation',
      },
      {
        '@type': 'Occupation',
        name: 'Senior Software Engineer',
        occupationLocation: areaServed,
        skills: 'Full-stack development, TypeScript, Python, React, Django, AWS',
      },
      {
        '@type': 'Occupation',
        name: 'Tech Lead',
        occupationLocation: areaServed,
        skills: 'Product scoping, system design, delivery and infrastructure',
      },
    ],
    worksFor: [
      { '@type': 'Organization', name: 'Palo Alto Collaboration Company' },
      { '@id': BUSINESS_ID },
    ],
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Escuela Politécnica Nacional' },
  };
}

interface BusinessInput {
  lang: Lang;
  description: string;
  catalogName: string;
  services: { title: string; body: string }[];
}

/** JuaneloJGAC Tech: the consulting business clients actually hire. */
export function businessSchema({ lang, description, catalogName, services }: BusinessInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': BUSINESS_ID,
    name: 'JuaneloJGAC Tech',
    alternateName: 'Juan Almeida — AI engineering and product development',
    description,
    url: homeUrl(lang),
    founder: { '@id': PERSON_ID },
    employee: { '@id': PERSON_ID },
    address: postalAddress,
    areaServed,
    availableLanguage: ['English', 'Spanish'],
    knowsLanguage: ['en', 'es'],
    email: CONTACT_EMAIL,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: CONTACT_EMAIL,
      url: BOOKING_URL || homeUrl(lang),
      availableLanguage: ['English', 'Spanish'],
      areaServed: AREAS_SERVED,
    },
    ...(BOOKING_URL && {
      potentialAction: {
        '@type': 'ScheduleAction',
        name: lang === 'es' ? 'Agenda una llamada de 30 minutos' : 'Book a 30-minute call',
        target: BOOKING_URL,
      },
    }),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: catalogName,
      itemListElement: services.map(item => ({
        '@type': 'Offer',
        areaServed,
        itemOffered: {
          '@type': 'Service',
          name: item.title,
          description: item.body,
          provider: { '@id': BUSINESS_ID },
        },
      })),
    },
  };
}

export function faqSchema(items: { q: string; a: string }[], lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${homeUrl(lang)}#faq`,
    inLanguage: lang,
    mainEntity: items.map(item => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}
