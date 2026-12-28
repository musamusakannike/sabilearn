import mongoose, { Schema, Document } from 'mongoose';
import type { PageKind, PageQuality } from '../services/pageReader.service';

export interface IStudyFile {
  name: string;
  mimetype: string;
  size: number;
  /** Where the upload waits on disk until it has been read. */
  tmpPath?: string;
  pageCount: number;
  /** Compressed copy in R2. Empty once the file has expired. */
  key?: string;
  storedMimetype?: string;
  storedSize?: number;
}

export interface IStudyPage {
  number: number;
  fileIndex: number;
  kind: PageKind;
  quality: PageQuality;
  text: string;
  editedByUser?: boolean;
}

export type StudySourceStatus = 'reading' | 'ready' | 'failed';

/** Material a student uploaded, and the text read from it. */
export interface IStudySource extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  status: StudySourceStatus;
  error?: string;
  attempts: number;
  pageRange?: { start?: number; end?: number };
  pagesDone: number;
  pageCount: number;
  /** Pages the AI read as images. Kept after deletion, for usage limits. */
  scannedCount: number;
  files: IStudyFile[];
  pages: IStudyPage[];
  filesExpireAt?: Date;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const StudySourceSchema = new Schema<IStudySource>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    status: { type: String, enum: ['reading', 'ready', 'failed'], default: 'reading', index: true },
    error: String,
    attempts: { type: Number, default: 0 },
    pageRange: { type: new Schema({ start: Number, end: Number }, { _id: false }), default: undefined },
    pagesDone: { type: Number, default: 0 },
    pageCount: { type: Number, default: 0 },
    scannedCount: { type: Number, default: 0 },
    files: [
      new Schema<IStudyFile>(
        {
          name: { type: String, required: true },
          mimetype: { type: String, default: '' },
          size: { type: Number, default: 0 },
          tmpPath: String,
          pageCount: { type: Number, default: 0 },
          key: String,
          storedMimetype: String,
          storedSize: Number,
        },
        { _id: false }
      ),
    ],
    pages: [
      new Schema<IStudyPage>(
        {
          number: { type: Number, required: true },
          fileIndex: { type: Number, required: true },
          kind: { type: String, required: true },
          quality: { type: String, required: true },
          text: { type: String, default: '' },
          editedByUser: { type: Boolean, default: undefined },
        },
        { _id: false }
      ),
    ],
    filesExpireAt: { type: Date, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

StudySourceSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model<IStudySource>('StudySource', StudySourceSchema);
