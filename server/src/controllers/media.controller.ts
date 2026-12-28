import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { uploadToR2 } from '../utils/r2.util';
import { compressDisplayImage } from '../utils/imageCompress.util';

interface MulterRequest extends AuthenticatedRequest {
  file?: Express.Multer.File;
}

const sanitizeFileName = (name: string): string =>
  name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-80);

export const uploadMedia = async (req: MulterRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded.' });
      return;
    }

    const kind = req.file.mimetype.startsWith('video/') ? 'videos' : 'images';
    const media =
      kind === 'images'
        ? await compressDisplayImage(req.file.buffer, req.file.mimetype, 1600)
        : { buffer: req.file.buffer, mimetype: req.file.mimetype, extension: '' };
    const name = sanitizeFileName(req.file.originalname);
    const fileName = media.mimetype === req.file.mimetype ? name : `${name.replace(/\.[^.]+$/, '')}.${media.extension}`;
    const fileKey = `topics/${kind}/${Date.now()}-${fileName}`;
    const url = await uploadToR2(media.buffer, fileKey, media.mimetype);

    res.status(201).json({
      success: true,
      data: {
        url,
        key: fileKey,
        type: kind === 'videos' ? 'video' : 'image',
        mimeType: media.mimetype,
        size: media.buffer.length,
      },
    });
  } catch (error) {
    next(error);
  }
};
