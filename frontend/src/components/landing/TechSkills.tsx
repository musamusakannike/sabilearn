import React from 'react';
import Link from 'next/link';

export interface TechCourse {
  title: string;
  slug?: string;
}

const CODE = `scores = [62, 71, 48, 80]

average = sum(scores) / len(scores)
passed = [s for s in scores if s >= 50]

print("Average:", average)
print("Passed:", len(passed))`;

/* What Python prints for the code above. */
const OUTPUT = ['Average: 65.25', 'Passed: 3'];

export default function TechSkills({ courses }: { courses: TechCourse[] }) {
  return (
    <section className="on-ink bg-(--ink-900) py-20 text-white lg:py-32">
      <div className="mx-auto grid max-w-[1360px] gap-14 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-4xl leading-[0.98] font-extrabold sm:text-5xl lg:text-7xl">Learning to code too?</h2>
          <p className="mt-6 max-w-[50ch] text-lg leading-relaxed text-(--ink-300)">
            Beginner courses sit next to your school work. Write Python, HTML, CSS and JavaScript in the browser, with nothing
            to install.
          </p>
          <div data-run className="mt-10 rounded-xl bg-white/8 p-5 sm:p-8">
            <pre className="overflow-x-auto font-mono text-sm leading-7 sm:text-base sm:leading-8" tabIndex={0} aria-label="Python example">
              <code>{CODE}</code>
            </pre>
            <div className="mt-6 border-t pt-5 font-mono text-sm leading-7 text-(--brand-gold) [--rule:var(--ink-500)] sm:text-base">
              {OUTPUT.map((line) => (
                <p key={line} data-output>
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 lg:pt-4 lg:pl-8">
          {courses.length > 0 && (
            <ul className="border-t [--rule:var(--ink-700)]">
              {courses.map((course) => (
                <li key={course.title} className="border-b">
                  <Link
                    href={course.slug ? `/courses/${course.slug}` : '/courses'}
                    className="block py-4 text-lg leading-snug font-medium hover:text-(--brand-gold)"
                  >
                    {course.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href="/courses" className="btn btn-gold mt-8">
            See all courses
          </Link>
        </div>
      </div>
    </section>
  );
}
