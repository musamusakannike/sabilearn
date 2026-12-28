import crypto from 'crypto';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import StudySource, { IStudyPage, IStudySource } from '../models/studySource.model';
import User, { IUser } from '../models/user.model';
import { countScannedPages, getStudyPlan, StudyPlan, SUBSCRIBER_PLAN } from '../middlewares/courseQuota.middleware';
import { deleteFromR2, uploadToR2 } from '../utils/r2.util';
import { TaskQueue } from '../utils/taskQueue.util';
import { AiServiceError } from './openrouter.service';
import { PageRange, PlannedFile, planFile, UnreadableFileError } from './pageReader.service';

export const UPLOAD_DIR = path.join(os.tmpdir(), 'sabilearn-uploads');
export const SOURCE_PREFIX = 'study-uploads/';
/** Students can reopen the original for this long; the text is kept. */
export const FILE_RETENTION_DAYS = 7;
export const MAX_FILES = 40;
export const MAX_FILE_BYTES = 35 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = 80 * 1024 * 1024;

const MAX_ATTEMPTS = 2;
const readQueue = new TaskQueue('study-reader', Math.max(1, Number(process.env.STUDY_READ_CONCURRENCY) || 1));

const removeFiles = (paths: Array<string | undefined>) =>
  Promise.all(paths.map((file) => (file ? fs.rm(file, { force: true }).catch(() => {}) : undefined)));

export const removeUploads = (files: Express.Multer.File[]) => removeFiles(files.map((file) => file.path));

export async function createSource(user: IUser, files: Express.Multer.File[], title: string, pageRange?: PageRange): Promise<IStudySource> {
  const fallback = files.length > 1 && files.every((f) => f.mimetype.startsWith('image/')) ? `${files.length} photos` : files[0].originalname.replace(/\.[^.]+$/, '');
  const source = await StudySource.create({
    user: user._id as never,
    title: (title || fallback).slice(0, 160),
    pageRange: files.length === 1 ? pageRange : undefined,
    files: files.map((file) => ({ name: file.originalname, mimetype: file.mimetype, size: file.size, tmpPath: file.path, pageCount: 0 })),
  });
  enqueueRead(source);
  return source;
}

const enqueueRead = (source: IStudySource) => readQueue.add(() => readSource(String(source._id)));

export function checkPageLimits(plan: StudyPlan, pages: number, scanned: number): void {
  const upgrade = plan === SUBSCRIBER_PLAN ? '' : ` Subscribers can use up to ${SUBSCRIBER_PLAN.maxPages} pages.`;
  if (pages > plan.maxPages) {
    throw new UnreadableFileError(`That is ${pages} pages, and the limit is ${plan.maxPages}. Choose a page range or fewer files.${upgrade}`);
  }
  if (scanned > plan.maxScannedPages) {
    throw new UnreadableFileError(
      `That has ${scanned} scanned or handwritten pages, and the limit is ${plan.maxScannedPages}. Choose a page range or fewer files.${upgrade}`
    );
  }
}

