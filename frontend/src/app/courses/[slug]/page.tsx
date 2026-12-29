import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { courseFacts } from '@/components/app/Course';
import CourseBanner from '@/components/app/CourseBanner';
import { BackLink } from '@/components/app/Page';
import CourseCta from '@/components/courses/CourseCta';
import PublicShell from '@/components/ui/PublicShell';
import { fetchCourseBySlug, fetchCourseSlugById } from '@/lib/course-server';
import { SITE_URL } from '@/lib/blog-server';
import { plainTitle } from '@/lib/course-path';
import { formatKobo } from '@/lib/money';

export const revalidate = 300;

const isMongoId = (value: string) => /^[a-f\d]{24}$/i.test(value);

interface CoursePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = isMongoId(slug) ? null : await fetchCourseBySlug(slug);

  if (!course) return { title: 'Course not found' };

  const url = `${SITE_URL}/courses/${course.slug}`;
  const ogImage = course.banner || '/og-image.png';

  return {
    title: course.isFree ? `${course.title} — Free Course` : `${course.title} — Course`,
    description: course.description,
    keywords: [course.title, course.category, 'SabiLearn', 'online course Nigeria'],
    alternates: { canonical: url },
    openGraph: {
      title: course.title,
      description: course.description,
      url,
      siteName: 'SabiLearn',
      locale: 'en_NG',
      type: 'website',
      images: [{ url: ogImage, width: 1200, height: 630, alt: course.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: course.title,
      description: course.description,
      images: [ogImage],
    },
  };
}

export default async function PublicCoursePage({ params }: CoursePageProps) {
  const { slug } = await params;

  // Legacy ID URLs (e.g. old blog links) permanently redirect to the slug URL.
  if (isMongoId(slug)) {
    const resolved = await fetchCourseSlugById(slug);
    if (resolved) permanentRedirect(`/courses/${resolved}`);
    notFound();
  }

  const course = await fetchCourseBySlug(slug);
  if (!course || !course.slug) notFound();

  const url = `${SITE_URL}/courses/${course.slug}`;
  const chapters = course.chapters ?? [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Courses', item: `${SITE_URL}/courses` },
          { '@type': 'ListItem', position: 3, name: course.title, item: url },
        ],
      },
      {
        '@type': 'Course',
        name: course.title,
        description: course.description,
        url,
        provider: { '@type': 'Organization', name: 'SabiLearn', sameAs: SITE_URL },
        educationalLevel: course.difficulty,
        isAccessibleForFree: course.isFree,
        inLanguage: 'en',
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
        offers: {
          '@type': 'Offer',
          category: course.isFree ? 'Free' : 'Paid',
          price: course.isFree ? 0 : course.price / 100,
          priceCurrency: 'NGN',
          url,
        },
      },
    ],
  };

  const lessons = chapters.reduce((total, chapter) => total + chapter.topics.length, 0);
  const facts = [
    course.category,
    ...courseFacts({ academicMeta: course.academicMeta, difficulty: course.difficulty }),
    chapters.length > 0 && `${chapters.length} ${chapters.length === 1 ? 'chapter' : 'chapters'}`,
    lessons > 0 && `${lessons} ${lessons === 1 ? 'lesson' : 'lessons'}`,
  ].filter(Boolean);

  return (
    <PublicShell active="Courses" jsonLd={jsonLd}>
      <BackLink href="/courses" label="All courses" />
      <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center">
        <div>
          <h1 className="font-headline text-[clamp(2.1rem,5vw,3.75rem)] leading-[1.02] font-extrabold tracking-[-0.04em] wrap-anywhere text-(--ink-900)">{course.title}</h1>
          <p className="mt-4 font-semibold text-(--ink-900)">{facts.join(', ')}</p>
          <p className="mt-4 max-w-[60ch] text-lg">{course.description}</p>
          <div className="mt-7">
            <p className="mb-3 text-lg text-(--ink-900)">
              <strong className="font-headline text-2xl font-extrabold">{course.isFree ? 'Free' : formatKobo(course.price)}</strong>
              {!course.isFree && ' once, and you keep it'}
            </p>
            <CourseCta courseId={course._id} slug={course.slug} isFree={course.isFree} />
          </div>
        </div>
        <CourseBanner course={course} className="aspect-[16/10] w-full max-lg:order-first" />
      </div>

      <div className="mt-16 grid gap-x-14 gap-y-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <section aria-labelledby="contents">
          <h2 id="contents" className="font-headline text-2xl font-bold tracking-tight text-(--ink-900) sm:text-3xl">
            What is in it
          </h2>
          {chapters.length > 0 ? (
            <ol className="mt-5 border-t-2 [--rule:var(--ink-900)]">
              {chapters.map((chapter, index) => (
                <li key={chapter._id} className="border-b [--rule:var(--line)]">
                  <details open={index === 0} className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-4 py-5 hover:bg-(--surface-sunken) [&::-webkit-details-marker]:hidden">
                      <span className="w-9 shrink-0 self-start font-headline text-3xl leading-8 font-extrabold text-(--ink-900)">{index + 1}</span>
                      <span className="min-w-0 flex-1">
                        <h3 className="font-headline text-xl leading-snug font-bold tracking-tight text-(--ink-900)">{plainTitle(chapter.title)}</h3>
                        <span className="mt-1 block">
                          {chapter.topics.length} {chapter.topics.length === 1 ? 'lesson' : 'lessons'}
                        </span>
                      </span>
                      <ChevronDown className="mr-2 size-5 shrink-0 text-(--ink-900) transition-transform duration-150 group-open:rotate-180" aria-hidden />
                    </summary>
                    <div className="pb-6 sm:pl-13">
                      {chapter.description && <p className="mb-3 max-w-[65ch]">{chapter.description}</p>}
                      <ul className="grid gap-2 text-(--ink-900)">
                        {chapter.topics.map((topic) => (
                          <li key={topic._id}>{topic.title}</li>
                        ))}
                      </ul>
                    </div>
                  </details>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-lg">The chapters are still being written.</p>
          )}
        </section>

        <div className="grid content-start gap-12">
          {course.whatYouWillLearn?.length > 0 && (
            <section>
              <h2 className="font-headline text-2xl font-bold text-(--ink-900)">After it, you can</h2>
              <ul className="mt-4 grid border-t">
                {course.whatYouWillLearn.map((item) => (
                  <li key={item} className="border-b py-3 text-(--ink-900)">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {course.prerequisites && course.prerequisites.length > 0 && (
            <section>
              <h2 className="font-headline text-2xl font-bold text-(--ink-900)">Before you start</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">
                {course.prerequisites.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}
          {course.longDescription && course.longDescription !== course.description && (
            <section>
              <h2 className="font-headline text-2xl font-bold text-(--ink-900)">About this course</h2>
              <p className="mt-3 whitespace-pre-line">{course.longDescription}</p>
            </section>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
