import { AiMessage, AiServiceError, parseModelJson, streamText } from "./openrouter.service";
import { cleanQuestion, QuizQuestion, shuffleOptions, toQuestionList } from "../utils/quizQuestions.util";

export interface FlashcardGenerated {
  front: string;
  back: string;
}

const UNUSABLE_ANSWER = "The AI gave an answer we could not use. Please try again.";

export class StudyAiService {
  /**
   * Summarize notes or text snippet.
   */
  public static async summarize(
    text: string,
    onChunk?: (chunk: string) => void,
  ): Promise<string> {
    const messages: AiMessage[] = [
      {
        role: "system",
        content:
          "You are SUMMARIZER, an expert AI tutor on SabiLearn. Provide a clear, concise, and structured bullet-point summary of the user input text.",
      },
      {
        role: "user",
        content: text,
      },
    ];

    return streamText(messages, onChunk || (() => {}));
  }

  /**
   * Generate multiple-choice quiz questions for a general topic or prompt.
   */
  public static async generateQuiz(
    topic: string,
    count: number = 3,
    onChunk?: (chunk: string) => void,
  ): Promise<QuizQuestion[]> {
    const messages: AiMessage[] = [
      {
        role: "system",
        content: `You are QUIZ_GENERATOR AI tutor on SabiLearn. Generate ${count} multiple-choice questions for the requested topic.
Adapt to the subject. Programming topics may include short code in the question. Mathematics, physics, chemistry, statistics, engineering, and economics MUST write formulas with inline $...$ or display $$...$$ LaTeX (escape backslashes so the JSON stays valid). Humanities, law, business, and medicine stay in clear prose — do not invent code or formulas.
Output strictly valid JSON in the following schema format without any markdown formatting wrappers if possible, or inside a clean \`\`\`json code block:
[
  {
    "question": "Question text here?",
    "options": [
      { "text": "Option A", "isCorrect": true },
      { "text": "Option B", "isCorrect": false },
      { "text": "Option C", "isCorrect": false },
      { "text": "Option D", "isCorrect": false }
    ],
    "explanation": "Brief explanation of correct answer."
  }
]`,
      },
      {
        role: "user",
        content: `Generate ${count} quiz questions about: ${topic}`,
      },
    ];

    const rawResult = await streamText(
      messages,
      onChunk || (() => {}),
    );
    return this.parseQuizResponse(rawResult);
  }

  /**
   * Generate quiz questions specifically for a course or topic context.
   */
  public static async generateQuizForContext(
    contextType: "course" | "topic",
    title: string,
    descriptionOrContent: string,
    count: number = 3,
    difficulty: string = "medium",
    onChunk?: (chunk: string) => void,
  ): Promise<QuizQuestion[]> {
    const messages: AiMessage[] = [
      {
        role: "system",
        content: `You are QUIZ_GENERATOR AI tutor on SabiLearn. Generate ${count} ${difficulty}-difficulty multiple choice quiz questions based on the provided ${contextType} context.
Match the material. If the context is mathematics, science, engineering, statistics, or economics, include the relevant formula in $...$ or $$...$$ LaTeX (escape backslashes). If it is programming, you may quote a short snippet. If it is a prose subject, test application and reasoning in plain language. Do not force coding questions onto academic notes.
Output strictly valid JSON in this schema format:
[
  {
    "question": "Question text?",
    "options": [
      { "text": "Option 1", "isCorrect": true },
      { "text": "Option 2", "isCorrect": false },
      { "text": "Option 3", "isCorrect": false },
      { "text": "Option 4", "isCorrect": false }
    ],
    "explanation": "Why this answer is correct."
  }
]`,
      },
      {
        role: "user",
        content: `${contextType.toUpperCase()} TITLE: ${title}\nCONTEXT / CONTENT:\n${descriptionOrContent}`,
      },
    ];

    const rawResult = await streamText(
      messages,
      onChunk || (() => {}),
    );
    return this.parseQuizResponse(rawResult);
  }

  /**
   * Generate flashcards for a topic.
   */
  public static async generateFlashcards(
    topic: string,
    count: number = 3,
    onChunk?: (chunk: string) => void,
  ): Promise<FlashcardGenerated[]> {
    const messages: AiMessage[] = [
      {
        role: "system",
        content: `You are FLASHCARD_GENERATOR AI tutor on SabiLearn. Generate ${count} flashcards for study.
Output strictly valid JSON in the format:
[
  {
    "front": "Question or term on front of card",
    "back": "Detailed answer or definition on back of card"
  }
]`,
      },
      {
        role: "user",
        content: `Generate ${count} flashcards for topic: ${topic}`,
      },
    ];

    const rawResult = await streamText(
      messages,
      onChunk || (() => {}),
    );
    return this.parseFlashcardResponse(rawResult);
  }

