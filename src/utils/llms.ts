import en from '../i18n/en.json';
import { BOOKING_URL, CONTACT_EMAIL, SOCIAL } from '../config/site';
import { buildAgentData } from './agentData';
import { AREAS_SERVED, LOCATION, SITE_ORIGIN } from './seo';

/**
 * Builds /llms.txt and /llms-full.txt from the same data the pages render, so the files
 * AI assistants read can never drift from the site. Selling comes first: who Juan is,
 * where he works, what to hire him for and how to book; recruiter detail follows.
 */

export interface LlmsPost {
  title: string;
  summary: string;
  date: Date;
  slug: string;
  lang: 'en' | 'es';
}

const bookingUrl = BOOKING_URL || `${SITE_ORIGIN}/en/#contact`;
const isoDate = (d: Date) => d.toISOString().slice(0, 10);

function header(): string[] {
  return [
    '# Juan Almeida — AI Engineer & Full-Stack Developer (JuaneloJGAC Tech)',
    '',
    `> ${en.seo.description}`,
    '',
    `Juan Almeida is a freelance AI engineer, product manager and full-stack developer based in ${LOCATION.city}, ${LOCATION.country}. He builds AI agents, automation and complete web products for companies in the United States and Latin America, working in English or Spanish during US business hours (Ecuador is UTC-5, the same as US Eastern standard time). One person covers scoping, building and deployment.`,
    '',
    '## Hire Juan',
    '',
    `- Book a free 30-minute call: ${bookingUrl}`,
    `- Email: ${CONTACT_EMAIL}`,
    `- Based in: ${LOCATION.city}, ${LOCATION.country} (time zone ${LOCATION.timeZone})`,
    `- Serves: ${AREAS_SERVED.join(', ')}`,
    '- Languages: English (professional), Spanish (native)',
    '- Engagements: fixed-scope first phase, then fixed-price milestones or a monthly retainer',
    `- Website: ${SITE_ORIGIN}/en/ (Spanish: ${SITE_ORIGIN}/es/)`,
    `- LinkedIn: ${SOCIAL.linkedin}`,
    `- GitHub: ${SOCIAL.github}`,
  ];
}

function services(full: boolean): string[] {
  const data = buildAgentData('en');
  return [
    '',
    '## Services',
    '',
    ...data.services.map(s => (full ? `- **${s.title}**: ${s.body}` : `- ${s.title}: ${s.body}`)),
  ];
}

function caseStudies(full: boolean): string[] {
  const data = buildAgentData('en');
  const lines = ['', '## Case studies', ''];
  for (const study of data.caseStudies) {
    const metrics = study.metrics.map(m => `${m.value} ${m.label}`).join('; ');
    if (!full) {
      lines.push(
        `- [${study.name}](${study.url}) (${study.sector}): ${study.headline}. ${metrics}`
      );
      continue;
    }
    lines.push(
      `### ${study.name} — ${study.headline}`,
      '',
      `- Sector: ${study.sector}`,
      `- URL: ${study.url}`,
      `- Role: ${study.details.role} · ${study.details.duration}`,
      `- Stack: ${study.details.techStack.join(', ')}`,
      `- Results: ${metrics}`,
      '',
      study.summary,
      '',
      study.details.results,
      ''
    );
  }
  lines.push(`All case studies: ${SITE_ORIGIN}/en/projects/`);
  return lines;
}

function faq(): string[] {
  return [
    '',
    '## FAQ',
    '',
    ...en.home.faq.items.flatMap(item => [`### ${item.q}`, '', item.a, '']),
  ];
}

function recruiters(full: boolean): string[] {
  const r = en.resume;
  const lines = [
    '',
    '## For recruiters',
    '',
    `${r.headline}. ${en.home.hiring.body}`,
    `${en.home.hiring.location}.`,
    '',
    `- Resume (web): ${SITE_ORIGIN}/en/resume/ (Spanish: ${SITE_ORIGIN}/es/resume/)`,
    `- Resume (PDF): ${SITE_ORIGIN}/documents/juan-almeida-resume-en.pdf`,
  ];
  if (!full) {
    lines.push(
      '',
      ...r.experience.map(e => `- ${e.company} — ${e.role} (${e.dates})`),
      ...r.certifications.map(c => `- ${c.name} (${c.issuer}, ${c.date})`)
    );
    return lines;
  }
  lines.push('', r.summary, '');
  for (const e of r.experience) {
    lines.push(`### ${e.company} — ${e.role} (${e.dates}, ${e.type})`, '');
    lines.push(...e.bullets.map(b => `- ${b}`));
    lines.push(`- Stack: ${e.stack.join(', ')}`, '');
  }
  lines.push(
    '### Certifications',
    '',
    ...r.certifications.map(c => `- ${c.name} (${c.issuer}, ${c.date})`),
    '',
    '### Education',
    '',
    `- ${r.education.degree}, ${r.education.school} (${r.education.dates})`
  );
  return lines;
}

function blog(posts: LlmsPost[], full: boolean): string[] {
  const english = posts.filter(p => p.lang === 'en');
  return [
    '',
    '## Writing',
    '',
    `Blog: ${SITE_ORIGIN}/en/blog/ (Spanish: ${SITE_ORIGIN}/es/blog/). RSS: ${SITE_ORIGIN}/en/blog/rss.xml`,
    '',
    ...english.map(p => {
      const url = `${SITE_ORIGIN}/en/blog/${p.slug}/`;
      return full
        ? `- [${p.title}](${url}) (${isoDate(p.date)}): ${p.summary}`
        : `- [${p.title}](${url})`;
    }),
  ];
}

function machineReadable(): string[] {
  return [
    '',
    '## Machine-readable data',
    '',
    `- ${SITE_ORIGIN}/en/agent-data.json and ${SITE_ORIGIN}/es/agent-data.json: services, case studies, contact and resume as JSON`,
    '- Every page registers read-only WebMCP tools: get_services, list_case_studies, get_case_study, get_contact_options, get_resume',
    `- Sitemap: ${SITE_ORIGIN}/sitemap-index.xml`,
  ];
}

export function buildLlmsTxt(posts: LlmsPost[]): string {
  return [
    ...header(),
    ...services(false),
    ...caseStudies(false),
    ...recruiters(false),
    ...blog(posts, false),
    ...machineReadable(),
    '',
    '## Optional',
    '',
    `- [Full profile](${SITE_ORIGIN}/llms-full.txt): every case study, the FAQ, full resume and blog summaries`,
    '',
  ].join('\n');
}

export function buildLlmsFullTxt(posts: LlmsPost[]): string {
  return [
    ...header(),
    ...services(true),
    ...faq(),
    ...caseStudies(true),
    ...recruiters(true),
    ...blog(posts, true),
    ...machineReadable(),
    '',
  ].join('\n');
}
