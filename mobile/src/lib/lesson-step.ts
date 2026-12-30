import { TopicContent } from './types';

const HEADING_LIMIT = 90;

/** Lesson text usually opens with a short line that names the step. Use it as the heading instead of repeating the lesson title. */
export function splitHeading(step: TopicContent, fallback: string): { heading: string; step: TopicContent } {
  if (step.title?.trim()) return { heading: step.title.trim(), step };

  const inGroup = step.type === 'group';
  const first = inGroup ? step.blocks?.[0] : step;
  if (first?.type !== 'text') return { heading: fallback, step };

  const [line, ...rest] = first.content.trim().split(/\n\s*\n/);
  const heading = line.replace(/^#{1,4}\s+/, '').replace(/\*\*/g, '').trim();
  const reads = heading.length > 0 && heading.length <= HEADING_LIMIT && !heading.includes('\n') && !/[.,;:]$|^[-*|>`\d]/.test(heading);
  const hasMore = rest.length > 0 || (inGroup && (step.blocks?.length ?? 0) > 1);
  if (!reads || !hasMore) return { heading: fallback, step };

  const body = { ...first, content: rest.join('\n\n') };
  if (!inGroup) return { heading, step: body };
  const others = step.blocks!.slice(1);
  return { heading, step: { ...step, blocks: body.content ? [body, ...others] : others } };
}

/** The step as plain text, so the tutor knows what the student is looking at. */
export function stepAsText(step: TopicContent, fallback: string): string {
  if (step.type === 'quiz' && step.quiz) {
    const options = step.quiz.options?.map((option, index) => `${index + 1}. ${option.text}`).join(', ') || '';
    return `Quiz Question: ${step.quiz.question}\nOptions: ${options}\nExplanation: ${step.quiz.explanation || ''}`;
  }
  if (step.type === 'exercise' && step.exercise) {
    return `Exercise: ${step.exercise.instructions || ''}\nStarter Code:\n${step.exercise.starterCode || ''}`;
  }
  if (step.type === 'group' && step.blocks) return step.blocks.map((block) => block.content || '').join('\n\n');
  return step.content || fallback;
}