async function readSource(id: string): Promise<void> {
  const source = await StudySource.findById(id);
  if (!source || source.status !== 'reading') return;
  const plans: PlannedFile[] = [];
  const storedKeys: string[] = [];

  try {
    source.attempts += 1;
    if (source.attempts > MAX_ATTEMPTS) throw new UnreadableFileError('Reading these files keeps failing. Try fewer pages at a time.');
    source.pagesDone = 0;
    await source.save();

    const user = await User.findById(source.user);
    if (!user) throw new UnreadableFileError('Account not found.');

    // Count pages first: nothing is spent on AI until the limits are checked.
    for (const file of source.files) {
      plans.push(await planFile(file.tmpPath!, file.name, file.mimetype, source.pageRange));
      file.pageCount = plans[plans.length - 1].pageCount;
    }
    const pageCount = plans.reduce((sum, plan) => sum + plan.pageCount, 0);
    const scannedCount = plans.reduce((sum, plan) => sum + plan.scannedCount, 0);
    if (!pageCount) throw new UnreadableFileError('We could not find anything to read in these files.');
    const { plan } = await getStudyPlan(user);
    checkPageLimits(plan, pageCount, scannedCount);
    if ((await countScannedPages(user._id, plan)) + scannedCount > plan.scannedPagesPerPeriod) {
      throw new UnreadableFileError(
        `You have reached this ${plan.period}'s limit for reading scanned and handwritten pages. Typed files still work.`
      );
    }
    source.pageCount = pageCount;
    source.scannedCount = scannedCount;
    await source.save();

    const pages: IStudyPage[] = [];
    const firstPage = source.pageRange?.start && source.pageRange.start > 1 ? source.pageRange.start : 1;
    for (const [fileIndex, filePlan] of plans.entries()) {
      const result = await filePlan.read(() => {
        void StudySource.updateOne({ _id: id }, { $inc: { pagesDone: 1 } }).catch(() => {});
      });
      await filePlan.close();
      for (const page of result.pages) pages.push({ ...page, number: firstPage + pages.length, fileIndex });

      // The text is what matters: a storage fault must not lose the reading.
      const { buffer, mimetype, extension } = result.stored;
      const key = `${SOURCE_PREFIX}${source.user}/${crypto.randomUUID()}.${extension}`;
      try {
        await uploadToR2(buffer, key, mimetype);
        storedKeys.push(key);
        Object.assign(source.files[fileIndex], { key, storedMimetype: mimetype, storedSize: buffer.length });
      } catch (error) {
        console.error('[study-reader] original not stored:', (error as Error).message);
      }
    }
    if (!pages.some((page) => page.text.trim())) {
      throw new UnreadableFileError('We could not read any text. Try clearer photos: good light, flat page, no shadows.');
    }

    const files = source.files.map((file) => ({ ...(file as unknown as { toObject(): object }).toObject(), tmpPath: undefined }));
    const saved = await StudySource.updateOne(
      { _id: id, deletedAt: null },
      {
        status: 'ready',
        pages,
        files,
        pagesDone: pageCount,
        filesExpireAt: new Date(Date.now() + FILE_RETENTION_DAYS * 24 * 60 * 60 * 1000),
        $unset: { error: 1 },
      }
    );
    // Deleted by the student while it was being read.
    if (!saved.matchedCount) await Promise.all(storedKeys.map((key) => deleteFromR2(key).catch(() => {})));
  } catch (error) {
    const expected = error instanceof UnreadableFileError || error instanceof AiServiceError;
    if (!expected) console.error('[study-reader] failed:', error);
    await Promise.all(storedKeys.map((key) => deleteFromR2(key).catch(() => {})));
    await StudySource.updateOne(
      { _id: id },
      {
        status: 'failed',
        error: expected ? (error as Error).message : 'Something went wrong while reading your files. Please try again.',
        scannedCount: 0,
      }
    );
  } finally {
    await Promise.all(plans.map((plan) => plan.close().catch(() => {})));
    await removeFiles(source.files.map((file) => file.tmpPath));
  }
}

/** Continues uploads that a restart interrupted. */
export async function resumeInterruptedReads(): Promise<void> {
  for (const source of await StudySource.find({ status: 'reading' })) {
    const present = await Promise.all(source.files.map((f) => (f.tmpPath ? fs.access(f.tmpPath).then(() => true, () => false) : false)));
    if (present.length && present.every(Boolean)) enqueueRead(source);
    else {
      await StudySource.updateOne(
        { _id: source._id },
        { status: 'failed', scannedCount: 0, error: 'Reading was interrupted. Please add your files again.' }
      );
    }
  }
}

/** Deletes the text and files. A stub stays so usage limits still count it. */
export async function deleteSource(source: IStudySource): Promise<void> {
  const keys = source.files.map((file) => file.key).filter(Boolean) as string[];
  await StudySource.updateOne(
    { _id: source._id },
    { deletedAt: new Date(), title: 'Deleted', pages: [], $unset: { error: 1 }, ...(source.status === 'reading' ? {} : { files: [] }) }
  );
  // Anything that fails here is caught by the nightly sweep.
  await Promise.all(keys.map((key) => deleteFromR2(key).catch((e) => console.warn('[study] delete failed:', e.message))));
}

/** Removes everything a user uploaded, when their account is deleted. */
export async function deleteAllSources(userId: unknown): Promise<void> {
  for (const source of await StudySource.find({ user: userId as never, deletedAt: null }).select('-pages')) {
    await deleteSource(source);
  }
}
