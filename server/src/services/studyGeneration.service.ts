import mongoose from 'mongoose';
import AiHistory from '../models/aiHistory.model';
import GenerationJob, { GenerationKind, IGenerationJob } from '../models/generationJob.model';
import { IStudySource } from '../models/studySource.model';
import { IUser } from '../models/user.model';
import { StudyOptions } from '../utils/studyOptions.util';
import { TaskQueue } from '../utils/taskQueue.util';
import { buildCourse, Visibility, writeRemainingLessons } from './courseBuilder.service';
import { DocumentProcessorService } from './documentProcessor.service';
import { notify } from './notification.service';
import { AiServiceError } from './openrouter.service';
import { generateQuiz } from './quizGenerator.service';

const jobQueue = new TaskQueue('study-generation', Math.max(1, Number(process.env.QUEUE_CONCURRENCY) || 3));
/** Separate, so long courses never hold up someone else's quiz. */
const lessonQueue = new TaskQueue('study-lessons', 1);

export interface GenerationRequest {
  kind: GenerationKind;
  title: string;
  options: StudyOptions;
  visibility: Visibility;
  sources: IStudySource[];
}

export function startGeneration(job: IGenerationJob, user: IUser, request: GenerationRequest): void {
  jobQueue.add(() => run(job, user, request));
}

async function run(job: IGenerationJob, user: IUser, request: GenerationRequest): Promise<void> {
  const update = (progress: number, stage: string) =>
    void GenerationJob.updateOne({ _id: job._id, status: 'running' }, { progress, stage }).catch(() => {});
  try {
    await GenerationJob.updateOne({ _id: job._id }, { status: 'running', progress: 5, stage: 'Going through your material' });
    const result = request.kind === 'course' ? await makeCourse(user, request, update) : await makeQuiz(user, request, update);
    await GenerationJob.updateOne(
      { _id: job._id },
      { status: 'completed', progress: 100, stage: 'Ready', title: result.title, resultId: result.id }
    );
    await notify({
      user: user._id as mongoose.Types.ObjectId,
      type: 'success',
      category: 'course',
      title: request.kind === 'course' ? 'Your course is ready' : 'Your quiz is ready',
      message: result.title,
      actionUrl: request.kind === 'course' ? `/dashboard/courses/${result.id}` : `/dashboard/ai/quiz/${result.id}`,
      data: request.kind === 'course' ? { courseId: String(result.id) } : { quizId: String(result.id) },
      dedupeKey: `generation:${job._id}`,
    });
    if (request.kind === 'course') lessonQueue.add(() => writeRemainingLessons(result.id));
  } catch (error) {
    const expected = error instanceof AiServiceError;
    if (!expected) console.error('[study-generation] failed:', error);
    // Failed jobs do not count toward the student's allowance.
    await GenerationJob.updateOne(
      { _id: job._id },
      { status: 'failed', error: expected ? error.message : 'Something went wrong. Please try again; this did not use up a generation.' }
    );
  }
}

type Update = (progress: number, stage: string) => void;

async function makeCourse(user: IUser, { sources, options, title, visibility }: GenerationRequest, update: Update) {
  const text = sources
    .map((source) => `--- ${source.title} ---\n${source.pages.map((page) => page.text).filter(Boolean).join('\n\n')}`)
    .join('\n\n');
  const chunks = sources.length ? DocumentProcessorService.createDocumentChunks(DocumentProcessorService.sanitizeExtractedText(text)) : [];
  const pages = sources.reduce((sum, source) => sum + source.pages.length, 0);
  const course = await buildCourse({
    user,
    title,
    prompt: options.instructions,
    difficulty: options.level,
    visibility,
    chunks,
    sourceSummary: pages ? `Made from ${pages} page${pages === 1 ? '' : 's'} of notes.` : 'Made from a description.',
    studyOptions: options,
    onProgress: update,
  });
  return { id: course.courseId, title: course.title };
}

async function makeQuiz(user: IUser, { sources, options, title }: GenerationRequest, update: Update) {
  update(15, 'Writing your questions');
  // With several uploads a page number alone would be ambiguous.
  let number = 0;
  const pages = sources.flatMap((source) =>
    source.pages.map((page) => ({ number: sources.length === 1 ? page.number : ++number, text: page.text }))
  );
  const topic = [title, sources.length ? '' : options.instructions].filter(Boolean).join('. ');
  const questions = await generateQuiz({
    topic,
    pages,
    options,
    onProgress: (done, total) => update(15 + Math.round((done / total) * 75), 'Writing your questions'),
  });
  if (sources.length > 1) questions.forEach((question) => delete question.page);

  update(95, 'Saving your quiz');
  const name = title || sources.map((source) => source.title).join(', ') || options.instructions;
  const history = await AiHistory.create({
    user: user._id as mongoose.Types.ObjectId,
    type: 'quiz',
    title: name.slice(0, 160),
    prompt: name.slice(0, 300),
    metadata: {
      count: questions.length,
      difficulty: options.quizDifficulty,
      feedback: options.feedback,
      timeLimitMinutes: options.timeLimitMinutes,
      sourceIds: sources.map((source) => source._id),
    },
    result: questions,
  });
  return { id: history._id as mongoose.Types.ObjectId, title: history.title };
}

/** Jobs live in memory, so a restart ends them. Say so, and give the allowance back. */
export async function failInterruptedJobs(): Promise<void> {
  await GenerationJob.updateMany(
    { status: { $in: ['queued', 'running'] } },
    { status: 'failed', error: 'This was interrupted. Please try again; it did not use up a generation.' }
  );
}

