import { Response, NextFunction } from 'express';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import mongoose from 'mongoose';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { getStudyPlan, getUserQuotaStats, quotaMessage, reserveGeneration } from '../middlewares/courseQuota.middleware';
import GenerationJob, { IGenerationJob } from '../models/generationJob.model';
import StudySource, { IStudySource } from '../models/studySource.model';
import { r2Client, R2_BUCKET_NAME } from '../config/r2.config';
import { checkPageLimits, createSource, deleteSource, MAX_UPLOAD_BYTES, removeUploads } from '../services/studySource.service';
import { startGeneration } from '../services/studyGeneration.service';
import { detectFormat, UnreadableFileError } from '../services/pageReader.service';
import { parseStudyOptions } from '../utils/studyOptions.util';

type Handler = (req: AuthenticatedRequest, res: Response) => Promise<void>;
const handle =
  (handler: Handler) =>
  (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    handler(req, res).catch(next);
  };

const fail = (res: Response, status: number, message: string) => {
  res.status(status).json({ success: false, message });
};

const MAX_READING_AT_ONCE = 3;

function summarise(source: IStudySource) {
  return {
    _id: source._id,
    title: source.title,
    status: source.status,
    error: source.error,
    pageCount: source.pageCount,
    pagesDone: Math.min(source.pagesDone, source.pageCount),
    scannedCount: source.scannedCount,
    files: source.files.map((file) => ({ name: file.name, pageCount: file.pageCount, available: Boolean(file.key) })),
    filesExpireAt: source.filesExpireAt,
    createdAt: source.createdAt,
  };
}

const describeJob = (job: IGenerationJob) => ({
  _id: job._id,
  kind: job.kind,
  status: job.status,
  progress: job.progress,
  stage: job.stage,
  title: job.title,
  error: job.error,
  resultId: job.resultId,
  createdAt: job.createdAt,
});

async function findSource(req: AuthenticatedRequest, res: Response): Promise<IStudySource | null> {
  const id = String(req.params.id);
  const source = mongoose.isValidObjectId(id)
    ? await StudySource.findOne({ _id: id, user: req.user!._id as never, deletedAt: null })
    : null;
  if (!source) fail(res, 404, 'We could not find that upload.');
  return source;
}

/** GET /ai/study/quota */
export const getQuota = handle(async (req, res) => {
  res.json({ success: true, data: await getUserQuotaStats(req.user!) });
});

/** POST /ai/study/sources: accepts files and starts reading them. */
export const uploadSource = handle(async (req, res) => {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  let accepted = false;
  try {
    if (!files.length) return fail(res, 400, 'Add at least one file or photo.');
    if (files.reduce((sum, file) => sum + file.size, 0) > MAX_UPLOAD_BYTES) {
      return fail(res, 413, `These files are over ${MAX_UPLOAD_BYTES / 1024 / 1024}MB together. Add fewer at a time.`);
    }
    // Busboy decodes names as latin1; restore names with accents.
    for (const file of files) {
      const utf8 = Buffer.from(file.originalname, 'latin1').toString('utf8');
      if (!utf8.includes('\uFFFD')) file.originalname = utf8;
      detectFormat(file.originalname, file.mimetype);
    }

    const reading = await StudySource.countDocuments({ user: req.user!._id as never, status: 'reading', deletedAt: null });
    if (reading >= MAX_READING_AT_ONCE) {
      return fail(res, 429, 'We are still reading your other files. Please wait for them to finish.');
    }

    const page = (value: unknown) => {
      const n = parseInt(String(value ?? ''), 10);
      return n > 0 ? n : undefined;
    };
    const range = { start: page(req.body?.startPage), end: page(req.body?.endPage) };
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const source = await createSource(req.user!, files, title, range.start || range.end ? range : undefined);
    accepted = true;
    res.status(202).json({ success: true, data: summarise(source) });
  } finally {
    if (!accepted) await removeUploads(files);
  }
});

/** GET /ai/study/sources */
export const listSources = handle(async (req, res) => {
  const sources = await StudySource.find({ user: req.user!._id as never, deletedAt: null })
    .select('-pages')
    .sort({ createdAt: -1 })
    .limit(30);
  res.json({ success: true, data: sources.map(summarise) });
});

/** GET /ai/study/sources/:id: with `?pages=1`, includes the text we read. */
export const getSource = handle(async (req, res) => {
  const source = await findSource(req, res);
  if (!source) return;
  res.json({
    success: true,
    data: {
      ...summarise(source),
      toCheck: source.pages.filter((page) => page.quality !== 'good').map((page) => page.number),
      ...(req.query.pages ? { pages: source.pages } : {}),
    },
  });
});

