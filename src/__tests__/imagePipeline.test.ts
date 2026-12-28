import { describe, expect, it } from 'vitest';
import {
  compositeRgbaOverWhite,
  ensureWhiteBackgroundInPalette,
  hasTransparentPixels,
  hasVisiblePixels,
} from '../pipeline/imagePipeline';
import { quantizeRgbaBufferToGrid } from '../pipeline/quantizePixels';
import {
  GRID_SIZE,
  MAX_PALETTE_COLORS,
  MIN_COLOR_CLUSTER_PIXELS,
} from '../types';

describe('uploaded image white-background compositing', () => {
  it('detects visible and transparent pixels accurately', () => {
    const opaque = new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 255]);
    expect(hasVisiblePixels(opaque)).toBe(true);
    expect(hasTransparentPixels(opaque)).toBe(false);

    const withTransparency = new Uint8ClampedArray([
      0, 0, 0, 0, 12, 34, 56, 255,
    ]);
    expect(hasVisiblePixels(withTransparency)).toBe(true);
    expect(hasTransparentPixels(withTransparency)).toBe(true);

    const empty = new Uint8ClampedArray([10, 20, 30, 0, 40, 50, 60, 127]);
    expect(hasVisiblePixels(empty)).toBe(false);
    expect(hasTransparentPixels(empty)).toBe(true);

    for (const alpha of [128, 254]) {
      const partial = new Uint8ClampedArray([0, 0, 0, alpha]);
      expect(hasVisiblePixels(partial)).toBe(true);
      expect(hasTransparentPixels(partial)).toBe(true);
    }
  });

  it('composites fully and partially transparent pixels onto solid pure white', () => {
    const input = new Uint8ClampedArray([
      0,
      0,
      0,
      0, // fully transparent -> white
      0,
      0,
      0,
      128, // ~50% black -> mid-light gray over white
      20,
      140,
      220,
      255, // opaque -> unchanged
    ]);

    const result = compositeRgbaOverWhite(input);

    // Fully transparent pixel -> pure opaque white
    expect([...result.slice(0, 4)]).toEqual([255, 255, 255, 255]);

    // Semi-transparent black blended over white
    expect(result[4]).toBe(127);
    expect(result[5]).toBe(127);
    expect(result[6]).toBe(127);
    expect(result[7]).toBe(255);

    // Opaque pixel unchanged
    expect([...result.slice(8, 12)]).toEqual([20, 140, 220, 255]);
  });

  it('ensures pure white in palette without clobbering distinct light colors', () => {
    // Appends white when room exists
    const shortPal = ensureWhiteBackgroundInPalette(
      [
        { r: 220, g: 38, b: 38 },
        { r: 37, g: 99, b: 235 },
      ],
      MAX_PALETTE_COLORS,
    );
    expect(shortPal).toHaveLength(3);
    expect(shortPal[2]).toEqual({ r: 255, g: 255, b: 255 });

    // Replaces last slot when palette is full
    const fullPal = Array.from({ length: MAX_PALETTE_COLORS }, (_, i) => ({
      r: i * 25,
      g: 40,
      b: 90,
    }));
    const withWhite = ensureWhiteBackgroundInPalette(
      fullPal,
      MAX_PALETTE_COLORS,
    );
    expect(withWhite).toHaveLength(MAX_PALETTE_COLORS);
    expect(withWhite[MAX_PALETTE_COLORS - 1]).toEqual({
      r: 255,
      g: 255,
      b: 255,
    });

    // Snaps near-white (250, 250, 250) to pure white (255, 255, 255)
    const snapped = ensureWhiteBackgroundInPalette(
      [
        { r: 250, g: 250, b: 250 },
        { r: 30, g: 27, b: 75 },
      ],
      MAX_PALETTE_COLORS,
    );
    expect(snapped[0]).toEqual({ r: 255, g: 255, b: 255 });
    expect(snapped).toHaveLength(2);

    // Preserves a distinct light cream color within MIN_DISTINCT_COLOR_DISTANCE
    const cream = { r: 245, g: 235, b: 210 };
    const preserved = ensureWhiteBackgroundInPalette(
      [cream, { r: 30, g: 27, b: 75 }],
      MAX_PALETTE_COLORS,
    );
    expect(preserved[0]).toEqual(cream);
    expect(preserved).toHaveLength(2);
  });

  it('fills a 48x48 transparent-background upload completely with white after quantization', () => {
    const rgba = new Uint8ClampedArray(GRID_SIZE * GRID_SIZE * 4);
    // Draw a solid orange square in the center; leave surrounding border transparent
    for (let row = 16; row < 32; row++) {
      for (let col = 16; col < 32; col++) {
        const o = (row * GRID_SIZE + col) * 4;
        rgba[o] = 249;
        rgba[o + 1] = 115;
        rgba[o + 2] = 22;
        rgba[o + 3] = 255;
      }
    }

    const composited = compositeRgbaOverWhite(rgba);
    const palette = ensureWhiteBackgroundInPalette(
      [{ r: 249, g: 115, b: 22 }],
      MAX_PALETTE_COLORS,
    );
    const quantized = quantizeRgbaBufferToGrid(
      composited,
      GRID_SIZE,
      GRID_SIZE,
      palette,
      MIN_COLOR_CLUSTER_PIXELS,
    );

    expect(quantized.totalActivePixels).toBe(GRID_SIZE * GRID_SIZE);
    expect(quantized.palette.some((p) => p.hex === '#ffffff')).toBe(true);
    expect(quantized.grid[0][0].active).toBe(true);
    expect(quantized.palette[quantized.grid[0][0].colorId!].hex).toBe(
      '#ffffff',
    );
  });
});
