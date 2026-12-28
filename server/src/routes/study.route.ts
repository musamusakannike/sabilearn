import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import multer from 'multer';
import {
  downloadFile,
  generate,
  getActiveJobs,
  getJob,
  getQuota,
  getSource,
  listSources,
  removeSource,
  updatePage,
  uploadSource,
} from '../controllers/study.controller';
import { protect } from '../middlewares/auth.middleware';
import { MAX_FILE_BYTES, MAX_FILES, removeUploads, UPLOAD_DIR } from '../services/studySource.service';

// ==========================================
// STUDY STUDIO: upload notes, then make a course or quiz from them
// Base: /api/v1/ai/study
// ==========================================
const router = Router();

// Uploads go to disk: several 35MB files in memory would exhaust the server.
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => fs.mkdir(UPLOAD_DIR, { recursive: true, mode: 0o700 }, (error) => cb(error, UPLOAD_DIR)),
    filename: (_req, _file, cb) => cb(null, crypto.randomUUID()),
  }),
  limits: { fileSize: MAX_FILE_BYTES, files: MAX_FILES },
}).any();

const receiveFiles = (req: Request, res: Response, next: NextFunction): void => {
  upload(req, res, (error: unknown) => {
    if (!error) return next();
    void removeUploads((req.files as Express.Multer.File[] | undefined) ?? []);
    const code = (error as { code?: string }).code;
    const message =
      code === 'LIMIT_FILE_SIZE'
        ? `Each file can be up to ${MAX_FILE_BYTES / 1024 / 1024}MB.`
        : code === 'LIMIT_FILE_COUNT'
          ? `Add up to ${MAX_FILES} files at a time.`
          : 'The upload did not finish. Check your connection and try again.';
    res.status(400).json({ success: false, message });
  });
};

router.use(protect);

router.get('/quota', getQuota);
router.get('/sources', listSources);
router.post('/sources', receiveFiles, uploadSource);
router.get('/sources/:id', getSource);
router.delete('/sources/:id', removeSource);
router.patch('/sources/:id/pages/:number', updatePage);
router.get('/sources/:id/files/:index', downloadFile);
router.post('/generate', generate);
router.get('/jobs/active', getActiveJobs);
router.get('/jobs/:id', getJob);

export default router;
