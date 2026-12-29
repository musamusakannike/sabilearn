import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatDate } from '@/lib/time';
import { BlogPost } from '@/lib/types';

function facts(post: BlogPost): string {
  const author = typeof post.author === 'object' ? post.author?.name : '';
  return [author, post.publishedAt && formatDate(post.publishedAt), post.readingTimeMinutes && `${post.readingTimeMinutes} minute read`].filter(Boolean).join(', ');
}

/** One post. `lead` is the large one at the top of the blog, the rest are rows in a list. */
export default function BlogPostCard({ post, lead }: { post: BlogPost; lead?: boolean }) {
  const image = post.coverImage;
  if (lead) {
    return (
      <article>
        <Link href={`/blog/${post.slug}`} className={`group grid gap-x-12 gap-y-6 ${image ? 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center' : ''}`}>
          {image && (
            <span className="relative block aspect-[16/9] overflow-hidden rounded-md bg-(--surface-sunken)">
              <Image src={image} alt="" fill unoptimized priority sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" />
            </span>
          )}
          <span className="block">
            <h2 className="max-w-3xl font-headline text-2xl leading-tight font-bold tracking-tight wrap-anywhere text-(--ink-900) decoration-2 underline-offset-4 group-hover:underline sm:text-4xl">{post.title}</h2>
            {post.excerpt && <span className="mt-4 line-clamp-4 max-w-[65ch] text-lg">{post.excerpt}</span>}
            <span className="mt-4 block">{facts(post)}</span>
          </span>
        </Link>
      </article>
    );
  }
  return (
    <article>
      <Link href={`/blog/${post.slug}`} className="group flex items-start gap-5 py-6 sm:gap-8">
        <span className="min-w-0 flex-1">
          <h3 className="font-headline text-xl leading-snug font-bold tracking-tight wrap-anywhere text-(--ink-900) decoration-2 underline-offset-4 group-hover:underline sm:text-2xl">{post.title}</h3>
          {post.excerpt && <span className="mt-2 line-clamp-2 max-w-[70ch] max-sm:hidden">{post.excerpt}</span>}
          <span className="mt-2 block">{facts(post)}</span>
        </span>
        {image && (
          <span className="relative block aspect-[4/3] w-24 shrink-0 overflow-hidden rounded bg-(--surface-sunken) sm:w-44">
            <Image src={image} alt="" fill unoptimized sizes="(max-width: 640px) 96px, 176px" className="object-cover" />
          </span>
        )}
      </Link>
    </article>
  );
}
