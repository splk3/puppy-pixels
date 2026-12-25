import type { PaletteColor } from '../types';

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clampByte(n).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Positive factor lightens toward white; negative factor darkens toward deep indigo/black.
 */
export function shadeHex(
  r: number,
  g: number,
  b: number,
  factor: number,
): string {
  if (factor >= 0) {
    return rgbToHex(
      r + (255 - r) * factor,
      g + (255 - g) * factor,
      b + (255 - b) * factor,
    );
  }
  const scale = 1 + factor;
  return rgbToHex(r * scale, g * scale, b * scale);
}

function linearizeChannel(channel: number): number {
  const s = clampByte(channel) / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(r: number, g: number, b: number): number {
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

export function getContrastTextColor(r: number, g: number, b: number): string {
  const lum = relativeLuminance(r, g, b);
  return (lum + 0.05) / 0.05 >= 1.05 / (lum + 0.05) ? '#000000' : '#ffffff';
}

export function colorDistanceSq(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number,
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return dr * dr + dg * dg + db * db;
}

export function buildPaletteColor(
  id: number,
  r: number,
  g: number,
  b: number,
  totalPixels: number,
): PaletteColor {
  const cr = clampByte(r);
  const cg = clampByte(g);
  const cb = clampByte(b);
  return {
    id,
    r: cr,
    g: cg,
    b: cb,
    hex: rgbToHex(cr, cg, cb),
    darkHex: shadeHex(cr, cg, cb, -0.28),
    lightHex: shadeHex(cr, cg, cb, 0.34),
    textHex: getContrastTextColor(cr, cg, cb),
    totalPixels,
  };
}
