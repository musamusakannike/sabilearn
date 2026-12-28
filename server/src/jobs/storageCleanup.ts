import fs from 'fs/promises';
import path from 'path';
import { ListObjectsV2Command } from '@aws-sdk/client-s3';
import { r2Client, R2_BUCKET_NAME } from '../config/r2.config';
import StudySource from '../models/studySource.model';
import { FILE_RETENTION_DAYS, SOURCE_PREFIX, UPLOAD_DIR } from '../services/studySource.service';
import { deleteFromR2 } from '../utils/r2.util';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Deletes originals past their retention date. The text read from them stays. */
export async function expireStudyFiles(now = new Date()): Promise<number> {
  let deleted = 0;
  const sources = StudySource.find({ filesExpireAt: { $lte: now }, 'files.key': { $exists: true } })
    .select('files')
    .cursor();
  for await (const source of sources) {
    for (const [index, file] of source.files.entries()) {
      if (!file.key) continue;
      try {
        await deleteFromR2(file.key);
        await StudySource.updateOne({ _id: source._id }, { $unset: { [`files.${index}.key`]: 1 } });
        deleted++;
      } catch (error) {
        // Still has its key, so the next run tries again.
        console.warn('[storage-cleanup] could not delete file:', (error as Error).message);
      }
    }
  }
  return deleted;
}

/**
 * Deletes student uploads nothing points to, such as after a crash. Only looks
 * under SOURCE_PREFIX: banners, avatars and lesson media are never touched.
 */
export async function sweepOrphanedFiles(now = new Date()): Promise<number> {
  if (!R2_BUCKET_NAME) return 0;
  const cutoff = now.getTime() - (FILE_RETENTION_DAYS + 1) * DAY_MS;
  let deleted = 0;
  let token: string | undefined;
  do {
    const page = await r2Client.send(
      new ListObjectsV2Command({ Bucket: R2_BUCKET_NAME, Prefix: SOURCE_PREFIX, ContinuationToken: token })
    );
    const old = (page.Contents ?? [])
      .filter((object) => object.Key?.startsWith(SOURCE_PREFIX) && object.LastModified && object.LastModified.getTime() < cutoff)
      .map((object) => object.Key!);
    if (old.length) {
      const inUse = new Set<string>(await StudySource.distinct('files.key', { 'files.key': { $in: old } }));
      for (const key of old.filter((k) => !inUse.has(k))) {
        await deleteFromR2(key);
        deleted++;
      }
    }
    token = page.NextContinuationToken;
  } while (token);
  return deleted;
}

/** Removes uploads left on the server's disk by a crash. */
export async function sweepTempUploads(now = new Date()): Promise<number> {
  let deleted = 0;
  for (const name of await fs.readdir(UPLOAD_DIR).catch(() => [] as string[])) {
    const file = path.join(UPLOAD_DIR, name);
    const stat = await fs.stat(file).catch(() => null);
    if (stat && now.getTime() - stat.mtimeMs > DAY_MS) {
      await fs.rm(file, { force: true });
      deleted++;
    }
  }
  return deleted;
}

export async function runStorageCleanup(): Promise<number> {
  return (await expireStudyFiles()) + (await sweepOrphanedFiles()) + (await sweepTempUploads());
}
