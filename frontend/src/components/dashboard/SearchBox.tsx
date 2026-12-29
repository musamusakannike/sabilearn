'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { searchApi } from '@/lib/api';
import { lessonHref } from '@/lib/course-path';

interface Hit {
  _id: string;
  title?: string;
  category?: string;
  course?: { _id?: string; title?: string } | string;
}
type Result = { id: string; title: string; note: string; href: string };

const courseOf = (hit: Hit) => (typeof hit.course === 'object' ? hit.course : { _id: hit.course });

export default function SearchBox({ autoFocus, onDone }: { autoFocus?: boolean; onDone?: () => void }) {
  const router = useRouter();
  const id = useId();
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<{ query: string; results: Result[]; failed?: boolean } | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const term = query.trim();

  useEffect(() => {
    if (term.length < 2) return;
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const { courses = [], topics = [] } = (await searchApi.global(term)).data.data as { courses?: Hit[]; topics?: Hit[] };
        if (!current) return;
        const results: Result[] = [
          ...courses.map((hit) => ({ id: hit._id, title: hit.title ?? '', note: hit.category ? `Course, ${hit.category}` : 'Course', href: `/dashboard/courses/${hit._id}` })),
          ...topics.flatMap((hit) => {
            const course = courseOf(hit);
            return course?._id ? [{ id: hit._id, title: hit.title ?? '', note: 'title' in course && course.title ? `Lesson in ${course.title}` : 'Lesson', href: lessonHref(course._id, hit._id) }] : [];
          }),
        ];
        setFound({ query: term, results });
      } catch {
        if (current) setFound({ query: term, results: [], failed: true });
      }
      setActive(-1);
    }, 250);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [term]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && input.current?.offsetParent) {
        event.preventDefault();
        input.current.focus();
      }
    };
    const onDown = (event: MouseEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, []);

  const results = found?.results ?? [];
  const showing = open && term.length >= 2 && found !== null;

  const go = (href: string) => {
    setOpen(false);
    setQuery('');
    onDone?.();
    router.push(href);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      if (showing) setOpen(false);
      else onDone?.();
      return;
    }
    if (!showing || !results.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => (index + (event.key === 'ArrowDown' ? 1 : results.length - (index < 0 ? 0 : 1))) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(results[Math.max(active, 0)].href);
    }
  };

  return (
    <div ref={box} className="relative w-full max-w-md" role="search">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-(--ink-500)" aria-hidden />
      <input
        ref={input}
        type="search"
        role="combobox"
        aria-label="Search courses and lessons"
        aria-expanded={showing}
        aria-controls={`${id}-results`}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
        autoFocus={autoFocus}
        autoComplete="off"
        value={query}
        placeholder="Search courses and lessons"
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className="field"
        style={{ minHeight: 44, paddingLeft: 44 }}
      />
      {showing && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 max-h-[60dvh] overflow-y-auto rounded-md bg-(--surface-card) py-2 shadow-[0_12px_32px_rgba(14,14,26,0.18)]">
          <ul id={`${id}-results`} role="listbox" aria-label="Search results">
            {results.map((result, index) => (
              <li
                key={result.id}
                id={`${id}-${index}`}
                role="option"
                aria-selected={index === active}
                onMouseEnter={() => setActive(index)}
                onClick={() => go(result.href)}
                className={`min-h-11 cursor-pointer px-4 py-2.5 ${index === active ? 'bg-(--surface-sunken)' : ''}`}
              >
                <span className="block font-semibold text-(--ink-900)">{result.title}</span>
                <span className="block text-sm text-(--ink-700)">{result.note}</span>
              </li>
            ))}
          </ul>
          {!results.length && (
            <p role="status" className="px-4 py-2.5">
              {found?.failed ? 'Search did not load. Check your connection.' : `Nothing found for “${found?.query}”. Try a course code or one word.`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
