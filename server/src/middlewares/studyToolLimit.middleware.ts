import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware';
import { getStudyPlan } from './courseQuota.middleware';
import User from '../models/user.model';

/** Summarise and Ask share one daily allowance. Days are UTC, like the course and quiz allowance. */
export const FREE_STUDY_TOOL_USES = 10;
export const SUBSCRIBER_STUDY_TOOL_USES = 50;

export interface StudyToolAllowance {
  limit: number;
  remaining: number;
  isSubscribed: boolean;
}

export const studyToolDay = (now = new Date()): string => now.toISOString().slice(0, 10);

export const studyToolLimit = (isSubscribed: boolean): number => (isSubscribed ? SUBSCRIBER_STUDY_TOOL_USES : FREE_STUDY_TOOL_USES);

export const studyToolMessage = (isSubscribed: boolean): string =>
  isSubscribed
    ? `You have used all ${SUBSCRIBER_STUDY_TOOL_USES} summaries and questions for today. You get more tomorrow.`
    : `You have used your ${FREE_STUDY_TOOL_USES} free summaries and questions for today. You get more tomorrow, or subscribe for ${SUBSCRIBER_STUDY_TOOL_USES} a day.`;

/** What is left today. A count from an earlier day no longer matters. */
export function remainingUses(use: { day?: string; count?: number } | null | undefined, limit: number, day = studyToolDay()): number {
  const used = use?.day === day ? use.count ?? 0 : 0;
  return Math.max(0, limit - used);
}

export async function getStudyToolAllowance(user: { _id: unknown; role?: string }): Promise<StudyToolAllowance> {
  const [{ isSubscribed }, record] = await Promise.all([getStudyPlan(user), User.findById(user._id).select('+studyToolUse')]);
  const limit = studyToolLimit(isSubscribed);
  return { limit, remaining: remainingUses(record?.studyToolUse, limit), isSubscribed };
}

/**
 * Takes one use before the AI is called. One conditional update, so requests
 * sent at the same moment cannot go over the limit.
 */
export const takeStudyToolUse = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { isSubscribed } = await getStudyPlan(req.user!);
    const limit = studyToolLimit(isSubscribed);
    const day = studyToolDay();
    const taken = await User.findOneAndUpdate(
      { _id: req.user!._id, $or: [{ 'studyToolUse.day': { $ne: day } }, { 'studyToolUse.count': { $lt: limit } }] },
      [
        {
          $set: {
            studyToolUse: {
              day,
              count: { $cond: [{ $eq: ['$studyToolUse.day', day] }, { $add: ['$studyToolUse.count', 1] }, 1] },
            },
          },
        },
      ],
      { returnDocument: 'after', timestamps: false, updatePipeline: true }
    ).select('+studyToolUse');

    if (!taken) {
      res.status(429).json({ success: false, message: studyToolMessage(isSubscribed), data: { limit, remaining: 0, isSubscribed } });
      return;
    }
    const allowance: StudyToolAllowance = { limit, remaining: remainingUses(taken.studyToolUse, limit, day), isSubscribed };
    res.locals.studyToolDay = day;
    res.locals.studyToolAllowance = allowance;
    next();
  } catch (error) {
    next(error);
  }
};

/** Gives the use back when the AI failed. Never throws: the original error matters more. */
export async function returnStudyToolUse(req: AuthenticatedRequest, res: Response): Promise<void> {
  const day = res.locals.studyToolDay;
  if (!day) return;
  await User.updateOne(
    { _id: req.user!._id, 'studyToolUse.day': day, 'studyToolUse.count': { $gt: 0 } },
    { $inc: { 'studyToolUse.count': -1 } },
    { timestamps: false }
  ).catch((error: Error) => console.error('Could not return a study tool use:', error.message));
}
