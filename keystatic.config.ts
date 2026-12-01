import { collection, config, fields } from '@keystatic/core';

/**
 * Keystatic edits the repo's own content files.
 * - `pnpm dev`: local mode, saves straight to disk at localhost:4321/keystatic.
 * - Production (Netlify): GitHub mode, saves are commits to the repo. Sign-in is limited to the
 *   GitHub logins in KEYSTATIC_ALLOWED_USERS (see src/middleware.ts). Setup: docs/keystatic.md.
 *
 * Field lists mirror the schemas in src/content.config.ts and src/utils/projects.ts: a field that
 * is not modelled here is dropped when an entry is saved.
 */

const CATEGORIES = ['ai', 'architecture', 'backend', 'career', 'devops', 'frontend'];

function blogCollection(lang: 'en' | 'es', label: string) {
  return collection({
    label,
    path: `src/content/blog/${lang}/*`,
    slugField: 'title',
    entryLayout: 'content',
    format: { contentField: 'content' },
    columns: ['title', 'date'],
    schema: {
      title: fields.slug({
        name: { label: 'Title' },
        slug: {
          label: 'URL slug',
          description: 'Use the same slug in English and Spanish so the posts link to each other.',
        },
      }),
      date: fields.date({ label: 'Published', validation: { isRequired: true } }),
      dateModified: fields.date({ label: 'Last updated' }),
      summary: fields.text({
        label: 'Summary',
        multiline: true,
        validation: { length: { min: 1 } },
      }),
      category: fields.select({
        label: 'Category',
        options: CATEGORIES.map(value => ({ label: value, value })),
        defaultValue: 'ai',
      }),
      tags: fields.array(fields.text({ label: 'Tag' }), {
        label: 'Tags',
        itemLabel: props => props.value,
      }),
      language: fields.select({
        label: 'Language',
        options: [{ label: lang === 'en' ? 'English' : 'Spanish', value: lang }],
        defaultValue: lang,
      }),
      draft: fields.checkbox({ label: 'Draft', description: 'Hide from the site' }),
      readingTime: fields.integer({ label: 'Reading time (minutes)' }),
      faq: fields.array(
        fields.object({
          question: fields.text({ label: 'Question' }),
          answer: fields.text({ label: 'Answer', multiline: true }),
        }),
        { label: 'FAQ', itemLabel: props => props.fields.question.value }
      ),
      sources: fields.array(
        fields.object({
          title: fields.text({ label: 'Title' }),
          url: fields.url({ label: 'URL', validation: { isRequired: true } }),
          publisher: fields.text({ label: 'Publisher' }),
          publishedAt: fields.text({ label: 'Published at' }),
          sourceType: fields.select({
            label: 'Type',
            options: [
              { label: 'Primary', value: 'primary' },
              { label: 'Reporting', value: 'reporting' },
              { label: 'Analysis', value: 'analysis' },
            ],
            defaultValue: 'primary',
          }),
        }),
        { label: 'Sources', itemLabel: props => props.fields.title.value }
      ),
      content: fields.markdoc({ label: 'Content', extension: 'md' }),
    },
  });
}

const textList = (label: string, itemLabel: string, multiline = false) =>
  fields.array(fields.text({ label: itemLabel, multiline }), {
    label,
    itemLabel: props => props.value.slice(0, 80),
  });

const caseStudies = collection({
  label: 'Case studies',
  path: 'src/content/projects/*',
  slugField: 'title',
  format: { data: 'json' },
  columns: ['title', 'category'],
  schema: {
    title: fields.slug({ name: { label: 'Title' }, slug: { label: 'URL slug' } }),
    featured: fields.checkbox({ label: 'Featured' }),
    description: fields.text({ label: 'Description', multiline: true }),
    category: fields.text({ label: 'Category' }),
    tags: textList('Tags', 'Tag'),
    image: fields.text({ label: 'Thumbnail path (legacy)' }),
    links: fields.object(
      {
        github: fields.text({ label: 'GitHub' }),
      },
      { label: 'Links' }
    ),
    heroImage: fields.image({
      label: 'Hero image',
      directory: 'src/assets/images',
      publicPath: '/src/assets/images/',
      validation: { isRequired: true },
    }),
    metadata: fields.object(
      {
        role: fields.text({ label: 'Role' }),
        duration: fields.text({ label: 'Duration' }),
        techStack: textList('Tech stack', 'Technology'),
        target: fields.text({ label: 'Target client' }),
      },
      { label: 'Overview' }
    ),
    challenge: textList('Challenge', 'Paragraph', true),
    solution: fields.object(
      {
        narrative: textList('Narrative', 'Paragraph', true),
        features: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            description: fields.text({ label: 'Description', multiline: true }),
          }),
          { label: 'Features', itemLabel: props => props.fields.title.value }
        ),
      },
      { label: 'Solution' }
    ),
    implementation: fields.object(
      {
        description: fields.text({ label: 'Description', multiline: true }),
        techPills: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            color: fields.text({ label: 'Color' }),
          }),
          { label: 'Tech pills', itemLabel: props => props.fields.label.value }
        ),
        codeSnippet: fields.object(
          {
            language: fields.text({ label: 'Language' }),
            code: fields.text({ label: 'Code', multiline: true }),
          },
          { label: 'Code snippet' }
        ),
      },
      { label: 'Implementation' }
    ),
    results: fields.object(
      {
        metrics: fields.array(
          fields.object({
            value: fields.text({ label: 'Value' }),
            label: fields.text({ label: 'Label' }),
          }),
          {
            label: 'Metrics',
            itemLabel: props => `${props.fields.value.value} ${props.fields.label.value}`,
          }
        ),
        narrative: fields.text({ label: 'Narrative', multiline: true }),
      },
      { label: 'Results' }
    ),
    inheritanceStory: fields.object(
      {
        parentClass: fields.object(
          {
            name: fields.text({ label: 'Name' }),
            description: fields.text({ label: 'Description', multiline: true }),
            icon: fields.text({ label: 'Icon' }),
          },
          { label: 'Parent class' }
        ),
        inheritedTraits: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            evidence: fields.text({ label: 'Evidence', multiline: true }),
            origin: fields.text({ label: 'Origin' }),
          }),
          { label: 'Inherited traits', itemLabel: props => props.fields.label.value }
        ),
        overrides: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            description: fields.text({ label: 'Description', multiline: true }),
            proofMetric: fields.text({ label: 'Proof metric' }),
            relatedTraits: textList('Related traits', 'Trait'),
          }),
          { label: 'Overrides', itemLabel: props => props.fields.label.value }
        ),
        resultingIdentity: fields.text({ label: 'Resulting identity', multiline: true }),
      },
      { label: 'Inheritance story' }
    ),
  },
});

export default config({
  // GitHub mode in production. In dev it's local unless PUBLIC_KEYSTATIC_STORAGE=github, which is
  // how the GitHub App is created (Keystatic's setup flow only runs on a dev server).
  storage:
    import.meta.env.DEV && import.meta.env.PUBLIC_KEYSTATIC_STORAGE !== 'github'
      ? { kind: 'local' }
      : { kind: 'github', repo: { owner: 'juanelojga', name: 'juanelojga-webpage' } },
  ui: {
    brand: { name: 'juanelojga.com' },
    navigation: {
      Blog: ['blogEn', 'blogEs'],
      Work: ['caseStudies'],
    },
  },
  collections: {
    blogEn: blogCollection('en', 'Blog (English)'),
    blogEs: blogCollection('es', 'Blog (Spanish)'),
    caseStudies,
  },
});
