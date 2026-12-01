import { useState, useMemo } from 'react';
import BlogCard, { formatPostDate } from './BlogCard';
import type { BlogCardPost } from './BlogCard';

interface BlogLabels {
  filterAll: string;
  filterByTag: string;
  noPostsFound: string;
  readingTime: string;
  previousPage: string;
  nextPage: string;
  pageOf: string;
  pagination: string;
  latest: string;
  readPost: string;
  categories: Record<string, string>;
}

interface BlogIndexProps {
  posts: BlogCardPost[];
  categories: string[];
  lang: string;
  labels: BlogLabels;
  postsPerPage: number;
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

export default function BlogIndex({
  posts,
  categories,
  lang,
  labels,
  postsPerPage,
}: BlogIndexProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const categoryLabel = (category: string) => labels.categories[category] ?? category;

  // The newest post leads the unfiltered list as a large feature card.
  const featured = activeCategory === null ? posts[0] : undefined;

  const listPosts = useMemo(() => {
    if (!activeCategory) return posts.slice(1);
    return posts.filter(p => p.category === activeCategory);
  }, [posts, activeCategory]);

  const totalPages = Math.max(1, Math.ceil(listPosts.length / postsPerPage));
  const page = Math.min(currentPage, totalPages);
  const paginatedPosts = listPosts.slice((page - 1) * postsPerPage, page * postsPerPage);

  const selectCategory = (category: string | null) => {
    setActiveCategory(category);
    setCurrentPage(1);
  };

  const pageLabel = labels.pageOf
    .replace('{current}', String(page))
    .replace('{total}', String(totalPages));

  const filterClass = (active: boolean) =>
    `min-h-11 shrink-0 cursor-pointer rounded-full border px-4 font-mono text-xs uppercase transition-colors ${
      active
        ? 'border-accent bg-accent text-on-accent'
        : 'border-border-strong bg-surface-primary text-text-secondary hover:border-accent hover:text-accent'
    }`;

  const pagerClass =
    'btn btn-md btn-ghost cursor-pointer disabled:cursor-not-allowed disabled:opacity-40';

  // Widen the last card so the hairline grid has no empty cell at md (2 cols) or lg (3 cols).
  const count = paginatedPosts.length;
  const lastSpan = [
    count % 2 === 1 ? 'md:col-span-2' : '',
    count % 3 === 1 ? 'lg:col-span-3' : count % 3 === 2 ? 'lg:col-span-2' : 'lg:col-span-1',
  ].join(' ');

  return (
    <div className="flex flex-col">
      <div
        role="group"
        aria-label={labels.filterByTag}
        className="flex flex-wrap gap-2 border-b border-border px-4 py-5 md:px-8"
      >
        <button
          type="button"
          aria-pressed={activeCategory === null}
          onClick={() => selectCategory(null)}
          className={filterClass(activeCategory === null)}
        >
          {labels.filterAll}
        </button>
        {categories.map(category => (
          <button
            key={category}
            type="button"
            aria-pressed={activeCategory === category}
            onClick={() => selectCategory(category)}
            className={filterClass(activeCategory === category)}
          >
            {categoryLabel(category)}
          </button>
        ))}
      </div>

      {featured && page === 1 && (
        <a
          href={`/${lang}/blog/${featured.slug}/`}
          data-testid="featured-post"
          className="group relative flex flex-col gap-8 overflow-hidden border-b border-border px-4 py-10 no-underline md:px-8 md:py-14 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:py-16"
        >
          <span aria-hidden="true" className="featured-grid grid-fine absolute inset-0" />
          <span className="relative flex min-w-0 flex-col gap-[1.125rem] lg:flex-1">
            <span className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase text-text-secondary">
              <span className="rounded-md bg-accent px-2 py-[3px] text-on-accent">
                {labels.latest}
              </span>
              <span>
                {categoryLabel(featured.category)} ·{' '}
                <time dateTime={featured.date}>{formatPostDate(featured.date, lang)}</time> ·{' '}
                {labels.readingTime.replace('{minutes}', String(featured.readingTime ?? 1))}
              </span>
            </span>
            <h2 className="max-w-3xl text-balance text-subsection text-text-primary transition-colors group-hover:text-accent">
              {featured.title}
            </h2>
            <span className="max-w-2xl text-text-secondary">{featured.summary}</span>
          </span>
          <span className="btn btn-md btn-accent relative self-start lg:self-auto">
            {labels.readPost}
            <ArrowIcon />
          </span>
        </a>
      )}

      {paginatedPosts.length === 0 && !featured && (
        <p className="px-4 py-16 text-center text-text-secondary">{labels.noPostsFound}</p>
      )}

      {paginatedPosts.length > 0 && (
        <div className="grid gap-px bg-border md:grid-cols-2 lg:grid-cols-3">
          {paginatedPosts.map((post, i) => (
            <BlogCard
              key={post.slug}
              post={post}
              lang={lang}
              categoryLabel={categoryLabel(post.category)}
              readingTimeLabel={labels.readingTime}
              className={i === count - 1 ? lastSpan : undefined}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav
          aria-label={labels.pagination}
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-5 md:px-8"
        >
          <span className="font-mono text-xs uppercase text-text-muted">{pageLabel}</span>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setCurrentPage(Math.max(1, page - 1))}
              disabled={page <= 1}
              className={pagerClass}
            >
              {labels.previousPage}
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className={pagerClass}
            >
              {labels.nextPage}
              <ArrowIcon />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
