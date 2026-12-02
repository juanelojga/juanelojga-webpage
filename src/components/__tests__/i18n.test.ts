import { describe, it, expect } from 'vitest';
import enJson from '../../i18n/en.json';
import esJson from '../../i18n/es.json';
import { projects } from '../../utils/projects';

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Flatten a translation tree into "a.b[0].c" paths so both locales can be compared. */
function keyPaths(value: Json, prefix = ''): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, i) => keyPaths(item, `${prefix}[${i}]`));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) =>
      keyPaths(child, prefix ? `${prefix}.${key}` : key)
    );
  }
  return [prefix];
}

function leafValues(value: Json): string[] {
  if (Array.isArray(value)) return value.flatMap(leafValues);
  if (value && typeof value === 'object') return Object.values(value).flatMap(leafValues);
  return [String(value)];
}

describe('translations', () => {
  it('en and es have identical key structures', () => {
    expect(keyPaths(esJson as Json).sort()).toEqual(keyPaths(enJson as Json).sort());
  });

  it.each([
    ['en', enJson],
    ['es', esJson],
  ])('%s has no empty strings', (_lang, json) => {
    for (const value of leafValues(json as Json)) {
      expect(value.trim()).not.toBe('');
    }
  });

  it.each([
    ['en', enJson],
    ['es', esJson],
  ])('%s has the sections the homepage renders', (_lang, json) => {
    expect(Object.keys(json.home).sort()).toEqual(
      [
        'contact',
        'dock',
        'faq',
        'fit',
        'hero',
        'hiring',
        'process',
        'proof',
        'sectors',
        'security',
        'services',
        'thanks',
        'work',
        'writing',
      ].sort()
    );
    expect(json.home.services.items).toHaveLength(4);
    expect(json.home.process.steps).toHaveLength(4);
    expect(json.home.proof.items).toHaveLength(4);
    expect(json.home.sectors.items).toHaveLength(6);
    expect(json.home.fit.models).toHaveLength(3);
    expect(json.home.security.items).toHaveLength(4);
  });

  it.each([
    ['en', enJson],
    ['es', esJson],
  ])('%s services each point at a real case study as their example', (_lang, json) => {
    const cards = json.home.work.items.map(item => item.slug);
    for (const service of json.home.services.items) {
      expect(cards).toContain(service.example);
    }
  });

  it.each([
    ['en', enJson],
    ['es', esJson],
  ])('%s case-study cards all point at a real project', (_lang, json) => {
    const slugs = projects.map(p => p.slug);
    for (const item of json.home.work.items) {
      expect(slugs).toContain(item.slug);
      expect(item.metrics.length).toBeGreaterThan(0);
    }
  });

  it('every project has exactly one homepage card in both locales', () => {
    // Featured projects render as large cards, the rest in the compact grid.
    const slugs = projects.map(p => p.slug);
    for (const json of [enJson, esJson]) {
      const cards = json.home.work.items.map(item => item.slug);
      expect([...cards].sort()).toEqual([...slugs].sort());
    }
  });

  it('lists featured case studies before the rest', () => {
    const featured = new Set(projects.filter(p => p.featured).map(p => p.slug));
    for (const json of [enJson, esJson]) {
      const flags = json.home.work.items.map(item => featured.has(item.slug));
      expect(flags).toEqual([...flags].sort((a, b) => Number(b) - Number(a)));
    }
  });

  it('keeps the resume facts identical across locales', () => {
    const facts = (json: typeof enJson) => ({
      experience: json.resume.experience.map(e => [e.company, e.stack]),
      certifications: json.resume.certifications.map(c => c.name),
    });
    expect(enJson.resume.experience.length).toBeGreaterThanOrEqual(4);
    expect(facts(esJson)).toEqual(facts(enJson));
  });

  it('keeps the same metric values across locales', () => {
    const numeric = (json: typeof enJson) =>
      json.home.proof.items.map(item => item.value).filter(value => /\d/.test(value));
    expect(numeric(esJson)).toEqual(numeric(enJson));
  });
});
