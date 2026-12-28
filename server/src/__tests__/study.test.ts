import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { parseModelJson } from '../services/openrouter.service';
import { selectPages, shareOut, splitPages } from '../services/quizGenerator.service';
import { buildImagePdf, detectFormat, openPdf, parseTranscription, splitIntoPages, UnreadableFileError } from '../services/pageReader.service';
import { checkPageLimits } from '../services/studySource.service';
import { FREE_PLAN, periodStart, SUBSCRIBER_PLAN } from '../middlewares/courseQuota.middleware';
import { compressDisplayImage, compressPageImage } from '../utils/imageCompress.util';
import { cleanQuestion, isQuoteInSource, shuffleOptions } from '../utils/quizQuestions.util';
import { lessonInstructions, MAX_QUESTIONS, parseStudyOptions, quizInstructions } from '../utils/studyOptions.util';

test('model JSON keeps LaTeX that was not escaped', () => {
  const raw = '```json\n{"a":"$\\frac{1}{2} \\times \\alpha$","b":"line\\nThe \\"end\\"","c":"$\\\\theta$","d":"$\\nabla \\cdot E$"}\n```';
  assert.deepEqual(parseModelJson(raw), {
    a: '$\\frac{1}{2} \\times \\alpha$',
    b: 'line\nThe "end"',
    c: '$\\theta$',
    d: '$\\nabla \\cdot E$',
  });
});

test('questions without exactly one right answer are dropped', () => {
  const make = (flags: boolean[]) => ({ question: 'Q?', options: flags.map((isCorrect, i) => ({ text: `o${i}`, isCorrect })) });
  assert.ok(cleanQuestion(make([false, true, false, false])));
  assert.equal(cleanQuestion(make([false, false, false, false])), null);
  assert.equal(cleanQuestion(make([true, true, false, false])), null);
  assert.equal(cleanQuestion({ question: 'Q?', options: [{ text: 'Same', isCorrect: true }, { text: 'same' }] }), null);
  assert.equal(cleanQuestion(null), null);
});

test('shuffling keeps the right answer right and leaves true/false alone', () => {
  const q = cleanQuestion({ question: 'Q', options: ['a', 'b', 'c', 'd'].map((text) => ({ text, isCorrect: text === 'a' })) })!;
  const mixed = shuffleOptions(q, () => 0);
  assert.notEqual(mixed.options[0].text, 'a');
  assert.equal(mixed.options.find((o) => o.isCorrect)!.text, 'a');
  const tf = { ...q, options: q.options.slice(0, 2) };
  assert.deepEqual(shuffleOptions(tf, () => 0), tf);
});

test('strict mode accepts near-verbatim quotes and rejects invented ones', () => {
  const source = 'Osmosis is the movement of water molecules across a semi-permeable membrane.';
  assert.ok(isQuoteInSource('Osmosis is the movement of water molecules, across a semi permeable membrane', source));
  assert.ok(!isQuoteInSource('Diffusion moves gas particles from high to low concentration quickly', source));
  assert.ok(!isQuoteInSource('', source));
  assert.ok(!isQuoteInSource(undefined, source));
});

test('options fall back to safe values', () => {
  const o = parseStudyOptions({ strictness: 'x', questionCount: 9999, extras: ['mnemonics', 'nope'], questionStyles: [], timeLimitMinutes: -4 });
  assert.equal(o.strictness, 'balanced');
  assert.equal(o.questionCount, MAX_QUESTIONS);
  assert.deepEqual(o.extras, ['mnemonics']);
  assert.ok(o.questionStyles.length);
  assert.equal(o.timeLimitMinutes, 0);
  assert.equal(parseStudyOptions(null).questionCount, 10);
  assert.ok(lessonInstructions(parseStudyOptions({ strictness: 'strict' }), true).includes('ONLY'));
  assert.ok(!quizInstructions(parseStudyOptions({ strictness: 'strict' }), false).includes('SOURCE RULE'));
});

test('questions are shared across the whole document', () => {
  const pages = Array.from({ length: 30 }, (_, i) => ({ number: i + 1, text: 'x'.repeat(100) }));
  const groups = splitPages(pages, 4);
  assert.equal(groups.flat().length, 30);
  assert.deepEqual(groups.flat().map((p) => p.number), pages.map((p) => p.number));
  assert.deepEqual(shareOut(10, 4), [3, 3, 2, 2]);
  pages[4].text = 'about thermodynamics';
  assert.deepEqual(selectPages(pages, 'Thermodynamics').map((p) => p.number), [5]);
  assert.equal(selectPages(pages, 'nothing matches').length, 30);
});

