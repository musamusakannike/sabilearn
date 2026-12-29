import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BackLink } from '@/components/app/Page';
import PublicShell from '@/components/ui/PublicShell';
import BlogPostCard from '@/components/blog/BlogPostCard';
import { fetchBlogPostBySlug, SITE_URL } from '@/lib/blog-server';
import { formatDate } from '@/lib/time';

const MARKDOWN: Components = {
  // The title is the page's h1.
  h1: ({ children }) => <h2>{children}</h2>,
  // eslint-disable-next-line @next/next/no-img-element -- uploaded by authors, size not known ahead of time
  img: ({ src, alt }) => <img src={src} alt={alt || ''} loading="lazy" decoding="async" className="w-full rounded-md" />,
  pre: ({ children }) => (
    <pre tabIndex={0} data-scroll className="on-ink overflow-x-auto rounded-md bg-(--ink-900) p-5 font-mono text-[15px] leading-relaxed text-white">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div data-scroll tabIndex={0} role="group" aria-label="Table" className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

function resolveBlogImageUrl(rawImage?: string | null): { url: string; type: string } {
  const defaultUrl = `${SITE_URL}/blog/blog-og.jpeg`;
  if (!rawImage || typeof rawImage !== 'string' || !rawImage.trim()) {
    return { url: defaultUrl, type: 'image/jpeg' };
  }
  const clean = rawImage.trim();
  const url = clean.startsWith('http://') || clean.startsWith('https://')
    ? clean
    : `${SITE_URL}${clean.startsWith('/') ? '' : '/'}${clean}`;

  const lower = url.toLowerCase().split('?')[0];
  const type = lower.endsWith('.png')
    ? 'image/png'
    : lower.endsWith('.webp')
      ? 'image/webp'
      : 'image/jpeg';

  return { url, type };
}

function getPostImage(post: Record<string, unknown>): string | undefined {
  return (
    (typeof post.coverImage === 'string' && post.coverImage) ||
    (typeof post.featuredImage === 'string' && post.featuredImage) ||
    (typeof post.image === 'string' && post.image) ||
    (typeof post.banner === 'string' && post.banner) ||
    (typeof post.thumbnail === 'string' && post.thumbnail) ||
    undefined
  );
}

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchBlogPostBySlug(slug);

  if (!result) {
    return { title: 'Post not found — SabiLearn Blog' };
  }

  const { post } = result;
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const url = `${SITE_URL}/blog/${post.slug}`;
  const authorName = typeof post.author === 'object' && post.author ? post.author.name : 'SabiLearn';
  const postImage = getPostImage(post as unknown as Record<string, unknown>);
  const { url: ogImageUrl, type: ogImageType } = resolveBlogImageUrl(postImage);

  return {
    title: `${title} — SabiLearn Blog`,
    description,
    keywords: post.tags.length > 0 ? post.tags : ['SabiLearn', 'study guide', post.category],
    authors: [{ name: authorName }],
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'SabiLearn',
      locale: 'en_NG',
      type: 'article',
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt || undefined,
      authors: [authorName],
      tags: post.tags,
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
          type: ogImageType,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: '@sabilearn',
      site: '@sabilearn',
      images: [
        {
          url: ogImageUrl,
          alt: post.title,
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const result = await fetchBlogPostBySlug(slug);

  if (!result) {
    notFound();
  }

  const { post, related } = result;
  const author = typeof post.author === 'object' ? post.author : null;
  const url = `${SITE_URL}/blog/${post.slug}`;
  const wordCount = post.content ? post.content.split(/\s+/).filter(Boolean).length : undefined;
  const postImage = getPostImage(post as unknown as Record<string, unknown>);
  const { url: ogImageUrl } = resolveBlogImageUrl(postImage);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: ogImageUrl,
    datePublished: post.publishedAt || undefined,
    dateModified: post.updatedAt,
    inLanguage: 'en-NG',
    articleSection: post.category,
    keywords: post.tags.join(', '),
    wordCount,
    author: author ? { '@type': 'Person', name: author.name } : { '@type': 'Organization', name: 'SabiLearn' },
    publisher: {
      '@type': 'Organization',
      name: 'SabiLearn',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
      },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: url },
    ],
  };

  return (
    <PublicShell active="Blog" jsonLd={[jsonLd, breadcrumbJsonLd]}>
      <article className="mx-auto max-w-3xl">
        <BackLink href="/blog" label="All posts" />
        <h1 className="font-headline text-[clamp(2.1rem,5.5vw,3.5rem)] leading-[1.05] font-extrabold tracking-[-0.035em] wrap-anywhere text-(--ink-900)">{post.title}</h1>
        <p className="mt-5">{[author?.name, post.publishedAt && formatDate(post.publishedAt), post.readingTimeMinutes ? `${post.readingTimeMinutes} minute read` : ''].filter(Boolean).join(', ')}</p>
        {postImage && (
          <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-md bg-(--surface-sunken)">
            <Image src={postImage} alt="" fill priority sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
          </div>
        )}
        <div className="prose-sabi mt-10 text-lg leading-relaxed">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN}>
            {post.content}
          </ReactMarkdown>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="more" className="mx-auto mt-20 max-w-3xl">
          <h2 id="more" className="font-headline text-2xl font-bold text-(--ink-900) sm:text-3xl">
            Read next
          </h2>
          <ul className="mt-5 border-t [--rule:var(--ink-900)]">
            {related.map((item) => (
              <li key={item._id} className="border-b [--rule:var(--line)]">
                <BlogPostCard post={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </PublicShell>
  );
}
