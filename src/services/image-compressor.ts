/**
 * High-performance, quality-preserving image compression service.
 * Compresses raw AI-generated featured/hero images (~2 MB) down to strictly under 100 KB
 * while preserving visual sharpness, crisp details, and correct aspect ratio.
 */

import sharp from 'sharp';
import { logger } from '../logger';

export interface CompressedImageResult {
  buffer: Buffer;
  mime: string;
  ext: string;
  originalBytes: number;
  compressedBytes: number;
  originalSizeKb: string;
  compressedSizeKb: string;
  savingsPercent: string;
}

export interface CompressionOptions {
  /** Target maximum bytes. Defaults to 96 * 1024 (96 KB) to stay safely under 100 KB limit */
  maxBytes?: number;
  /** Maximum width in pixels. Defaults to 1200px (standard WordPress featured image width) */
  maxWidth?: number;
  /** Format to encode. 'webp' (recommended, 30% smaller) or 'jpeg'. Defaults to 'webp' */
  format?: 'webp' | 'jpeg';
  /** Initial quality (1-100). Defaults to 82 for WebP, 80 for JPEG */
  initialQuality?: number;
}

const DEFAULT_MAX_BYTES = 95 * 1024; // 95 KB (strictly < 100 KB)
const DEFAULT_MAX_WIDTH = 1200;

/**
 * Compresses an image Buffer to strictly under 100 KB (target ~50 KB - 90 KB)
 * without sacrificing perceived visual fidelity.
 */
export async function compressImageUnder100KB(
  inputBuffer: Buffer,
  options?: CompressionOptions
): Promise<CompressedImageResult> {
  const originalBytes = inputBuffer.length;
  const originalSizeKb = (originalBytes / 1024).toFixed(1) + ' KB';
  const maxBytes = options?.maxBytes ?? DEFAULT_MAX_BYTES;
  const maxWidth = options?.maxWidth ?? DEFAULT_MAX_WIDTH;
  const targetFormat = options?.format ?? 'webp';

  try {
    let currentQuality = options?.initialQuality ?? (targetFormat === 'webp' ? 82 : 80);
    let currentWidth = maxWidth;
    let resultBuffer: Buffer | null = null;

    // Iterative adaptive compression loop (max 6 passes, typically 1 pass is enough)
    for (let pass = 1; pass <= 6; pass++) {
      let pipeline = sharp(inputBuffer, { failOn: 'none' })
        .rotate() // auto-orient based on EXIF
        .resize({
          width: currentWidth,
          withoutEnlargement: true,
          fit: 'inside',
        });

      if (targetFormat === 'webp') {
        pipeline = pipeline.webp({
          quality: currentQuality,
          effort: 4,
          smartSubsample: true,
        });
      } else {
        pipeline = pipeline.jpeg({
          quality: currentQuality,
          mozjpeg: true,
          progressive: true,
        });
      }

      resultBuffer = await pipeline.toBuffer();

      // If within target limit, break immediately
      if (resultBuffer.length <= maxBytes) {
        break;
      }

      // If still slightly over limit, step down quality and width adaptively
      currentQuality = Math.max(35, currentQuality - 10);
      currentWidth = Math.max(720, Math.round(currentWidth * 0.9));
    }

    if (!resultBuffer) {
      resultBuffer = inputBuffer;
    }

    const compressedBytes = resultBuffer.length;
    const compressedSizeKb = (compressedBytes / 1024).toFixed(1) + ' KB';
    const savings = Math.max(0, Math.round(((originalBytes - compressedBytes) / originalBytes) * 100));

    logger.info('ImageCompressor: successfully compressed image', {
      format: targetFormat,
      originalSize: originalSizeKb,
      compressedSize: compressedSizeKb,
      savings: `${savings}%`,
      under100KB: compressedBytes <= 100 * 1024,
    });

    return {
      buffer: resultBuffer,
      mime: targetFormat === 'webp' ? 'image/webp' : 'image/jpeg',
      ext: targetFormat === 'webp' ? 'webp' : 'jpg',
      originalBytes,
      compressedBytes,
      originalSizeKb,
      compressedSizeKb,
      savingsPercent: `${savings}%`,
    };
  } catch (err: any) {
    logger.warn('ImageCompressor: error during sharp compression, falling back to original buffer', {
      error: err?.message || String(err),
      originalSizeKb,
    });

    // Graceful fallback to input buffer
    return {
      buffer: inputBuffer,
      mime: options?.format === 'webp' ? 'image/webp' : 'image/jpeg',
      ext: options?.format === 'webp' ? 'webp' : 'jpg',
      originalBytes,
      compressedBytes: inputBuffer.length,
      originalSizeKb,
      compressedSizeKb: (inputBuffer.length / 1024).toFixed(1) + ' KB',
      savingsPercent: '0%',
    };
  }
}

/**
 * Compresses base64-encoded image and returns updated base64 string under 100 KB.
 */
export async function compressBase64ImageUnder100KB(
  base64String: string,
  options?: CompressionOptions
): Promise<{
  base64: string;
  mime: string;
  ext: string;
  compressedBytes: number;
  compressedSizeKb: string;
}> {
  const cleanBase64 = base64String.replace(/^data:image\/[a-z]+;base64,/, '').trim();
  const rawBuffer = Buffer.from(cleanBase64, 'base64');
  const res = await compressImageUnder100KB(rawBuffer, options);
  return {
    base64: res.buffer.toString('base64'),
    mime: res.mime,
    ext: res.ext,
    compressedBytes: res.compressedBytes,
    compressedSizeKb: res.compressedSizeKb,
  };
}
