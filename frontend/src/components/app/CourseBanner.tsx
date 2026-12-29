'use client';

import React, { useState } from 'react';
import { Course } from '@/lib/types';

/** The course picture, or its code or first letter when there is none or it does not load. */
export default function CourseBanner({ course, className = '' }: { course: Pick<Partial<Course>, 'banner' | 'title' | 'academicMeta'>; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`relative block overflow-hidden rounded-md bg-(--brand-violet) ${className}`}>
      {course.banner && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          // It can fail before React is ready to hear about it.
          ref={(image) => {
            if (image?.complete && !image.naturalWidth && image.currentSrc) setFailed(true);
          }}
          src={course.banner}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <span aria-hidden="true" className="on-violet grid-paper absolute inset-0 grid place-items-center overflow-hidden px-1 text-center font-headline text-[clamp(1.25rem,1.6em,2rem)] leading-none font-extrabold text-white">
          {course.academicMeta?.courseCode || course.title?.charAt(0)}
        </span>
      )}
    </span>
  );
}
