import { describe, it, expect } from 'vitest';
import en from '../../i18n/en.json';
import es from '../../i18n/es.json';
import { BOOKING_URL, SOCIAL } from '../../config/site';
import {
  BUSINESS_ID,
  PERSON_ID,
  SITE_ORIGIN,
  businessSchema,
  faqSchema,
  homeUrl,
  personSchema,
} from '../seo';
import { buildLlmsFullTxt, buildLlmsTxt, type LlmsPost } from '../llms';
import { projects } from '../projects';

describe('seo helpers', () => {
  it('never uses the redirecting bare origin as a home URL', () => {
    expect(homeUrl('en')).toBe(`${SITE_ORIGIN}/en/`);
    expect(homeUrl('es')).toBe(`${SITE_ORIGIN}/es/`);
  });

  it('builds a Person located in Quito, Ecuador with social profiles from config', () => {
    const person = personSchema({
      lang: 'en',
      jobTitle: en.seo.jobTitle,
      description: en.seo.description,
      imageUrl: '/_astro/portrait.jpg',
    });
    expect(person['@id']).toBe(PERSON_ID);
    expect(person.address).toMatchObject({ addressLocality: 'Quito', addressCountry: 'EC' });
    expect(person.sameAs).toEqual(Object.values(SOCIAL));
    expect(person.image).toBe(`${SITE_ORIGIN}/_astro/portrait.jpg`);
  });

  it.each([
    ['en', en],
    ['es', es],
  ] as const)('%s business schema serves the US and Latin America and links booking', (lang, t) => {
    const business = businessSchema({
      lang,
      description: t.seo.description,
      catalogName: t.home.services.title,
      services: t.home.services.items,
    });
    expect(business['@id']).toBe(BUSINESS_ID);
    const served = business.areaServed.map(a => a.name);
    expect(served).toEqual(expect.arrayContaining(['United States', 'Ecuador', 'Latin America']));
    expect(business.hasOfferCatalog.itemListElement).toHaveLength(t.home.services.items.length);
    if (BOOKING_URL) expect(business.potentialAction?.target).toBe(BOOKING_URL);
  });

  it.each([
    ['en', en],
    ['es', es],
  ] as const)('%s FAQ schema mirrors the visible FAQ', (lang, t) => {
    const faq = faqSchema(t.home.faq.items, lang);
    expect(faq.mainEntity.map(q => q.name)).toEqual(t.home.faq.items.map(i => i.q));
  });
});

describe('llms.txt', () => {
  const posts: LlmsPost[] = [
    {
      title: 'A post',
      summary: 'About things.',
      date: new Date('2026-03-10'),
      slug: 'a-post',
      lang: 'en',
    },
  ];
  const short = buildLlmsTxt(posts);
  const full = buildLlmsFullTxt(posts);

  it('leads with how to hire, location and markets', () => {
    for (const text of [short, full]) {
      expect(text.startsWith('# Juan Almeida')).toBe(true);
      expect(text).toContain('Quito, Ecuador');
      expect(text).toContain('United States');
      expect(text).toContain('Latin America');
      if (BOOKING_URL) expect(text).toContain(BOOKING_URL);
    }
  });

  it('links every case study at its real /projects/ URL', () => {
    for (const project of projects.filter(p => p.metadata)) {
      expect(short).toContain(`${SITE_ORIGIN}/en/projects/${project.slug}/`);
    }
    expect(short).not.toContain('/case-study/');
  });

  it('lists blog posts and includes the FAQ in the full version', () => {
    expect(short).toContain(`${SITE_ORIGIN}/en/blog/a-post/`);
    expect(full).toContain(en.home.faq.items[0].q);
    expect(full).toContain(en.resume.experience[0].company);
  });
});
