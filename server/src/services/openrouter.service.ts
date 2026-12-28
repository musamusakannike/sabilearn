import dotenv from 'dotenv';
dotenv.config();

/**
 * Single entry point for every AI call. All models go through OpenRouter, so
 * switching one is an env change rather than a code change.
 */

const BASE_URL = 'https://openrouter.ai/api/v1';

export const AI_MODELS = {
  /** Writes lessons, quizzes, summaries. */
  get text(): string {
    return process.env.OPENROUTER_MODEL || 'deepseek/deepseek-v4.1-flash-1214';
  },
  /** Used by OpenRouter automatically when the main text model is unavailable. */
  get textFallback(): string {
    return process.env.OPENROUTER_FALLBACK_MODEL || 'google/gemini-3.1-flash-lite';
  },
  /** First read of every scanned page. */
  get ocr(): string {
    return process.env.OPENROUTER_OCR_MODEL || 'deepseek/deepseek-v4.1-flash-1214';
  },
  /** Second read of handwritten or unclear pages. */
  get ocrStrong(): string {
    return process.env.OPENROUTER_OCR_STRONG_MODEL || 'google/gemini-3.1-flash-lite';
  },
};

export type AiContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export interface AiMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | AiContentPart[];
}

export interface AiRequestOptions {
  model?: string;
  fallbackModel?: string | null;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  json?: boolean;
}

/** Carries a message that is safe to show to a student. */
export class AiServiceError extends Error {
  constructor(
    message: string,
    public statusCode = 503,
    public retryable = false
  ) {
    super(message);
    this.name = 'AiServiceError';
  }
}

const BUSY_MESSAGE = 'Our AI is busy right now. Please try again in a minute.';
const SETUP_MESSAGE = 'AI generation is temporarily unavailable. Please try again later.';
const MAX_ATTEMPTS = 3;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function toServiceError(status: number, detail: string): AiServiceError {
  console.error(`[openrouter] ${status}: ${detail.slice(0, 500)}`);
  if (status === 401 || status === 402 || status === 403) {
    // Bad key or no credit: retrying cannot help, and it is the operator's problem.
    return new AiServiceError(SETUP_MESSAGE, 503, false);
  }
  const retryable = status === 408 || status === 409 || status === 429 || status >= 500;
  return new AiServiceError(BUSY_MESSAGE, 503, retryable);
}

function buildBody(messages: AiMessage[], options: AiRequestOptions, stream: boolean) {
  const model = options.model || AI_MODELS.text;
  const fallback = options.fallbackModel === undefined ? AI_MODELS.textFallback : options.fallbackModel;
  return {
    models: fallback && fallback !== model ? [model, fallback] : [model],
    messages,
    stream,
    temperature: options.temperature ?? 0.4,
    max_tokens: options.maxTokens ?? 16000,
    reasoning: { enabled: false },
    // Student notes must never be routed to a provider that stores or trains on them.
    provider: { data_collection: 'deny' },
    ...(options.json ? { response_format: { type: 'json_object' } } : {}),
  };
}

