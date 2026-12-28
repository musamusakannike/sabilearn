import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Chapter from '../models/chapter.model';
import Topic from '../models/topic.model';
import UserProgress from '../models/userProgress.model';
import XpLog from '../models/xpLog.model';
import Course from '../models/course.model';
import { ensureChapterTest } from '../services/courseBuilder.service';

interface AuthRequest extends Request {
  user?: {
    _id: string;
  };
}

export const getChaptersByCourse = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { courseId } = req.params;
    const userId = req.user?._id;

    const chapters = await Chapter.find({ course: courseId }).sort({ order: 1 });
    const topics = await Topic.find({ course: courseId }).select('-contents').sort({ order: 1 });

    let userProgress = null;
    if (userId) {
      userProgress = await UserProgress.findOne({ user: userId, course: courseId });
    }

    const topicCompletionLogs = userId
      ? await XpLog.find({ user: userId, course: courseId, sourceType: 'topic' }).select('sourceId').lean()
      : [];
    const earnedTopicIds = new Set(topicCompletionLogs.map((log) => log.sourceId));
    const completedTopicIds = new Set(
      (userProgress?.completedTopics || [])
        .map((id) => id.toString())
        .filter((id) => earnedTopicIds.has(id)),
    );
    const passedExerciseIds = new Set(userProgress?.passedExercises || []);

    // Calculate lock/unlock status sequentially across chapters and topics
    let previousTopicCompleted = true; // First topic of first chapter starts unlocked!
    let previousChapterCompleted = true; // First chapter starts unlocked!

    const chaptersWithStatus = chapters.map((chapter, chapterIdx) => {
      const chapterTopics = topics.filter((t) => t.chapter?.toString() === chapter._id.toString() || (chapterIdx === 0 && !t.chapter));

      const isChapterUnlocked = chapterIdx === 0 ? true : previousChapterCompleted;
      let chapterCompletedCount = 0;

      const topicsWithStatus = chapterTopics.map((topic, topicIdx) => {
        const topicIdStr = topic._id.toString();
        // completedTopics is the canonical topic completion record. Passing an
        // exercise alone must not make an unopened lesson look complete.
        const isCompleted = completedTopicIds.has(topicIdStr);

        let isUnlocked = false;
        if (!isChapterUnlocked) {
          isUnlocked = false;
        } else if (topicIdx === 0) {
          isUnlocked = true;
        } else {
          isUnlocked = previousTopicCompleted;
        }

        if (isCompleted) {
          chapterCompletedCount++;
        }

        previousTopicCompleted = isCompleted;

        return {
          ...topic.toObject(),
          isUnlocked,
          isCompleted,
          inProgress: userProgress?.lastTopic?.toString() === topicIdStr,
        };
      });

      const hasCapstone = (chapter.exercise?.questions?.length || 0) > 0;
      const capstonePassed = passedExerciseIds.has(`chapter_${chapter._id.toString()}`);
      const totalRequirements = chapterTopics.length + (hasCapstone ? 1 : 0);
      const completedRequirements = chapterCompletedCount + (hasCapstone && capstonePassed ? 1 : 0);
      const chapterPercent = totalRequirements > 0
        ? Math.round((completedRequirements / totalRequirements) * 100)
        : 0;
      const isChapterCompleted = totalRequirements > 0 && completedRequirements === totalRequirements;

      previousChapterCompleted = isChapterCompleted;

      let status: 'completed' | 'inprogress' | 'locked' = 'locked';
      if (!isChapterUnlocked) {
        status = 'locked';
      } else if (isChapterCompleted) {
        status = 'completed';
      } else {
        status = 'inprogress';
      }

      return {
        ...chapter.toObject(),
        status,
        progressPercent: chapterPercent,
        isAssessmentPassed: capstonePassed,
        topics: topicsWithStatus,
      };
    });

    res.status(200).json({
      success: true,
      data: chaptersWithStatus,
    });
  } catch (error) {
    next(error);
  }
};

export const createChapter = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { course, title, description, order, exercise } = req.body;
    const chapter = await Chapter.create({ course, title, description, order, exercise });
    res.status(201).json({ success: true, data: chapter });
  } catch (error) {
    next(error);
  }
};

export const updateChapter = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, description, order, exercise } = req.body;
    const chapter = await Chapter.findByIdAndUpdate(
      req.params.id,
      { title, description, order, exercise },
      { new: true, runValidators: true }
    );
    if (!chapter) {
      res.status(404).json({ success: false, message: 'Chapter not found.' });
      return;
    }
    res.status(200).json({ success: true, data: chapter });
  } catch (error) {
    next(error);
  }
};

export const reorderChapters = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const chapterIds = req.body.chapterIds || req.body.order;
    if (!Array.isArray(chapterIds) || chapterIds.length === 0) {
      res.status(400).json({ success: false, message: 'chapterIds or order array is required.' });
      return;
    }
    await Promise.all(
      chapterIds.map((id: string, index: number) =>
        Chapter.findByIdAndUpdate(id, { order: index })
      )
    );
    res.status(200).json({ success: true, message: 'Chapters reordered successfully.' });
  } catch (error) {
    next(error);
  }
};

export const deleteChapter = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const chapter = await Chapter.findByIdAndDelete(req.params.id);
    if (!chapter) {
      res.status(404).json({ success: false, message: 'Chapter not found.' });
      return;
    }
    await Topic.deleteMany({ chapter: req.params.id });
    res.status(200).json({ success: true, message: 'Chapter deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/chapters/:id/assessment
 * Get chapter capstone assessment, generating it on-demand if it hasn't been created yet.
 */
export const getChapterAssessment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const chapter = await Chapter.findById(req.params.id);
    if (!chapter) {
      res.status(404).json({ success: false, message: 'Chapter not found.' });
      return;
    }

    try {
      await ensureChapterTest(chapter);
    } catch (error) {
      console.error(`Chapter test not written for [${chapter._id}]:`, (error as Error).message);
    }

    res.status(200).json({ success: true, data: chapter.exercise || { title: '', instructions: '', questions: [] } });
  } catch (error) {
    next(error);
  }
};

