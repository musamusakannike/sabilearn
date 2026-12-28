import { PageRange, planFile, PlannedFile, UnreadableFileError } from './pageReader.service';

export interface DocumentChunk {
  id: string;
  index: number;
  title: string;
  content: string;
  wordCount: number;
  pageRange?: { start: number; end: number };
}

export interface DocumentSection {
  sectionId: string;
  title: string;
  summary: string;
  keyConcepts: string[];
  chunkIndices: number[];
}

export interface ProcessedDocumentResult {
  extractedText: string;
  detectedTypes: string[];
  totalPages: number;
  fileSummaries: Array<{
    name: string;
    type: string;
    size: number;
    pages?: number;
  }>;
  chunks: DocumentChunk[];
  isLargeDocument: boolean;
}

export interface DocumentUploadLimits {
  maxPages: number;
  maxScannedPages: number;
}

/**
 * Limits for the older endpoints, which read files while the app waits. The
 * study endpoints read in the background and allow far more.
 */
export const DEFAULT_UPLOAD_LIMITS: DocumentUploadLimits = {
  maxPages: 100,
  maxScannedPages: 30,
};

export class DocumentProcessorService {
  /**
   * Pre-Processing Sanitization:
   * 1. Strips repeating headers and footers across pages.
   * 2. Strips page numbers (e.g. "Page 1 of 50", "1 / 50", "- 12 -", "Slide 4").
   * 3. Strips copyright notices and boilerplate disclaimers.
   * 4. Cleans excess whitespace.
   */
  public static sanitizeExtractedText(rawText: string): string {
    if (!rawText) return '';

    // Split into lines
    const lines = rawText.split(/\r?\n/);
    const lineFrequency: Record<string, number> = {};

    // Count frequency of normalized lines to detect repeating headers/footers
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.length > 4 && trimmed.length < 90) {
        lineFrequency[trimmed] = (lineFrequency[trimmed] || 0) + 1;
      }
    }

    const sanitizedLines: string[] = [];
    const boilerplateRegex = /(copyright\s*(©|\(c\))?|\bconfidential\b|all\s+rights\s+reserved|do\s+not\s+distribute|internal\s+use\s+only|terms\s+of\s+service)/i;
    const pageNumRegex = /^(page\s+\d+(\s+of\s+\d+)?|\d+\s*\/\s*\d+|-\s*\d+\s*-|slide\s+\d+(\s+of\s+\d+)?|\b\d{1,4}\b)$/i;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        sanitizedLines.push('');
        continue;
      }

      // Check if this line is a repeating header/footer (> 4 occurrences in multi-page document)
      if (lineFrequency[trimmed] && lineFrequency[trimmed] >= 4 && lines.length > 50) {
        continue;
      }

      // Strip page number artifacts
      if (pageNumRegex.test(trimmed)) {
        continue;
      }

      // Strip copyright and confidentiality notices
      if (trimmed.length < 80 && boilerplateRegex.test(trimmed)) {
        continue;
      }

      sanitizedLines.push(line);
    }

    // Join and collapse excessive blank lines (more than 2 consecutive newlines)
    return sanitizedLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  /** Reads files into text and chunks, including scanned and handwritten pages. */
  public static async processUploads(
    files: Express.Multer.File[],
    userGuidePrompt = '',
    limits: DocumentUploadLimits = DEFAULT_UPLOAD_LIMITS,
    pageRange?: PageRange
  ): Promise<ProcessedDocumentResult> {
    const prompt = userGuidePrompt.trim();
    const plans: PlannedFile[] = [];
    try {
      for (const file of files) plans.push(await planFile(file.buffer, file.originalname, file.mimetype, pageRange));
      const totalPages = plans.reduce((sum, plan) => sum + plan.pageCount, 0);
      const scannedPages = plans.reduce((sum, plan) => sum + plan.scannedCount, 0);
      if (totalPages > limits.maxPages) {
        throw new UnreadableFileError(`That is ${totalPages} pages, and the limit is ${limits.maxPages}. Choose a page range or fewer files.`);
      }
      if (scannedPages > limits.maxScannedPages) {
        throw new UnreadableFileError(
          `That has ${scannedPages} scanned or handwritten pages, and the limit is ${limits.maxScannedPages}. Choose a page range or fewer files.`
        );
      }

      let combined = prompt ? `USER GUIDE / INSTRUCTIONS:\n${prompt}\n\n` : '';
      const detectedTypes = new Set<string>(files.length ? [] : ['prompt_only']);
      const fileSummaries: ProcessedDocumentResult['fileSummaries'] = [];
      for (const [index, plan] of plans.entries()) {
        const { pages } = await plan.read(() => {});
        const text = pages.map((page) => page.text).filter(Boolean).join('\n\n');
        if (!text) throw new UnreadableFileError(`We could not read any text in "${plan.name}". Try a clearer copy.`);
        combined += `\n--- CONTENT FROM DOCUMENT: ${plan.name} ---\n${text}\n`;
        const type = plan.scannedCount ? `scanned_${plan.format}` : `typed_${plan.format}`;
        detectedTypes.add(type);
        fileSummaries.push({ name: plan.name, type, size: files[index].size, pages: plan.pageCount });
      }

      const extractedText = this.sanitizeExtractedText(combined);
      const chunks = files.length || extractedText ? this.createDocumentChunks(extractedText) : [];
      return {
        extractedText,
        detectedTypes: [...detectedTypes],
        totalPages,
        fileSummaries,
        chunks,
        isLargeDocument: totalPages > 20 || chunks.length > 6,
      };
    } finally {
      await Promise.all(plans.map((plan) => plan.close().catch(() => {})));
    }
  }

  /**
   * Split sanitized document text into logical sections/chunks (~1,200 - 1,500 words with overlap).
   * Respects natural document boundaries like slide markers, headings, and chapter dividers.
   */
  public static createDocumentChunks(text: string): DocumentChunk[] {
    if (!text || text.trim().length === 0) return [];

    const lines = text.split('\n');
    const chunks: DocumentChunk[] = [];
    let currentLines: string[] = [];
    let currentWords = 0;
    const TARGET_CHUNK_WORDS = 1300;
    const OVERLAP_WORDS = 100;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineWords = line.split(/\s+/).filter(Boolean).length;

      // Detect strong structural markers (e.g. "--- Page X ---", "# Chapter", "Module ")
      const isHeaderMarker =
        lineWords > 0 &&
        lineWords < 12 &&
        (/^(---|===|\#{1,3}\s|chapter\s+\d+|module\s+\d+|section\s+\d+|lecture\s+\d+)/i.test(line.trim()));

      if (currentWords >= TARGET_CHUNK_WORDS || (isHeaderMarker && currentWords >= 700)) {
        const chunkContent = currentLines.join('\n').trim();
        if (chunkContent.length > 40) {
          const chunkIndex = chunks.length;
          // Determine title from first non-empty line or marker
          const firstLine = currentLines.find((l) => l.trim().length > 3) || `Section ${chunkIndex + 1}`;
          const cleanTitle = firstLine.replace(/^[-=#*\s]+/, '').slice(0, 70).trim() || `Section ${chunkIndex + 1}`;

          chunks.push({
            id: `chunk-${chunkIndex}`,
            index: chunkIndex,
            title: cleanTitle,
            content: chunkContent,
            wordCount: currentWords,
          });
        }

        // Take last few lines for overlap context
        const overlapLines: string[] = [];
        let overlapCount = 0;
        for (let j = currentLines.length - 1; j >= 0; j--) {
          const words = currentLines[j].split(/\s+/).filter(Boolean).length;
          if (overlapCount + words <= OVERLAP_WORDS) {
            overlapLines.unshift(currentLines[j]);
            overlapCount += words;
          } else {
            break;
          }
        }

        currentLines = [...overlapLines];
        currentWords = overlapCount;
      }

      currentLines.push(line);
      currentWords += lineWords;
    }

    if (currentLines.length > 0) {
      const remainingContent = currentLines.join('\n').trim();
      if (remainingContent.length > 40) {
        const chunkIndex = chunks.length;
        const firstLine = currentLines.find((l) => l.trim().length > 3) || `Section ${chunkIndex + 1}`;
        const cleanTitle = firstLine.replace(/^[-=#*\s]+/, '').slice(0, 70).trim() || `Section ${chunkIndex + 1}`;

        chunks.push({
          id: `chunk-${chunkIndex}`,
          index: chunkIndex,
          title: cleanTitle,
          content: remainingContent,
          wordCount: currentWords,
        });
      }
    }

    return chunks;
  }
}
