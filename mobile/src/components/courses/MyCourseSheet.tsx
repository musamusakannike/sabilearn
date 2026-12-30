import React, { useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { courseArchitectApi } from '@/lib/api';
import { errorMessage } from '@/lib/person';
import type { Course } from '@/lib/types';
import Button from '@/components/app/Button';
import Choice from '@/components/app/Choice';
import Sheet from '@/components/app/Sheet';
import { Problem } from '@/components/app/States';
import { Body } from '@/components/app/Text';

type Visibility = 'public' | 'unlisted' | 'private';

export const visibilityOf = (course: Course): Visibility => course.visibility || (course.isPublished ? 'public' : 'private');

export const WHO: Record<Visibility, string> = { private: 'Only you', unlisted: 'Anyone with the link', public: 'Everyone on SabiLearn' };

export const courseLink = (id: string) => `https://sabilearn.online/dashboard/courses/${id}`;

/** For a course the student made: who can see it, its link, and delete. */
export default function MyCourseSheet({ course, onClose, onChange, onDeleted }: { course: Course; onClose: () => void; onChange: (course: Course) => void; onDeleted: (id: string) => void }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const visibility = visibilityOf(course);

  const attempt = async (work: () => Promise<void>, fallback: string) => {
    setBusy(true);
    setProblem('');
    try {
      await work();
    } catch (error) {
      setProblem(errorMessage(error, fallback));
      setBusy(false);
      return;
    }
    setBusy(false);
  };

  const show = (next: Visibility) =>
    attempt(async () => {
      await courseArchitectApi.updateVisibility(course._id, next);
      onChange({ ...course, visibility: next, isPublished: next === 'public' });
    }, 'That was not saved. Try again.');

  const remove = () =>
    attempt(async () => {
      await courseArchitectApi.deleteCourse(course._id);
      onDeleted(course._id);
    }, 'The course was not deleted. Try again.');

  if (asking) {
    return (
      <Sheet
        open
        onClose={onClose}
        title="Delete this course?"
        footer={
          <>
            <Button kind="danger" busy={busy && 'Deleting'} onPress={() => void remove()}>
              Delete course
            </Button>
            <Button kind="outline" onPress={() => setAsking(false)}>
              Keep it
            </Button>
          </>
        }
      >
        <Body>
          “{course.title}” and all its lessons and tests will be gone for good.
        </Body>
        <Problem style={styles.problem}>{problem}</Problem>
      </Sheet>
    );
  }

  return (
    <Sheet open onClose={onClose} title={course.title}>
      <View style={styles.body}>
        <Choice stacked label="Who can see it" value={visibility} disabled={busy} onChange={(next) => void show(next)} items={(Object.keys(WHO) as Visibility[]).map((value) => ({ value, label: WHO[value] }))} />
        <Problem>{problem}</Problem>
        {visibility !== 'private' ? (
          <Button kind="outline" onPress={() => void Share.share({ message: courseLink(course._id) }).catch(() => {})}>
            Share the link
          </Button>
        ) : null}
        <Button kind="outline" onPress={() => setAsking(true)}>
          Delete course
        </Button>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({ body: { gap: 14 }, problem: { marginTop: 14 } });
