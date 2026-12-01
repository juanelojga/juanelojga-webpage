import en from '../i18n/en.json';
import es from '../i18n/es.json';
import {
  CONTACT_EMAIL,
  CORE_STACK,
  SOCIAL,
  ctaHref,
  resumePageUrl,
  resumePdfUrl,
} from '../config/site';
import { projects } from './projects';
import { SITE_ORIGIN } from './seo';

/**
 * Data behind the WebMCP tools (`src/components/WebMcp.astro`), served as
 * `/[lang]/agent-data.json`. Client-facing framing comes from the translations;
 * case-study detail (English only) comes from `src/content/projects/`.
 */

export type AgentLang = 'en' | 'es';

export { SITE_ORIGIN };

interface WorkItem {
  slug: string;
  name: string;
  tag: string;
  title: string;
  body: string;
  metrics: { value: string; label: string }[];
}

export interface AgentCaseStudy {
  slug: string;
  name: string;
  sector: string;
  headline: string;
  summary: string;
  metrics: { value: string; label: string }[];
  url: string;
  details: {
    role: string;
    duration: string;
    techStack: string[];
    challenge: string[];
    results: string;
  };
}

export interface AgentData {
  lang: AgentLang;
  person: { name: string; headline: string };
  services: { title: string; body: string }[];
  caseStudies: AgentCaseStudy[];
  contact: {
    bookingUrl: string;
    email: string;
    linkedin: string;
    github: string;
    whatToExpect: string;
    languageNote: string;
  };
  resume: {
    headline: string;
    summary: string;
    coreStack: string[];
    pageUrl: string;
    pdfUrl: string;
  };
}

const absolute = (path: string) => (path.startsWith('http') ? path : `${SITE_ORIGIN}${path}`);

export function buildAgentData(lang: AgentLang): AgentData {
  const t = lang === 'es' ? es : en;
  const workItems: WorkItem[] = t.home.work.items;

  const caseStudies = projects
    .filter(p => p.metadata)
    .map(project => {
      const framing = workItems.find(item => item.slug === project.slug);
      return {
        slug: project.slug,
        name: framing?.name ?? project.title,
        sector: framing?.tag ?? project.category,
        headline: framing?.title ?? project.title,
        summary: framing?.body ?? project.description,
        metrics: framing?.metrics ?? project.results.metrics,
        url: absolute(`/${lang}/projects/${project.slug}/`),
        details: {
          role: project.metadata.role,
          duration: project.metadata.duration,
          techStack: project.metadata.techStack,
          challenge: project.challenge,
          results: project.results.narrative,
        },
      };
    })
    // Keep the homepage order (strongest work first); unframed studies go last.
    .sort((a, b) => {
      const rank = (slug: string) => {
        const i = workItems.findIndex(item => item.slug === slug);
        return i === -1 ? Number.MAX_SAFE_INTEGER : i;
      };
      return rank(a.slug) - rank(b.slug);
    });

  return {
    lang,
    person: { name: 'Juan Almeida', headline: t.resume.headline },
    services: t.home.services.items.map(({ title, body }) => ({ title, body })),
    caseStudies,
    contact: {
      bookingUrl: absolute(ctaHref(lang)),
      email: CONTACT_EMAIL,
      linkedin: SOCIAL.linkedin,
      github: SOCIAL.github,
      whatToExpect: t.home.contact.body,
      languageNote: t.home.contact.languageNote,
    },
    resume: {
      headline: t.resume.headline,
      summary: t.resume.summary,
      coreStack: CORE_STACK,
      pageUrl: absolute(resumePageUrl(lang)),
      pdfUrl: absolute(resumePdfUrl(lang)),
    },
  };
}