function headers(): Record<string, string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    console.error('[openrouter] OPENROUTER_API_KEY is not set.');
    throw new AiServiceError(SETUP_MESSAGE);
  }
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` };
}

async function withRetry<T>(run: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run();
    } catch (error) {
      const known = error instanceof AiServiceError;
      if (!known) console.error('[openrouter] request failed:', (error as Error)?.message);
      const retryable = known ? error.retryable : true;
      if (!retryable || attempt >= MAX_ATTEMPTS) {
        throw known ? error : new AiServiceError(BUSY_MESSAGE);
      }
      await sleep(800 * 2 ** (attempt - 1) + Math.random() * 400);
    }
  }
}

export interface AiCompletion {
  text: string;
  /** True when the model hit its output limit and the text is cut off. */
  truncated: boolean;
}

export async function complete(messages: AiMessage[], options: AiRequestOptions = {}): Promise<AiCompletion> {
  const requestHeaders = headers();
  return withRetry(async () => {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify(buildBody(messages, options, false)),
      signal: AbortSignal.timeout(options.timeoutMs ?? 180_000),
    });
    if (!response.ok) throw toServiceError(response.status, await response.text());

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string }; finish_reason?: string }>;
      error?: { code?: number; message?: string };
    };
    // OpenRouter reports some upstream failures inside a 200 response.
    if (payload.error) throw toServiceError(payload.error.code ?? 502, payload.error.message ?? 'upstream error');

    const choice = payload.choices?.[0];
    const text = choice?.message?.content?.trim() ?? '';
    if (!text) throw new AiServiceError(BUSY_MESSAGE, 503, true);
    return { text, truncated: choice?.finish_reason === 'length' };
  });
}

/** Streams text chunks. Retries only before the first chunk has been sent. */
export async function streamText(
  messages: AiMessage[],
  onChunk: (chunk: string) => void,
  options: AiRequestOptions = {}
): Promise<string> {
  const requestHeaders = headers();
  const response = await withRetry(async () => {
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify(buildBody(messages, options, true)),
      signal: AbortSignal.timeout(options.timeoutMs ?? 180_000),
    });
    if (!res.ok) throw toServiceError(res.status, await res.text());
    return res;
  });
  if (!response.body) throw new AiServiceError(BUSY_MESSAGE);

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let fullText = '';
  let buffer = '';

  const consume = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data: ') || trimmed === 'data: [DONE]') return;
    let parsed: { choices?: Array<{ delta?: { content?: string } }>; error?: { code?: number; message?: string } };
    try {
      parsed = JSON.parse(trimmed.slice(6));
    } catch {
      return;
    }
    if (parsed.error) throw toServiceError(parsed.error.code ?? 502, parsed.error.message ?? 'stream error');
    const chunk = parsed.choices?.[0]?.delta?.content;
    if (chunk) {
      fullText += chunk;
      onChunk(chunk);
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    lines.forEach(consume);
  }
  consume(buffer);

  if (!fullText.trim()) throw new AiServiceError(BUSY_MESSAGE);
  return fullText;
}

/**
 * Parses model JSON. Models often write LaTeX with single backslashes inside
 * JSON strings, which is either invalid (`\alpha`) or silently wrong (`\frac`
 * becomes a form feed), so those are escaped before parsing.
 */
export function parseModelJson<T>(raw: string): T {
  const unfenced = raw.replace(/^\s*```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim();
  const start = unfenced.search(/[[{]/);
  const end = Math.max(unfenced.lastIndexOf('}'), unfenced.lastIndexOf(']'));
  const body = start >= 0 && end > start ? unfenced.slice(start, end + 1) : unfenced;

  const repaired = body.replace(/\\(\\|["/]|u[0-9a-fA-F]{4}|[a-zA-Z]+|[\s\S])/g, (match, token: string) => {
    if (token === '\\' || token === '"' || token === '/' || /^u[0-9a-fA-F]{4}$/.test(token)) return match;
    if (/^[a-zA-Z]+$/.test(token)) {
      return LATEX_COMMANDS.test(token) || !/^[bfnrt]/.test(token) ? `\\${match}` : match;
    }
    return `\\${match}`;
  });
  return JSON.parse(repaired) as T;
}

/** LaTeX commands whose first letter is also a JSON escape (\b \f \n \r \t). */
const LATEX_COMMANDS =
  /^(bar|begin|beta|between|big|bigg|binom|bmod|boldsymbol|bot|boxed|breve|bullet|forall|frac|frown|nabla|natural|ne|nearrow|neg|neq|newline|ni|nmid|not|notin|nu|rangle|rbrace|rceil|rfloor|rho|right|rightarrow|rightleftharpoons|rm|tan|tanh|tau|tbinom|text|textbf|textit|textrm|tfrac|therefore|theta|tilde|times|to|top|triangle|triangleq)$/;

export async function completeJson<T>(
  systemPrompt: string,
  userPrompt: string,
  options: AiRequestOptions = {}
): Promise<T> {
  const messages: AiMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ];
  // One extra try: malformed JSON is usually a one-off.
  for (let attempt = 1; attempt <= 2; attempt++) {
    const { text, truncated } = await complete(messages, { ...options, json: true });
    try {
      return parseModelJson<T>(text);
    } catch (error) {
      console.warn(`[openrouter] unreadable JSON (attempt ${attempt}, truncated: ${truncated}):`, (error as Error).message);
    }
  }
  throw new AiServiceError('The AI gave an answer we could not use. Please try again.');
}
