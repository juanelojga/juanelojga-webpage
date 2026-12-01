export interface BlogCardPost {
  title: string;
  date: string;
  tags: string[];
  summary: string;
  slug: string;
  category: string;
  readingTime?: number;
}

interface BlogCardProps {
  post: BlogCardPost;
  lang: string;
  categoryLabel: string;
  readingTimeLabel: string;
  className?: string;
}

export function formatPostDate(date: string, lang: string): string {
  return new Date(date).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export default function BlogCard({
  post,
  lang,
  categoryLabel,
  readingTimeLabel,
  className,
}: BlogCardProps) {
  const readingTime = readingTimeLabel.replace('{minutes}', String(post.readingTime ?? 1));

  return (
    <article className={`h-full bg-surface-primary ${className ?? ''}`}>
      <a
        href={`/${lang}/blog/${post.slug}/`}
        className="group flex h-full min-h-[16rem] flex-col gap-3.5 px-4 py-7 no-underline transition-colors hover:bg-surface-secondary md:px-8"
      >
        <span className="font-mono text-xs uppercase text-text-muted">
          {categoryLabel} · <time dateTime={post.date}>{formatPostDate(post.date, lang)}</time> ·{' '}
          {readingTime}
        </span>
        <h3 className="mt-4 text-xl font-medium leading-snug tracking-[-0.015em] text-text-primary transition-colors group-hover:text-accent">
          {post.title}
        </h3>
        <p className="line-clamp-3 text-[15px] text-text-secondary">{post.summary}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {post.tags.slice(0, 3).map(tag => (
            <li key={tag} className="chip chip-sm">
              {tag}
            </li>
          ))}
        </ul>
      </a>
    </article>
  );
}
