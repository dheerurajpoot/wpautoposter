import { describe, it, expect } from 'vitest';
import sharp from 'sharp';
import { compressImageUnder100KB, compressBase64ImageUnder100KB } from './image-compressor';

describe('ImageCompressor Service', () => {
  it('compresses a 1792x1024 raw image strictly under 100 KB', async () => {
    // Synthetic large high-res PNG
    const rawBuffer = await sharp({
      create: {
        width: 1792,
        height: 1024,
        channels: 4,
        background: { r: 50, g: 120, b: 200, alpha: 1 },
      },
    }).png().toBuffer();

    const result = await compressImageUnder100KB(rawBuffer, {
      format: 'webp',
      maxBytes: 95 * 1024,
    });

    expect(result.compressedBytes).toBeLessThanOrEqual(100 * 1024);
    expect(result.mime).toBe('image/webp');
    expect(result.ext).toBe('webp');
    expect(result.buffer).toBeInstanceOf(Buffer);
    expect(result.buffer.length).toBe(result.compressedBytes);
  });

  it('compresses to high quality JPEG under 100 KB when requested', async () => {
    const rawBuffer = await sharp({
      create: {
        width: 1200,
        height: 800,
        channels: 4,
        background: { r: 220, g: 180, b: 90, alpha: 1 },
      },
    }).png().toBuffer();

    const result = await compressImageUnder100KB(rawBuffer, {
      format: 'jpeg',
      maxBytes: 95 * 1024,
    });

    expect(result.compressedBytes).toBeLessThanOrEqual(100 * 1024);
    expect(result.mime).toBe('image/jpeg');
    expect(result.ext).toBe('jpg');
  });

  it('compresses base64 string and returns valid base64 under 100 KB', async () => {
    const rawBuffer = await sharp({
      create: {
        width: 1024,
        height: 1024,
        channels: 4,
        background: { r: 30, g: 40, b: 50, alpha: 1 },
      },
    }).png().toBuffer();

    const base64Input = rawBuffer.toString('base64');
    const result = await compressBase64ImageUnder100KB(base64Input);

    expect(result.compressedBytes).toBeLessThanOrEqual(100 * 1024);
    expect(result.base64).toBeTruthy();
    expect(typeof result.base64).toBe('string');
    expect(result.mime).toBe('image/webp');
  });

  it('handles invalid/corrupt buffer gracefully without crashing', async () => {
    const corruptBuffer = Buffer.from('not-a-valid-image');
    const result = await compressImageUnder100KB(corruptBuffer);

    expect(result.buffer).toBeInstanceOf(Buffer);
    expect(result.buffer.length).toBe(corruptBuffer.length);
  });
});
