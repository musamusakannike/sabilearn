import mongoose, { Schema, Document } from 'mongoose';
import type { StudyOptions } from '../utils/studyOptions.util';

export type GenerationKind = 'course' | 'quiz';
export type GenerationStatus = 'queued' | 'running' | 'completed' | 'failed';

/**
 * One course or quiz generation. Also the usage ledger: every job that has not
 * failed counts toward the quota, even if its result is deleted later.
 */
export interface IGenerationJob extends Document {
  user: mongoose.Types.ObjectId;
  kind: GenerationKind;
  status: GenerationStatus;
  progress: number;
  stage: string;
  title: string;
  error?: string;
  sources: mongoose.Types.ObjectId[];
  options?: StudyOptions;
  resultId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const GenerationJobSchema = new Schema<IGenerationJob>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    kind: { type: String, enum: ['course', 'quiz'], required: true },
    status: { type: String, enum: ['queued', 'running', 'completed', 'failed'], default: 'queued', index: true },
    progress: { type: Number, default: 0 },
    stage: { type: String, default: 'Waiting to start' },
    title: { type: String, default: '' },
    error: String,
    sources: [{ type: Schema.Types.ObjectId, ref: 'StudySource' }],
    options: { type: Schema.Types.Mixed },
    resultId: { type: Schema.Types.ObjectId },
  },
  { timestamps: true }
);

GenerationJobSchema.index({ user: 1, createdAt: -1 });
// Quotas look back one month at most.
GenerationJobSchema.index({ createdAt: 1 }, { expireAfterSeconds: 62 * 24 * 60 * 60 });

export default mongoose.model<IGenerationJob>('GenerationJob', GenerationJobSchema);
