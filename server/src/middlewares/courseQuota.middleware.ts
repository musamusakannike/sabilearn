import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware';
import Subscription from '../models/subscription.model';
import GenerationJob, { GenerationKind, IGenerationJob } from '../models/generationJob.model';
import StudySource from '../models/studySource.model';
import { isSubscriptionActive } from '../utils/subscription.util';

export interface StudyPlan {
  /** Courses and quizzes share this allowance. */
  generations: number;
  period: 'day' | 'month';
  /** Pages in one upload, and in one generation. */
  maxPages: number;
  /** Of those, pages that must be read as images. */
  maxScannedPages: number;
  /** Image pages read per period, whether or not anything is generated. */
  scannedPagesPerPeriod: number;
}

export const SUBSCRIBER_PLAN: StudyPlan = {
  generations: 5,
  period: 'day',
  maxPages: 300,
  maxScannedPages: 150,
  scannedPagesPerPeriod: 750,
};

export const FREE_PLAN: StudyPlan = {
  generations: 2,
  period: 'month',
  maxPages: 20,
  maxScannedPages: 20,
  scannedPagesPerPeriod: 60,
};

export function periodStart(period: StudyPlan['period'], now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), period === 'day' ? now.getUTCDate() : 1));
}

type QuotaUser = { _id: unknown; role?: string };

export async function getStudyPlan(user: QuotaUser): Promise<{ plan: StudyPlan; isSubscribed: boolean }> {
  const subscription = await Subscription.findOne({ user: user._id as never }).select('status currentPeriodEnd');
  const isSubscribed = user.role === 'admin' || isSubscriptionActive(subscription);
  return { plan: isSubscribed ? SUBSCRIBER_PLAN : FREE_PLAN, isSubscribed };
}

const countGenerations = (userId: unknown, plan: StudyPlan) =>
  GenerationJob.countDocuments({
    user: userId as never,
    status: { $ne: 'failed' },
    createdAt: { $gte: periodStart(plan.period) },
  });

export async function countScannedPages(userId: unknown, plan: StudyPlan): Promise<number> {
  const [row] = await StudySource.aggregate<{ total: number }>([
    { $match: { user: userId as never, createdAt: { $gte: periodStart(plan.period) } } },
    { $group: { _id: null, total: { $sum: '$scannedCount' } } },
  ]);
  return row?.total ?? 0;
}

export async function getUserQuotaStats(user: QuotaUser) {
  const { plan, isSubscribed } = await getStudyPlan(user);
  const used = await countGenerations(user._id, plan);
  return {
    // `usedToday` and `dailyLimit` are the names older app versions read.
    usedToday: used,
    remaining: Math.max(0, plan.generations - used),
    dailyLimit: plan.generations,
    period: plan.period,
    isSubscribed,
    maxPages: plan.maxPages,
    maxScannedPages: plan.maxScannedPages,
  };
}

export const quotaMessage = (plan: StudyPlan) =>
  plan.period === 'month'
    ? `You have used your ${plan.generations} free generations this month. Subscribe to get ${SUBSCRIBER_PLAN.generations} every day.`
    : `You have used all ${plan.generations} generations for today. Your allowance resets tomorrow.`;

/**
 * Takes one generation from the user's allowance, or returns null if none is
 * left. The job is created before counting so that two requests sent at the
 * same moment cannot both take the last one.
 */
export async function reserveGeneration(
  user: QuotaUser,
  kind: GenerationKind,
  details: Partial<Pick<IGenerationJob, 'title' | 'sources' | 'options' | 'status'>> = {}
): Promise<{ job: IGenerationJob | null; plan: StudyPlan }> {
  const { plan } = await getStudyPlan(user);
  const job = await GenerationJob.create({ ...details, user: user._id as never, kind });
  const used = await countGenerations(user._id, plan);
  if (used > plan.generations) {
    await job.deleteOne();
    return { job: null, plan };
  }
  return { job, plan };
}

/** Requires a paid subscription. Used by the older step-by-step endpoints. */
export const requireSubscribedUser = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if ((await getStudyPlan(req.user!)).isSubscribed) {
      next();
      return;
    }
    res.status(403).json({ success: false, message: 'This feature is for SabiLearn subscribers. Please subscribe to unlock it.' });
  } catch (error) {
    next(error);
  }
};

/** Rejects early when nothing is left, without using an allowance. */
export const checkGenerationQuota = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { plan } = await getStudyPlan(req.user!);
    const used = await countGenerations(req.user!._id, plan);
    if (used < plan.generations) {
      next();
      return;
    }
    res.status(429).json({
      success: false,
      message: quotaMessage(plan),
      data: { usedToday: used, dailyLimit: plan.generations, remaining: 0 },
    });
  } catch (error) {
    next(error);
  }
};
