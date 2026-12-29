'use client';

import { useCallback, useEffect, useState } from 'react';
import { userApi } from './api';

export type Subject = 'all' | 'academic' | 'tech';

/* Not the old "sabilearn_track" key: that one was filled with "tech" for students who never chose. */
const KEY = 'sabilearn_course_subject';
const isSubject = (value: unknown): value is Subject => value === 'all' || value === 'academic' || value === 'tech';

/** School or Tech filter on the courses page. A `?track=` link wins, then the student's last choice. */
export function useSubject(): [Subject, (next: Subject) => void] {
  const [subject, setSubject] = useState<Subject>('all');

  useEffect(() => {
    queueMicrotask(() => {
      const wanted = new URLSearchParams(window.location.search).get('track');
      try {
        const saved = localStorage.getItem(KEY);
        if (isSubject(wanted)) setSubject(wanted);
        else if (isSubject(saved)) setSubject(saved);
      } catch {
        if (isSubject(wanted)) setSubject(wanted);
      }
    });
  }, []);

  const choose = useCallback((next: Subject) => {
    setSubject(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Not remembered, but the filter still works.
    }
    if (next !== 'all' && localStorage.getItem('sabilearn_token')) userApi.updateProfile({ activeTrack: next }).catch(() => {});
  }, []);

  return [subject, choose];
}