test('page limits and allowance periods', () => {
  assert.throws(() => checkPageLimits(FREE_PLAN, 21, 0), /limit is 20/);
  assert.throws(() => checkPageLimits(SUBSCRIBER_PLAN, 200, 151), /limit is 150/);
  checkPageLimits(SUBSCRIBER_PLAN, 300, 150);
  const now = new Date('2026-12-28T23:30:00Z');
  assert.equal(periodStart('day', now).toISOString(), '2026-12-28T00:00:00.000Z');
  assert.equal(periodStart('month', now).toISOString(), '2026-12-01T00:00:00.000Z');
});

test('file types', () => {
  assert.equal(detectFormat('a.PDF'), 'pdf');
  assert.equal(detectFormat('a.jpeg'), 'image');
  assert.equal(detectFormat('slides.pptx'), 'pptx');
  assert.throws(() => detectFormat('a.heic', 'image/heic'), UnreadableFileError);
  assert.throws(() => detectFormat('a.doc', 'application/msword'), /docx/);
  assert.throws(() => detectFormat('a.exe'), /not supported/);
  assert.equal(splitIntoPages(Array(10).fill('word '.repeat(100)).join('\n\n')).length, 3);
});

test('images shrink and stay readable', async () => {
  const photo = await sharp({ create: { width: 4000, height: 3000, channels: 3, noise: { type: 'gaussian', mean: 200, sigma: 20 }, background: '#fff' } }).jpeg({ quality: 95 }).toBuffer();
  const page = await compressPageImage(photo);
  assert.ok(page.length < photo.length / 4, `${photo.length} -> ${page.length}`);
  assert.equal((await sharp(page).metadata()).width, 1600);
  const avatar = await compressDisplayImage(photo, 'image/jpeg', 512);
  assert.equal(avatar.mimetype, 'image/webp');
  const svg = Buffer.from('<svg/>');
  assert.equal((await compressDisplayImage(svg, 'image/svg+xml', 512)).buffer, svg);
});

test('PDF pages are sorted into typed, scanned and mixed, and can be rendered', async () => {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const picture = await pdf.embedJpg(
    await sharp({ create: { width: 800, height: 800, channels: 3, background: '#dde' } }).jpeg().toBuffer()
  );
  const typed = (page = pdf.addPage([595, 842])) => {
    for (let i = 0; i < 8; i++) page.drawText('The cell is the basic unit of life in all organisms', { x: 40, y: 800 - i * 20, size: 12, font });
    return page;
  };
  typed();
  pdf.addPage([595, 842]).drawImage(picture, { x: 0, y: 0, width: 595, height: 842 });
  typed().drawImage(picture, { x: 40, y: 40, width: 500, height: 500 });
  typed().drawImage(picture, { x: 40, y: 40, width: 50, height: 50 });
  const bytes = Buffer.from(await pdf.save());

  const opened = await openPdf(bytes, 'notes.pdf');
  assert.equal(opened.totalPages, 4);
  assert.deepEqual(opened.scanned, [2]);
  assert.deepEqual(opened.mixed, [3]);
  const images = await Promise.all([2, 3].map((n) => opened.render(n)));
  assert.equal((await sharp(images[0]).metadata()).format, 'jpeg');
  assert.equal((await PDFDocument.load(await buildImagePdf(images))).getPageCount(), 2);
  await opened.close();

  const range = await openPdf(bytes, 'notes.pdf', { start: 2, end: 3 });
  assert.deepEqual(range.pageNumbers, [2, 3]);
  await range.close();
  await assert.rejects(openPdf(bytes, 'notes.pdf', { start: 9 }), /has 4 pages/);
  await assert.rejects(openPdf(Buffer.from('not a pdf'), 'x.pdf'), UnreadableFileError);
});

test('the page label is removed without touching the text', () => {
  assert.deepEqual(parseTranscription('KIND: handwritten\n$P_n$ is'), { kind: 'handwritten', text: '$P_n$ is' });
  assert.deepEqual(parseTranscription('**KIND: typed**\n\n- one'), { kind: 'scanned', text: '- one' });
  assert.deepEqual(parseTranscription('KIND: blank'), { kind: 'blank', text: '' });
  assert.deepEqual(parseTranscription('$x$ no label'), { kind: 'scanned', text: '$x$ no label' });
});
