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
}

export function formatPostDate(date: string, lang: string): string {
  return new Date(date).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export default function BlogCard({ post, lang, categoryLabel, readingTimeLabel }: BlogCardProps) {
  const readingTime = readingTimeLabel.replace('{minutes}', String(post.readingTime ?? 1));

  return (
    <article className="h-full">
      <a
        href={`/${lang}/blog/${post.slug}/`}
        className="card flex h-full min-h-[15.5rem] flex-col gap-3.5 rounded-[22px] p-6 no-underline md:p-[1.625rem]"
      >
        <span className="font-mono text-[13px] text-text-muted">
          {categoryLabel} · <time dateTime={post.date}>{formatPostDate(post.date, lang)}</time> ·{' '}
          {readingTime}
        </span>
        <h3 className="text-[1.4375rem] font-semibold leading-[1.18] tracking-[-0.03em] text-text-primary">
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