/** PATCH /ai/study/sources/:id/pages/:number: the student corrects what we read. */
export const updatePage = handle(async (req, res) => {
  const text = req.body?.text;
  if (typeof text !== 'string' || text.length > 30_000) return fail(res, 400, 'That page text is not valid.');
  const source = await findSource(req, res);
  if (!source) return;
  const result = await StudySource.updateOne(
    { _id: source._id, status: 'ready', 'pages.number': Number(req.params.number) },
    { $set: { 'pages.$.text': text.trim(), 'pages.$.quality': 'good', 'pages.$.editedByUser': true } }
  );
  if (!result.matchedCount) return fail(res, 404, 'We could not find that page.');
  res.json({ success: true });
});

/** GET /ai/study/sources/:id/files/:index: the original, while we still have it. */
export const downloadFile = handle(async (req, res) => {
  const source = await findSource(req, res);
  if (!source) return;
  const file = source.files[Number(req.params.index)];
  if (!file?.key) return fail(res, 410, 'The original file has been cleared. The text we read from it is still here.');
  const object = await r2Client.send(new GetObjectCommand({ Bucket: R2_BUCKET_NAME, Key: file.key }));
  res.setHeader('Content-Type', file.storedMimetype || 'application/octet-stream');
  res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(file.name)}`);
  res.setHeader('Cache-Control', 'private, no-store');
  await pipeline(object.Body as Readable, res);
});

/** DELETE /ai/study/sources/:id */
export const removeSource = handle(async (req, res) => {
  const source = await findSource(req, res);
  if (!source) return;
  await deleteSource(source);
  res.json({ success: true });
});

/** POST /ai/study/generate: starts a course or quiz and returns its job. */
export const generate = handle(async (req, res) => {
  const user = req.user!;
  const body = req.body ?? {};
  if (body.kind !== 'course' && body.kind !== 'quiz') return fail(res, 400, 'Choose a course or a quiz.');

  const options = parseStudyOptions(body.options);
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 160) : '';
  const visibility = ['public', 'unlisted'].includes(body.visibility) ? body.visibility : 'private';
  const ids: string[] = [...new Set<string>((Array.isArray(body.sourceIds) ? body.sourceIds : []).map(String))];
  if (ids.length > 10 || !ids.every((id) => mongoose.isValidObjectId(id))) return fail(res, 400, 'Choose up to 10 uploads.');

  const found = await StudySource.find({ _id: { $in: ids }, user: user._id as never, deletedAt: null, status: 'ready' });
  if (found.length !== ids.length) return fail(res, 409, 'Some of your files are not ready yet. Wait for them to finish, or remove them.');
  const sources = ids.map((id) => found.find((source) => String(source._id) === id)!);
  if (!sources.length && !title && !options.instructions && !options.focus) {
    return fail(res, 400, 'Add your notes, or tell us what you want to study.');
  }

  const { plan } = await getStudyPlan(user);
  try {
    checkPageLimits(
      plan,
      sources.reduce((sum, source) => sum + source.pageCount, 0),
      sources.reduce((sum, source) => sum + source.scannedCount, 0)
    );
  } catch (error) {
    if (error instanceof UnreadableFileError) return fail(res, 400, error.message);
    throw error;
  }

  const { job } = await reserveGeneration(user, body.kind, { title, sources: ids as never, options });
  if (!job) return fail(res, 429, quotaMessage(plan));
  // A topic typed only as a focus still says what to study.
  startGeneration(job, user, { kind: body.kind, title: title || (sources.length ? '' : options.focus), options, visibility, sources });
  res.status(202).json({ success: true, data: describeJob(job) });
});

/** GET /ai/study/jobs/:id */
export const getJob = handle(async (req, res) => {
  const id = String(req.params.id);
  const job = mongoose.isValidObjectId(id) ? await GenerationJob.findOne({ _id: id, user: req.user!._id as never }) : null;
  if (!job) return fail(res, 404, 'We could not find that.');
  res.json({ success: true, data: describeJob(job) });
});

/** GET /ai/study/jobs/active: lets the app pick up progress after being closed. */
export const getActiveJobs = handle(async (req, res) => {
  const jobs = await GenerationJob.find({ user: req.user!._id as never, status: { $in: ['queued', 'running'] } }).sort({ createdAt: -1 });
  res.json({ success: true, data: jobs.map(describeJob) });
});
