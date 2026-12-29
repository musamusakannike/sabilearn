import type { Metadata } from "next";
import Link from "next/link";
import { CourseCard } from "@/components/app/Course";
import PublicShell, { PublicTitle } from "@/components/ui/PublicShell";
import { fetchPublicCourses } from "@/lib/course-server";
import { SITE_URL } from "@/lib/blog-server";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Courses — Learn Tech Skills Online",
  description:
    "Browse SabiLearn courses in web development, backend, mobile, AI, blockchain and more. Structured lessons, interactive exercises and quizzes built for Nigerian learners.",
  alternates: { canonical: `${SITE_URL}/courses` },
  openGraph: {
    title: "SabiLearn Courses — Learn a skill. Sabi it for life.",
    description:
      "Structured, project-based courses with interactive exercises and quizzes.",
    url: `${SITE_URL}/courses`,
    siteName: "SabiLearn",
    locale: "en_NG",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SabiLearn Courses",
      },
    ],
  },
};

interface CoursesPageProps {
  searchParams: Promise<{ category?: string; search?: string; track?: string; level?: string }>;
}

const TRACKS = [
  { value: "all", label: "All" },
  { value: "academic", label: "School" },
  { value: "tech", label: "Tech" },
];

const levelName = (value: string) => (value === "postgraduate" ? "Postgraduate" : value.replace("L", " level"));

export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const { category = "all", search = "", track = "all", level = "all" } = await searchParams;

  // Catalog is small, so fetch everything published once and filter in memory;
  // this also gives us an accurate category list (only categories that have courses).
  const { data: all } = await fetchPublicCourses({ limit: 100 });
  const filteredByTrack = all.filter((c) => track === "all" || (c.track || "tech") === track);
  const categories = Array.from(new Set(filteredByTrack.map((c) => c.category))).sort();
  const levels = Array.from(new Set(filteredByTrack.flatMap((c) => c.academicMeta?.level ?? []))).sort();

  const term = search.trim().toLowerCase();
  const compactTerm = term.replace(/\s+/g, "");
  const courses = all.filter((c) => {
    if (track !== "all" && (c.track || "tech") !== track) return false;
    if (category !== "all" && c.category !== category) return false;
    if (level !== "all" && c.academicMeta?.level !== level) return false;
    if (!term) return true;

    const code = c.academicMeta?.courseCode?.toLowerCase() || "";
    const compactCode = code.replace(/\s+/g, "");
    const matchesCode = code.includes(term) || (compactTerm && compactCode.includes(compactTerm));
    const matchesTags = (c.tags || []).some(
      (t) => t.toLowerCase().includes(term) || (compactTerm && t.toLowerCase().replace(/\s+/g, "").includes(compactTerm))
    );

    return (
      c.title.toLowerCase().includes(term) ||
      c.description.toLowerCase().includes(term) ||
      matchesCode ||
      matchesTags ||
      (c.academicMeta?.faculty && c.academicMeta.faculty.toLowerCase().includes(term)) ||
      (c.academicMeta?.department && c.academicMeta.department.toLowerCase().includes(term))
    );
  });
  const isFiltered = category !== "all" || level !== "all" || term !== "";

  const trackUrl = (value: string) => {
    const params = new URLSearchParams();
    if (term) params.set("search", search.trim());
    if (value !== "all") params.set("track", value);
    const query = params.toString();
    return query ? `/courses?${query}` : "/courses";
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Courses",
            item: `${SITE_URL}/courses`,
          },
        ],
      },
      {
        "@type": "ItemList",
        itemListElement: all
          .filter((c) => c.slug)
          .map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}/courses/${c.slug}`,
            name: c.title,
          })),
      },
    ],
  };

  return (
    <PublicShell active="Courses" jsonLd={jsonLd}>
      <PublicTitle>Courses</PublicTitle>
      <p className="mt-5 max-w-[56ch] text-lg">
        University subjects and tech skills, in short lessons with questions as you go. Free courses need an account, not a card.
      </p>

      <nav aria-label="Kind of course" className="mt-10 flex gap-6 border-b">
        {TRACKS.map((item) => (
          <Link
            key={item.value}
            href={trackUrl(item.value)}
            aria-current={track === item.value ? "page" : undefined}
            className={`flex min-h-12 items-center border-b-[3px] text-lg font-semibold ${
              track === item.value ? "text-(--ink-900) [--rule:var(--brand-violet)]" : "[--rule:transparent] hover:text-(--ink-900)"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <form action="/courses" role="search" className="mt-6 grid gap-3 sm:grid-cols-2 lg:flex">
        {track !== "all" && <input type="hidden" name="track" value={track} />}
        <input
          key={search}
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Title or course code"
          aria-label="Search courses"
          className="field sm:col-span-2 lg:flex-1"
        />
        <select key={`c-${category}`} name="category" defaultValue={category} aria-label="Subject" className="field lg:w-60!">
          <option value="all">Every subject</option>
          {categories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        {levels.length > 0 && (
          <select key={`l-${level}`} name="level" defaultValue={level} aria-label="Level" className="field lg:w-44!">
            <option value="all">Every level</option>
            {levels.map((value) => (
              <option key={value} value={value}>
                {levelName(value)}
              </option>
            ))}
          </select>
        )}
        <button type="submit" className="btn btn-ink">
          Search
        </button>
      </form>

      <div className="mt-10 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="font-headline text-2xl font-bold text-(--ink-900)">
          {courses.length} {courses.length === 1 ? "course" : "courses"}
          {term && ` for “${search.trim()}”`}
        </h2>
        {isFiltered && (
          <Link href={track === "all" ? "/courses" : `/courses?track=${track}`} className="text-link inline-flex min-h-11 items-center">
            Clear search
          </Link>
        )}
      </div>

      {courses.length > 0 ? (
        <div className="mt-6 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard key={course._id} course={course} href={`/courses/${course.slug || course._id}`} />
          ))}
        </div>
      ) : (
        <p className="mt-4 text-lg">{all.length ? "Nothing matches. Try a shorter word, or clear the search." : "The course list did not load. Refresh the page to try again."}</p>
      )}

      <p className="mt-16 border-t pt-6 text-lg">
        Is your course missing?{" "}
        <Link href="/request-course" className="text-link">
          Ask us to make it
        </Link>
      </p>
    </PublicShell>
  );
}
