'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { courseArchitectApi } from '@/lib/api';
import { errorMessage } from '@/lib/person';
import { Course } from '@/lib/types';

type Visibility = 'public' | 'unlisted' | 'private';

/** Controls under a course the student made: who can see it, its link, and delete. */
export default function MyCourseActions({ course, onChange, onDelete }: { course: Course; onChange: (course: Course) => void; onDelete: () => void }) {
  const [saving, setSaving] = useState(false);
  const visibility: Visibility = course.visibility || (course.isPublished ? 'public' : 'private');

  const update = async (next: Visibility) => {
    setSaving(true);
    try {
      await courseArchitectApi.updateVisibility(course._id, next);
      onChange({ ...course, visibility: next, isPublished: next === 'public' });
    } catch (error) {
      toast.error(errorMessage(error, 'That was not saved. Try again.'));
    } finally {
      setSaving(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/dashboard/courses/${course._id}`);
      toast.success('Link copied');
    } catch {
      toast.error('Your browser blocked copying. Open the course and copy its address.');
    }
  };

  return (
    <div className="flex items-center gap-2">
      <select
        aria-label={`Who can see ${course.title}`}
        value={visibility}
        disabled={saving}
        onChange={(event) => update(event.target.value as Visibility)}
        className="field flex-1"
        style={{ minHeight: 44 }}
      >
        <option value="private">Only you</option>
        <option value="unlisted">Anyone with the link</option>
        <option value="public">Everyone on SabiLearn</option>
      </select>
      {visibility !== 'private' && (
        <button type="button" onClick={copy} className="min-h-11 px-2 font-semibold text-(--ink-900) hover:underline">
          Copy link
        </button>
      )}
      <button type="button" onClick={onDelete} className="icon-btn" aria-label={`Delete ${course.title}`}>
        <Trash2 className="size-5" aria-hidden />
      </button>
    </div>
  );
}
