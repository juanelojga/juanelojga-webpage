import { getBlogPostsByLang, getPostSlug } from '../utils/blog';
import { buildLlmsFullTxt, type LlmsPost } from '../utils/llms';

/** Generated from site data so it never drifts from the pages (see src/utils/llms.ts). */
export async function GET() {
  const posts: LlmsPost[] = (await getBlogPostsByLang('en')).map(post => ({
    title: post.data.title,
    summary: post.data.summary,
    date: post.data.date,
    slug: getPostSlug(post),
    lang: 'en',
  }));
  return new Response(buildLlmsFullTxt(posts), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
