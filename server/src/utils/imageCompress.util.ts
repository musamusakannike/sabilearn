import sharp from 'sharp';

// The server runs on a small instance: keep libvips from caching decoded images.
sharp.cache(false);
sharp.concurrency(1);

export interface CompressedImage {
  buffer: Buffer;
  mimetype: string;
  extension: string;
}

/** Refuses decompression bombs while allowing any real phone photo. */
const MAX_INPUT_PIXELS = 100_000_000;

/**
 * A page of notes: sharp enough to read handwriting, small enough to store.
 * JPEG because it can also be embedded in a PDF.
 */
export async function compressPageImage(input: Buffer | string): Promise<Buffer> {
  return sharp(input, { limitInputPixels: MAX_INPUT_PIXELS })
    .rotate()
    .flatten({ background: '#ffffff' })
    .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 72, mozjpeg: true })
    .toBuffer();
}

/**
 * Compresses a display image (avatar, banner, lesson picture) to WebP. Returns
 * the original for animated, vector or unreadable files, or if WebP is larger.
 */
export async function compressDisplayImage(
  input: Buffer,
  mimetype: string,
  maxWidth: number,
  maxHeight = maxWidth
): Promise<CompressedImage> {
  const original = { buffer: input, mimetype, extension: mimetype.split('/')[1]?.split('+')[0] || 'bin' };
  if (mimetype === 'image/gif' || mimetype === 'image/svg+xml') return original;
  try {
    const buffer = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize(maxWidth, maxHeight, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
    return buffer.length < input.length ? { buffer, mimetype: 'image/webp', extension: 'webp' } : original;
  } catch {
    return original;
  }
}
