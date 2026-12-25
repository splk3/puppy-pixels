import { describe, expect, it } from 'vitest';
import {
  buildPaletteColor,
  getContrastTextColor,
} from '../pipeline/colorUtils';

function luminance(r: number, g: number, b: number): number {
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

describe('palette text contrast', () => {
  it('uses black text for the orange capacity badge', () => {
    expect(getContrastTextColor(249, 115, 22)).toBe('#000000');
    expect((luminance(249, 115, 22) + 0.05) / 0.05).toBeGreaterThanOrEqual(4.5);
  });

  it('chooses the higher-contrast black or white for sampled colors', () => {
    const samples = [0, 32, 64, 96, 117, 118, 128, 160, 192, 224, 255];
    for (const r of samples) {
      for (const g of samples) {
        for (const b of samples) {
          const light = luminance(r, g, b);
          const blackRatio = (light + 0.05) / 0.05;
          const whiteRatio = 1.05 / (light + 0.05);
          const text = getContrastTextColor(r, g, b);
          expect(text).toBe(blackRatio >= whiteRatio ? '#000000' : '#ffffff');
          expect(
            text === '#000000' ? blackRatio : whiteRatio,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it('uses the clamped badge background color when building a palette entry', () => {
    const color = buildPaletteColor(0, 300, 127.6, -10, 1);
    expect(color.hex).toBe('#ff8000');
    expect(color.textHex).toBe(getContrastTextColor(255, 128, 0));
  });
});