  /**
   * Answer study Q&A questions.
   */
  public static async askQA(
    question: string,
    context?: string,
    onChunk?: (chunk: string) => void,
  ): Promise<string> {
    const messages: AiMessage[] = [
      {
        role: "system",
        content:
          "You are QA_AI, an encouraging, clear, and expert tutor on SabiLearn. Answer the user study question thoroughly with explanations and examples.",
      },
      {
        role: "user",
        content: context
          ? `Context:\n${context}\n\nQuestion: ${question}`
          : question,
      },
    ];

    return streamText(messages, onChunk || (() => {}));
  }

  /**
   * In-Lesson Contextual AI Tutor: Explain simply (ELI5), relatable analogy, or custom question.
   */
  public static async explainLessonStep(
    options: {
      mode: "eli5" | "analogy" | "custom";
      topicTitle?: string;
      stepTitle?: string;
      stepContent: string;
      question?: string;
    },
    onChunk?: (chunk: string) => void,
  ): Promise<string> {
    const { mode, topicTitle, stepTitle, stepContent, question } = options;

    let systemPrompt = "";
    let userPrompt = "";

    if (mode === "eli5") {
      systemPrompt = `You are TUTOR_ELI5 on SabiLearn, an empathetic and gifted educator.
Your task is to provide an "Explain Simply (ELI5)" breakdown of the given lesson content.
Guidelines:
- Explain the core concept in plain, simple English without confusing technical jargon.
- Use a friendly, encouraging tone.
- Format with clean, structured Markdown (use headings like ### Key Idea, bullet points for steps, bold for important terms).
- Keep it concise (2-4 short paragraphs or bulleted takeaways) so it is fast and delightful to read during a lesson.
- DO NOT use sparkles emojis or filler phrases like "Sure! I can explain that!". Jump straight into the clear explanation.`;

      userPrompt = `LESSON TOPIC: ${topicTitle || "General Lesson"}
STEP TITLE: ${stepTitle || "Current Step"}
CONTENT TO EXPLAIN:
${stepContent}`;
    } else if (mode === "analogy") {
      systemPrompt = `You are TUTOR_ANALOGY on SabiLearn, an expert at making abstract or difficult concepts crystal clear using real-world analogies.
Your task is to explain the given lesson concept through an imaginative, relatable, and memorable everyday analogy (e.g., cooking, traffic lights, backpacks, smartphones, sports, or bank accounts).
Guidelines:
- Start directly with the analogy.
- Clearly connect the elements of the analogy back to the real concept (e.g., "The chef is like the function, the order ticket is like the arguments...").
- Format using clean Markdown with clear headings and bulleted mappings.
- Conclude with a 1-sentence "Mental Hook" takeaway.
- DO NOT use sparkles emojis or conversational fluff.`;

      userPrompt = `LESSON TOPIC: ${topicTitle || "General Lesson"}
STEP TITLE: ${stepTitle || "Current Step"}
CONTENT TO ANALOGIZE:
${stepContent}`;
    } else {
      systemPrompt = `You are TUTOR_CUSTOM on SabiLearn, an encouraging, sharp, and concise in-lesson AI tutor.
Your task is to answer the student's question specifically in the context of the current lesson step.
Guidelines:
- Answer directly and accurately.
- Relate your explanation directly to the step content provided.
- Use clean, structured Markdown with code blocks if applicable.
- DO NOT use sparkles emojis. Keep the answer direct and actionable.`;

      userPrompt = `LESSON TOPIC: ${topicTitle || "General Lesson"}
STEP TITLE: ${stepTitle || "Current Step"}
LESSON CONTEXT:
${stepContent}

STUDENT QUESTION:
${question || "Can you clarify how this works?"}`;
    }

    const messages: AiMessage[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ];

    return streamText(messages, onChunk || (() => {}));
  }

  private static parseQuizResponse(raw: string): QuizQuestion[] {
    const questions = toQuestionList(this.parse(raw))
      .map(cleanQuestion)
      .filter((q): q is QuizQuestion => q !== null)
      .map((q) => shuffleOptions(q));
    if (questions.length === 0) throw new AiServiceError(UNUSABLE_ANSWER);
    return questions;
  }

  private static parseFlashcardResponse(raw: string): FlashcardGenerated[] {
    const parsed = this.parse(raw) as FlashcardGenerated[] | { flashcards?: FlashcardGenerated[] };
    const list = Array.isArray(parsed) ? parsed : parsed?.flashcards;
    const cards = (Array.isArray(list) ? list : []).filter((card) => card?.front && card?.back);
    if (cards.length === 0) throw new AiServiceError(UNUSABLE_ANSWER);
    return cards;
  }

  private static parse(raw: string): unknown {
    try {
      return parseModelJson(raw);
    } catch {
      throw new AiServiceError(UNUSABLE_ANSWER);
    }
  }
}
