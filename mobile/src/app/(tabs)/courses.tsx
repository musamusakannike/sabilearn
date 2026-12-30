import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { IconAdjustmentsHorizontal, IconDots } from '@tabler/icons-react-native';
import { color } from '@/theme';
import { courseApi, courseArchitectApi, progressApi } from '@/lib/api';
import { getBundledCourseList } from '@/lib/offlineCourses';
import { cacheCourses, getCachedCourses } from '@/lib/offlineSync';
import type { Course, PaginatedResponse, UserProgress } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { useSubject, type Subject } from '@/lib/useSubject';
import Button from '@/components/app/Button';
import Choice from '@/components/app/Choice';
import { CourseCard, CourseRow } from '@/components/app/Course';
import Field from '@/components/app/Field';
import IconButton from '@/components/app/IconButton';
import Screen from '@/components/app/Screen';
import { EmptyState, ErrorState, Problem, Skeleton } from '@/components/app/States';
import Tabs from '@/components/app/Tabs';
import { Small } from '@/components/app/Text';
import FilterSheet, { NO_FILTERS } from '@/components/courses/FilterSheet';
import MyCourseSheet, { visibilityOf, WHO } from '@/components/courses/MyCourseSheet';

type Shelf = 'catalogue' | 'mine' | 'shared';
interface ShelfData {
  shelf: Shelf;
  courses: Course[];
  page: number;
  pages: number;
  total: number;
}

const SHELVES: { value: Shelf; label: string }[] = [
  { value: 'catalogue', label: 'Our courses' },
  { value: 'mine', label: 'Made by you' },
  { value: 'shared', label: 'Shared by students' },
];

const SUBJECTS: { value: Subject; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'academic', label: 'School' },
  { value: 'tech', label: 'Tech' },
];

const squash = (text: string) => text.toLowerCase().replace(/\s+/g, '');

/** Matches "MTH 101" and "mth101" alike. */
const matches = (course: Course, search: string) =>
  [course.title, course.description, course.category, course.academicMeta?.courseCode, course.academicMeta?.faculty, course.academicMeta?.department, ...(course.tags ?? [])].some(
    (text) => text && squash(text).includes(squash(search))
  );

/** Our courses, and the ones that came with the app when the server does not list them. */
const withBundled = (courses: Course[]) => [...courses, ...getBundledCourseList().filter((bundled) => !courses.some((course) => course._id === bundled._id))];

async function fetchPage(shelf: Shelf, page: number, search: string): Promise<ShelfData> {
  const params = { page, limit: shelf === 'catalogue' ? 100 : 24, ...(shelf === 'shared' && search ? { search } : {}) };
  const request = shelf === 'catalogue' ? courseApi.list(params) : shelf === 'mine' ? courseArchitectApi.myCourses(params) : courseArchitectApi.publicCourses(params);
  const { data, pagination } = (await request).data as PaginatedResponse<Course>;
  return { shelf, courses: data ?? [], page, pages: pagination?.pages ?? 1, total: pagination?.total ?? data?.length ?? 0 };
}

async function fetchShelf(shelf: Shelf, search: string): Promise<ShelfData> {
  if (shelf !== 'catalogue') return fetchPage(shelf, 1, search);
  try {
    const first = await fetchPage(shelf, 1, '');
    const courses = first.pages > 1 ? first.courses : withBundled(first.courses);
    void cacheCourses(courses);
    return { ...first, courses };
  } catch {
    const courses = withBundled(await getCachedCourses());
    return { shelf, courses, page: 1, pages: 1, total: courses.length };
  }
}

