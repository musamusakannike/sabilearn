import crypto from 'crypto';
import mongoose from 'mongoose';
import Course, { ICourse } from '../models/course.model';
import Chapter, { IChapter } from '../models/chapter.model';
import Topic, { ITopic } from '../models/topic.model';
import Category from '../models/category.model';
import UserProgress from '../models/userProgress.model';
import AiHistory from '../models/aiHistory.model';
import { IUser } from '../models/user.model';
import { CourseArchitectService } from './courseArchitect.service';
import { DocumentChunk } from './documentProcessor.service';
import { AiServiceError } from './openrouter.service';
import { mapLimit } from './pageReader.service';
import { StudyOptions } from '../utils/studyOptions.util';

export type Visibility = 'public' | 'unlisted' | 'private';

const DEFAULT_BANNER =
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80';
const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

export function generateShareSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${base || 'course'}-${crypto.randomBytes(4).toString('hex')}`;
}

/** Uses an existing category when one matches, without adding to the public list. */
async function resolveCategory(name: string): Promise<string> {
  const wanted = (name || 'General Studies').trim().slice(0, 60);
  const escaped = wanted.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const existing = await Category.findOne({ name: { $regex: `^${escaped}$`, $options: 'i' } }).select('name');
  return existing?.name ?? wanted;
}

export interface BuildCourseInput {
  user: IUser;
  title: string;
  prompt: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  visibility: Visibility;
  banner?: string;
  chunks: DocumentChunk[];
  sourceSummary: string;
  studyOptions?: StudyOptions;
  onProgress?: (progress: number, stage: string) => void;
}

/** Plans a course, saves it, and writes its first lesson. */
export async function buildCourse(input: BuildCourseInput) {
  const { user, studyOptions, chunks, onProgress } = input;

  onProgress?.(15, 'Planning your chapters');
  const plan = await CourseArchitectService.generatePlan({
    courseTitle: input.title,
    userGuidePrompt: input.prompt,
    difficulty: input.difficulty,
    chunks,
    studyOptions,
  });
  const chapters = (Array.isArray(plan.chapters) ? plan.chapters : []).filter((ch) => ch.topics?.length);
  if (!plan.title || !chapters.length) {
    throw new AiServiceError('We could not turn that into a course. Try adding more detail or more pages.', 422);
  }

  onProgress?.(55, 'Setting up your course');
  const course = await Course.create({
    title: plan.title,
    description: plan.description || plan.title,
    longDescription: plan.longDescription || plan.description || '',
    banner: input.banner || DEFAULT_BANNER,
    category: await resolveCategory(plan.category),
    difficulty: ['beginner', 'intermediate', 'advanced'].includes(plan.difficulty) ? plan.difficulty : input.difficulty,
    authors: [
      {
        name: user.name || `${user.firstName} ${user.lastName}`.trim() || 'SabiLearn Creator',
        role: 'Course Creator',
        avatar: user.avatar || DEFAULT_AVATAR,
        bio: 'Created with SabiLearn AI.',
      },
    ],
    whatYouWillLearn: plan.whatYouWillLearn || [],
    prerequisites: plan.prerequisites || [],
    isPublished: input.visibility === 'public',
    isFree: true,
    price: 0,
    order: 100,
    isAiGenerated: true,
    creator: user._id as mongoose.Types.ObjectId,
    visibility: input.visibility,
    shareSlug: generateShareSlug(plan.title),
    sourceSummary: input.sourceSummary,
    documentIndex: plan.documentIndex,
    sourceChunks: plan.chunks,
    studyOptions,
  });

  let topicCount = 0;
  let firstTopic: ITopic | null = null;
  try {
    for (const [chapterIndex, ch] of chapters.entries()) {
      const chapter = await Chapter.create({
        course: course._id,
        title: ch.title,
        description: ch.description || '',
        order: chapterIndex,
        capstoneGoal: ch.capstoneGoal,
        capstoneDifficulty: plan.capstoneDifficulty === 'hard' ? 'hard' : 'medium',
      });
      const topics = await Topic.create(
        ch.topics.map((t, order) => ({
          course: course._id,
          chapter: chapter._id,
          title: t.title,
          description: t.description || '',
          subConcepts: t.subConcepts || [],
          hasCodingTask: Boolean(t.hasCodingTask),
          practiceTaskSummary: t.practiceTaskSummary || '',
          order,
          sectionId: ch.sourceSectionId,
          sourceChunkIndices: ch.chunkIndices,
          contents: [],
          isGenerated: false,
          xp: 50,
          isPublished: true,
        })),
        { ordered: true }
      );
      topicCount += topics.length;
      firstTopic ??= topics[0] as ITopic;
    }

    onProgress?.(65, 'Writing your first lesson');
    if (!(await ensureTopicContent(firstTopic!))) throw new AiServiceError('We could not write the first lesson. Please try again.');
  } catch (error) {
    // Never leave half a course behind.
    await Promise.all([
      Topic.deleteMany({ course: course._id }),
      Chapter.deleteMany({ course: course._id }),
      course.deleteOne(),
    ]);
    throw error;
  }

  await UserProgress.findOneAndUpdate(
    { user: user._id as never, course: course._id },
    { $setOnInsert: { user: user._id, course: course._id, lastTopic: firstTopic!._id, completedTopics: [], percentCompleted: 0 } },
    { upsert: true }
  );
  await AiHistory.create({
    user: user._id as mongoose.Types.ObjectId,
    type: 'course_generation',
    title: `Generated Course: ${course.title}`,
    prompt: input.title || input.prompt.slice(0, 300) || 'From uploaded material',
    metadata: {
      courseId: course._id,
      category: course.category,
      visibility: course.visibility,
      totalChapters: chapters.length,
      totalTopics: topicCount,
      shareSlug: course.shareSlug,
    },
    result: { courseId: course._id, chaptersCount: chapters.length, topicsCount: topicCount },
  });

  return {
    courseId: course._id as mongoose.Types.ObjectId,
    title: course.title,
    shareSlug: course.shareSlug,
    visibility: course.visibility,
    stats: { chapters: chapters.length, topics: topicCount },
  };
}

/** One write per lesson, even if the student opens it while it is being written. */
const topicsInProgress = new Map<string, Promise<boolean>>();

/**
 * Writes a lesson if it has not been written yet. Returns false if it could
 * not be; the student can open it again to retry.
 */
export async function ensureTopicContent(topic: ITopic): Promise<boolean> {
  if (topic.contents?.length) return true;
  const id = String(topic._id);
  const running = topicsInProgress.get(id) ?? writeTopic(topic).finally(() => topicsInProgress.delete(id));
  topicsInProgress.set(id, running);
  try {
    return await running;
  } catch (error) {
    console.error(`[course-builder] lesson ${id} not written:`, (error as Error).message);
    return false;
  }
}

async function writeTopic(topic: ITopic): Promise<boolean> {
  const course = await Course.findById(topic.course).select(
    'title difficulty category isAiGenerated +sourceContext +documentIndex +sourceChunks +studyOptions'
  );
  if (!course || (!course.isAiGenerated && !topic.subConcepts?.length)) return false;
  const chapter = topic.chapter ? await Chapter.findById(topic.chapter).select('title order') : null;

  const data = await CourseArchitectService.generateTopicContent({
    courseTitle: course.title,
    chapterTitle: chapter?.title || 'Chapter',
    topicTitle: topic.title,
    topicDescription: topic.description || '',
    subConcepts: topic.subConcepts || [],
    hasCodingTask: topic.hasCodingTask,
    practiceTaskSummary: topic.practiceTaskSummary,
    order: topic.order || 0,
    difficulty: course.difficulty || 'beginner',
    category: course.category || '',
    sourceContext: course.sourceContext || '',
    chunks: course.sourceChunks || [],
    documentIndex: course.documentIndex || [],
    sectionId: topic.sectionId,
    sourceChunkIndices: topic.sourceChunkIndices,
    chapterIndex: chapter?.order || 0,
    topicIndex: topic.order || 0,
    studyOptions: course.studyOptions,
  });
  if (!data.contents?.length) return false;
  await Topic.updateOne({ _id: topic._id }, { contents: data.contents, isGenerated: true });
  return true;
}

/** Writes the lessons after the first, so they are ready before they are opened. */
export async function writeRemainingLessons(courseId: mongoose.Types.ObjectId): Promise<void> {
  const topics = await Topic.find({ course: courseId, isGenerated: false }).sort({ chapter: 1, order: 1 });
  await mapLimit(topics, 2, (topic) => ensureTopicContent(topic));
}

/** Writes a chapter's end-of-chapter test from the same material as its lessons. */
export async function ensureChapterTest(chapter: IChapter): Promise<void> {
  if (chapter.exercise?.questions?.length) return;
  const course: ICourse | null = await Course.findById(chapter.course).select(
    'title difficulty category isAiGenerated +sourceContext +documentIndex +sourceChunks +studyOptions'
  );
  if (!course || (!course.isAiGenerated && !chapter.capstoneGoal)) return;
  const topics = await Topic.find({ chapter: chapter._id }).sort({ order: 1 }).select('title description subConcepts sourceChunkIndices');

  const exercise = await CourseArchitectService.generateCapstoneAssessment({
    courseTitle: course.title,
    chapterTitle: chapter.title,
    chapterDescription: chapter.description || '',
    capstoneGoal: chapter.capstoneGoal || 'Evaluate mastery of chapter topics',
    topics: topics.map((t) => ({ title: t.title, description: t.description })),
    difficulty: chapter.capstoneDifficulty || 'medium',
    category: course.category,
    sourceContext: CourseArchitectService.getRelevantTopicContext({
      chapterTitle: chapter.title,
      topicTitle: topics.map((t) => t.title).join(' '),
      subConcepts: topics.flatMap((t) => t.subConcepts || []),
      sourceContext: course.sourceContext,
      chunks: course.sourceChunks || [],
      documentIndex: course.documentIndex || [],
      sourceChunkIndices: topics[0]?.sourceChunkIndices,
      chapterIndex: chapter.order,
    }),
    studyOptions: course.studyOptions,
  });
  // A question whose answer is not one of its options can never be passed.
  exercise.questions = (exercise.questions || []).filter((q) => q.options?.includes(q.correctAnswer));
  if (!exercise.questions.length) return;
  chapter.exercise = exercise as IChapter['exercise'];
  await chapter.save();
}
