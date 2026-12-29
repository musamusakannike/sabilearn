import type { Metadata } from 'next';
import Link from 'next/link';
import BlogPostCard from '@/components/blog/BlogPostCard';
import PublicShell, { PublicTitle } from '@/components/ui/PublicShell';
import { fetchBlogPosts, fetchBlogCategories, SITE_URL } from '@/lib/blog-server';

export const metadata: Metadata = {
  title: 'Blog — Study Guides, Learning Science & Tech Tutorials',
  description:
    'Practical study guides, learning techniques, and tech tutorials designed for Nigerian learners to study faster and sabi skills for life.',
  keywords: [
    'study techniques Nigeria',
    'learning science',
    'SabiLearn blog',
    'tech tutorials Nigeria',
    'study guides',
    'exam preparation Nigeria',
    'how to study smarter',
  ],
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    title: 'The SabiLearn Blog — Study Smarter, Learn Faster',
    description:
      'Practical study guides, learning science, and how-tos to help you learn faster and sabi it for life.',
    url: `${SITE_URL}/blog`,
    siteName: 'SabiLearn',
    locale: 'en_NG',
    type: 'website',
    images: [
      {
        url: `${SITE_URL}/blog/blog-og.jpeg`,
        secureUrl: `${SITE_URL}/blog/blog-og.jpeg`,
        width: 1200,
        height: 630,
        alt: 'The SabiLearn Blog — Study Smarter, Learn Faster',
        type: 'image/jpeg',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The SabiLearn Blog — Study Smarter, Learn Faster',
    description:
      'Practical study guides, learning science, and how-tos to help you learn faster and sabi it for life.',
    site: '@sabilearn',
    creator: '@sabilearn',
    images: [
      {
        url: `${SITE_URL}/blog/blog-og.jpeg`,
        alt: 'The SabiLearn Blog — Study Smarter, Learn Faster',
        width: 1200,
        height: 630,
      },
    ],
  },
};

interface BlogPageProps {
  searchParams: Promise<{ page?: string; category?: string; search?: string }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { page: pageParam, category = 'all', search = '' } = await searchParams;
  const page = parseInt(pageParam || '1', 10) || 1;

  const [{ data: posts, pagination }, categories] = await Promise.all([
    fetchBlogPosts({ page, limit: 9, category, search: search || undefined }),
    fetchBlogCategories(),
  ]);

  const buildHref = (next: { page?: number; category?: string }) => {
    const params = new URLSearchParams();
    const nextCategory = next.category ?? category;
    if (search) params.set('search', search);
    if (nextCategory !== 'all') params.set('category', nextCategory);
    if (next.page && next.page > 1) params.set('page', String(next.page));
    const query = params.toString();
    return query ? `/blog?${query}` : '/blog';
  };

  // The newest post leads, but only on the plain first page.
  const leads = page === 1 && !search && category === 'all';
  const [first, ...others] = posts;
  const list = leads ? others : posts;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
        ],
      },
      {
        '@type': 'Blog',
        name: 'The SabiLearn Blog',
        url: `${SITE_URL}/blog`,
        description:
          'Practical study guides, learning science, and how-tos to help you learn faster and sabi it for life.',
        blogPost: posts.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          url: `${SITE_URL}/blog/${post.slug}`,
          datePublished: post.publishedAt || undefined,
          dateModified: post.updatedAt,
          description: post.excerpt,
        })),
      },
    ],
  };

  return (
    <PublicShell active="Blog" jsonLd={jsonLd}>
      <PublicTitle>Blog</PublicTitle>
      <p className="mt-5 max-w-[56ch] text-lg">Study guides, ways to learn faster, and tech tutorials for Nigerian learners.</p>

      <form action="/blog" role="search" className="mt-8 flex max-w-xl gap-3">
        {category !== 'all' && <input type="hidden" name="category" value={category} />}
        <input key={search} type="search" name="search" defaultValue={search} aria-label="Search the blog" placeholder="Search the blog" className="field min-w-0 flex-1" />
        <button type="submit" className="btn btn-ink">
          Search
        </button>
      </form>

      {categories.length > 0 && (
        <nav aria-label="Blog topics" data-scroll className="no-scrollbar -mx-5 mt-8 flex gap-6 overflow-x-auto border-b px-5 sm:mx-0 sm:px-0">
          {['all', ...categories].map((name) => (
            <Link
              key={name}
              href={buildHref({ category: name })}
              aria-current={category === name ? 'page' : undefined}
              className={`flex min-h-12 shrink-0 items-center border-b-[3px] font-semibold ${
                category === name ? 'text-(--ink-900) [--rule:var(--brand-violet)]' : '[--rule:transparent] hover:text-(--ink-900)'
              }`}
            >
              {name === 'all' ? 'Everything' : name.charAt(0).toUpperCase() + name.slice(1)}
            </Link>
          ))}
        </nav>
      )}

      {search && (
        <p className="mt-6 text-lg">
          Results for <strong className="font-semibold text-(--ink-900)">{search}</strong>.{' '}
          <Link href="/blog" className="text-link">
            Show everything
          </Link>
        </p>
      )}

      {posts.length === 0 ? (
        <p className="mt-10 text-lg">{search || category !== 'all' ? 'No post matches. Try another word or topic.' : 'There are no posts to show right now.'}</p>
      ) : (
        <>
          {leads && first && (
            <div className="mt-10">
              <BlogPostCard post={first} lead />
            </div>
          )}
          {list.length > 0 && (
            <ul className={`border-t ${leads ? 'mt-14 [--rule:var(--ink-900)]' : 'mt-6 [--rule:transparent]'}`}>
              {list.map((post) => (
                <li key={post._id} className="border-b [--rule:var(--line)]">
                  <BlogPostCard post={post} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {pagination.pages > 1 && (
        <nav aria-label="Pages" className="mt-10 flex items-center gap-4">
          {page > 1 && (
            <Link href={buildHref({ page: page - 1 })} className="btn btn-outline">
              Newer
            </Link>
          )}
          <span>
            Page {page} of {pagination.pages}
          </span>
          {page < pagination.pages && (
            <Link href={buildHref({ page: page + 1 })} className="btn btn-outline">
              Older
            </Link>
          )}
        </nav>
      )}
    </PublicShell>
  );
}