export default function CoursesScreen() {
  const { track } = useLocalSearchParams<{ track?: string }>();
  const wide = useWindowDimensions().width >= 640;
  const [shelf, setShelf] = useState<Shelf>('catalogue');
  const [subject, setSubject] = useSubject(track);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [filtering, setFiltering] = useState(false);
  const [search, setSearch] = useState('');
  const [serverSearch, setServerSearch] = useState('');
  const [percents, setPercents] = useState<Record<string, number>>({});
  const [loadingMore, setLoadingMore] = useState(false);
  const [problem, setProblem] = useState('');
  const [managed, setManaged] = useState<string | null>(null);
  const term = search.trim();

  // Only courses shared by students are searched on the server. The others are all here already.
  useEffect(() => {
    const timer = setTimeout(() => setServerSearch(shelf === 'shared' ? term : ''), 300);
    return () => clearTimeout(timer);
  }, [shelf, term]);

  const { data: loaded, failure, reload, refreshing, refresh, setData } = useLoad(
    useCallback(async () => {
      progressApi
        .continueStudying()
        .then((res) =>
          setPercents(Object.fromEntries((res.data.data as UserProgress[]).map((item) => [typeof item.course === 'object' ? item.course._id : item.course, item.percentCompleted ?? 0])))
        )
        .catch(() => {});
      return fetchShelf(shelf, serverSearch);
    }, [shelf, serverSearch])
  );
  const data = loaded?.shelf === shelf ? loaded : null;

  const inSubject = useMemo(
    () => (data?.courses ?? []).filter((course) => shelf !== 'catalogue' || subject === 'all' || (course.track ?? 'tech') === subject),
    [data, shelf, subject]
  );
  const categories = useMemo(() => Array.from(new Set(inSubject.map((course) => course.category).filter(Boolean))).sort(), [inSubject]);
  const category = categories.includes(filters.category) ? filters.category : 'all';
  const shown = inSubject.filter(
    (course) => (category === 'all' || course.category === category) && (filters.level === 'all' || course.difficulty === filters.level) && (!term || shelf === 'shared' || matches(course, term))
  );
  const active = Number(category !== 'all') + Number(filters.level !== 'all');
  const narrowed = Boolean(term) || active > 0 || (shelf === 'catalogue' && subject !== 'all');

  const clear = () => {
    setSearch('');
    setFilters(NO_FILTERS);
    if (subject !== 'all') setSubject('all');
  };

  const loadMore = async () => {
    if (!data) return;
    setLoadingMore(true);
    setProblem('');
    try {
      const next = await fetchPage(shelf, data.page + 1, serverSearch);
      setData({ ...next, courses: [...data.courses, ...next.courses] });
    } catch {
      setProblem('The next courses did not load. Try again.');
    } finally {
      setLoadingMore(false);
    }
  };

  const make = <Button onPress={() => router.push('/generate-course')}>Make a course from notes</Button>;
  const managedCourse = data?.courses.find((course) => course._id === managed);

  return (
    <Screen inTabs title="Courses" onRefresh={refresh} refreshing={refreshing}>
      <Tabs
        label="Which courses"
        value={shelf}
        onChange={(next) => {
          setShelf(next);
          setFilters(NO_FILTERS);
          setProblem('');
        }}
        items={SHELVES}
      />

      <View style={styles.tools}>
        <View style={styles.searchRow}>
          <View style={styles.search}>
            <Field label="Find a course" placeholder="Title or code, like MTH 101" value={search} onChangeText={setSearch} autoCorrect={false} returnKeyType="search" inputMode="search" />
          </View>
          <IconButton label={active ? `Filter, ${active} on` : 'Filter'} onPress={() => setFiltering(true)} style={[styles.filter, active > 0 && styles.filterOn]}>
            <IconAdjustmentsHorizontal size={24} color={active ? color.white : color.ink900} />
          </IconButton>
        </View>
        {shelf === 'catalogue' ? <Choice even hideLabel label="Subject" value={subject} onChange={setSubject} items={SUBJECTS} /> : null}
      </View>

      {data ? (
        shown.length ? (
          <>
            <Small accessibilityLiveRegion="polite" style={styles.count}>
              {shown.length === 1 ? '1 course' : `${shown.length} courses`}
              {data.pages > data.page ? ` of ${data.total}` : ''}
            </Small>
            {shelf === 'mine' ? (
              <View style={styles.list}>
                {shown.map((course) => (
                  <CourseRow key={course._id} course={course} detail={WHO[visibilityOf(course)]} percent={percents[course._id]}>
                    <IconButton label={`Manage ${course.title}`} onPress={() => setManaged(course._id)}>
                      <IconDots size={24} color={color.ink900} />
                    </IconButton>
                  </CourseRow>
                ))}
                <View style={styles.make}>{make}</View>
              </View>
            ) : (
              <View style={styles.grid}>
                {shown.map((course) => (
                  <View key={course._id} style={wide ? styles.half : styles.whole}>
                    <CourseCard course={course} percent={percents[course._id]} />
                  </View>
                ))}
              </View>
            )}
            <Problem style={styles.more}>{problem}</Problem>
            {data.page < data.pages ? (
              <Button kind="outline" busy={loadingMore && 'Loading'} onPress={() => void loadMore()} style={styles.more}>
                Show more courses
              </Button>
            ) : null}
          </>
        ) : narrowed && (data.courses.length > 0 || term) ? (
          <EmptyState
            title="No course matches that"
            action={
              <Button kind="outline" onPress={clear}>
                Clear the filters
              </Button>
            }
          >
            Try a shorter word or the course code.
          </EmptyState>
        ) : shelf === 'mine' ? (
          <EmptyState title="You have not made a course yet" action={make}>
            Upload a handout or your notes, and we split it into chapters with lessons and tests.
          </EmptyState>
        ) : (
          <EmptyState title="Nothing here yet">{shelf === 'shared' ? 'When a student makes a course and shares it with everyone, it shows up here.' : 'New courses will show up here.'}</EmptyState>
        )
      ) : failure !== null ? (
        <ErrorState onRetry={reload}>The courses did not load. Check your connection, then try again.</ErrorState>
      ) : (
        <View accessible accessibilityRole="progressbar" accessibilityLabel="Loading courses" style={styles.grid}>
          {[0, 1].map((item) => (
            <View key={item} style={[styles.loading, wide ? styles.half : styles.whole]}>
              <Skeleton style={styles.picture} />
              <Skeleton style={{ height: 22, width: '75%' }} />
              <Skeleton style={{ height: 16, width: '45%' }} />
            </View>
          ))}
        </View>
      )}

      <FilterSheet open={filtering} onClose={() => setFiltering(false)} filters={{ ...filters, category }} onChange={setFilters} categories={categories} count={shown.length} />
      {managedCourse ? (
        <MyCourseSheet
          course={managedCourse}
          onClose={() => setManaged(null)}
          onChange={(next) => setData((now) => now && { ...now, courses: now.courses.map((course) => (course._id === next._id ? next : course)) })}
          onDeleted={(id) => {
            setManaged(null);
            setData((now) => now && { ...now, total: now.total - 1, courses: now.courses.filter((course) => course._id !== id) });
          }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tools: { marginTop: 18, marginBottom: 18, gap: 10 },
  searchRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  search: { flex: 1 },
  filter: { width: 52, height: 52, borderWidth: 1.5, borderColor: color.ink500, backgroundColor: color.card },
  filterOn: { backgroundColor: color.violet, borderColor: color.violet },
  count: { marginBottom: 12 },
  list: { borderTopWidth: 1, borderTopColor: color.line },
  make: { marginTop: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -10, rowGap: 32 },
  whole: { width: '100%', paddingHorizontal: 10 },
  half: { width: '50%', paddingHorizontal: 10 },
  loading: { gap: 10 },
  picture: { aspectRatio: 16 / 9, borderRadius: 12 },
  more: { marginTop: 28 },
});
