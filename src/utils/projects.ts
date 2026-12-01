import type { ImageMetadata } from 'astro';

/**
 * Case studies live one per file in `src/content/projects/<slug>.json` so Keystatic can edit
 * them. The slug is the filename (Keystatic keeps it out of the file's data).
 */
export interface Project {
  slug: string;
  title: string;
  featured: boolean;
  description: string;
  category: string;
  tags: string[];
  image: string;
  links: { github?: string; live?: string };
  /** Path under `/src/assets/images/` (Keystatic image field) or a bare filename there. */
  heroImage: string;
  metadata: {
    role: string;
    duration: string;
    techStack: string[];
    target: string;
  };
  challenge: string[];
  solution: {
    narrative: string[];
    features: { title: string; description: string }[];
  };
  implementation: {
    description: string;
    techPills: { label: string; color: string }[];
    codeSnippet: { language: string; code: string };
  };
  results: {
    metrics: { value: string; label: string }[];
    narrative: string;
  };
  inheritanceStory?: unknown;
}

const files = import.meta.glob<{ default: Omit<Project, 'slug'> }>('/src/content/projects/*.json', {
  eager: true,
});

export const projects: Project[] = Object.entries(files)
  .map(([path, mod]) => ({
    ...mod.default,
    slug: path
      .split('/')
      .pop()!
      .replace(/\.json$/, ''),
  }))
  .sort((a, b) => a.slug.localeCompare(b.slug));

const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/images/**/*.{jpg,jpeg,png,webp}',
  { eager: true }
);

/** Resolve a case study image (full `/src/assets/images/...` path or bare filename). */
export function resolveProjectImage(value: string): ImageMetadata {
  const key = value.startsWith('/src/') ? value : `/src/assets/images/${value}`;
  const mod = images[key];
  if (!mod) {
    throw new Error(`Image not found: ${key}. Available: ${Object.keys(images).join(', ')}`);
  }
  return mod.default;
}
