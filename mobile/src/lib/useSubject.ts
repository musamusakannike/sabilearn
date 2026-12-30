import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { userApi } from './api';

export type Subject = 'all' | 'academic' | 'tech';

const KEY = 'sabilearn_course_subject';
const isSubject = (value: unknown): value is Subject => value === 'all' || value === 'academic' || value === 'tech';

/** School or Tech filter on the courses page. A link that asks for one wins, then the student's last choice. */
export function useSubject(wanted?: string): [Subject, (next: Subject) => void] {
  const [subject, setSubject] = useState<Subject>(isSubject(wanted) ? wanted : 'all');
  const [seen, setSeen] = useState(wanted);
  if (wanted !== seen) {
    setSeen(wanted);
    if (isSubject(wanted)) setSubject(wanted);
  }

  useEffect(() => {
    if (isSubject(wanted)) return;
    AsyncStorage.getItem(KEY)
      .then((saved) => isSubject(saved) && setSubject(saved))
      .catch(() => {});
  }, [wanted]);

  const choose = useCallback((next: Subject) => {
    setSubject(next);
    AsyncStorage.setItem(KEY, next).catch(() => {});
    if (next !== 'all') userApi.updateProfile({ activeTrack: next }).catch(() => {});
  }, []);

  return [subject, choose];
}
