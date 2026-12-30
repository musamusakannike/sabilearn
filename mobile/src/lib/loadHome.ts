import { courseApi, leaderboardApi, notificationApi, progressApi } from './api';
import { findNextStep, type NextStep } from './course-path';
import { loadCourse } from './loadCourse';
import { getBundledCourseList } from './offlineCourses';
import { getCachedDashboard, getLocalCourseProgress, isOnline } from './offlineSync';
import { useAuthStore } from '@/store/auth.store';
import type { Course, LeaderboardUser, UserProgress } from './types';

export type Started = UserProgress & { course: Course };

export interface HomeData {
  started: Started[];
  total: number;
  step: NextStep | null;
  people: LeaderboardUser[];
  suggestions: Course[];
  unread: boolean;
  /** Shown from what is kept on this phone. */
  saved: boolean;
}

const withCourse = (items: UserProgress[] = []) => items.filter((item): item is Started => typeof item.course === 'object' && Boolean(item.course?._id));

const stepOf = async (lead?: Started) => (lead ? loadCourse(lead.course._id).then(({ chapters }) => findNextStep(chapters), () => null) : null);

async function fromServer(): Promise<HomeData> {
  const board = leaderboardApi.get('1w').catch(() => null);
  const alerts = notificationApi.list().catch(() => null);
  const { resumptionCards, totalUnfinished = 0 } = (await progressApi.dashboardResumption()).data.data as { resumptionCards: UserProgress[]; totalUnfinished: number };
  const started = withCourse(resumptionCards);
  const [step, suggestions, people, notes] = await Promise.all([stepOf(started[0]), started[0] ? null : courseApi.list({ limit: 3 }).catch(() => null), board, alerts]);
  return {
    started,
    total: totalUnfinished,
    step,
    people: people?.data.data ?? [],
    suggestions: suggestions?.data.data ?? [],
    unread: ((notes?.data.data ?? []) as { isRead?: boolean }[]).some((note) => !note.isRead),
    saved: false,
  };
}

/** Without a connection: the courses started before, or the ones that came with the app. */
async function fromPhone(): Promise<HomeData | null> {
  const userId = useAuthStore.getState().user?._id;
  const started = await Promise.all(
    withCourse((await getCachedDashboard())?.continueStudying)
      .filter((item) => !item.isCompleted)
      .map(async (item) => ({ ...item, percentCompleted: Math.max(item.percentCompleted ?? 0, (await getLocalCourseProgress(item.course._id, userId)).percentCompleted) }))
  );
  const suggestions = started.length ? [] : getBundledCourseList().filter((course) => course.isFree);
  if (!started.length && !suggestions.length) return null;
  return { started, total: started.length, step: await stepOf(started[0]), people: [], suggestions, unread: false, saved: true };
}

export async function loadHome(): Promise<HomeData> {
  let reason: unknown = new Error('Offline');
  if (await isOnline()) {
    try {
      return await fromServer();
    } catch (error) {
      reason = error;
    }
  }
  const saved = await fromPhone();
  if (!saved) throw reason;
  return saved;
}
