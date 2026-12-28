import { getPaletteSync } from 'colorthief';
import {
  GRID_SIZE,
  MAX_PALETTE_COLORS,
  MIN_COLOR_CLUSTER_PIXELS,
  MIN_DISTINCT_COLOR_DISTANCE,
  type LevelData,
  type StarterId,
} from '../types';
import { colorDistanceSq } from './colorUtils';
import { quantizeRgbaBufferToGrid, type RawRgb } from './quantizePixels';
import { STARTER_DEFINITIONS, renderStarterArt } from './starterArt';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

const DEDUPE_MIN_DIST_SQ =
  MIN_DISTINCT_COLOR_DISTANCE * MIN_DISTINCT_COLOR_DISTANCE;

const WHITE_SNAP_DIST_SQ = 24 * 24;

export function hasVisiblePixels(
  rgba: Uint8ClampedArray,
  alphaThreshold = 128,
): boolean {
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] >= alphaThreshold) {
      return true;
    }
  }
  return false;
}

export function hasTransparentPixels(
  rgba: Uint8ClampedArray,
  alphaThreshold = 255,
): boolean {
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] < alphaThreshold) {
      return true;
    }
  }
  return false;
}

/**
 * Alpha-composites every pixel in an RGBA buffer over a solid pure-white
 * (#ffffff) background so transparent regions become crisp opaque white.
 */
export function compositeRgbaOverWhite(
  rgba: Uint8ClampedArray,
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(rgba.length);
  for (let i = 0; i < rgba.length; i += 4) {
    const a = rgba[i + 3];
    if (a === 255) {
      out[i] = rgba[i];
      out[i + 1] = rgba[i + 1];
      out[i + 2] = rgba[i + 2];
      out[i + 3] = 255;
    } else if (a === 0) {
      out[i] = 255;
      out[i + 1] = 255;
      out[i + 2] = 255;
      out[i + 3] = 255;
    } else {
      const inv = 255 - a;
      out[i] = Math.round((rgba[i] * a + 255 * inv) / 255);
      out[i + 1] = Math.round((rgba[i + 1] * a + 255 * inv) / 255);
      out[i + 2] = Math.round((rgba[i + 2] * a + 255 * inv) / 255);
      out[i + 3] = 255;
    }
  }
  return out;
}

/**
 * Ensures pure white (#ffffff) is cleanly represented in the palette for
 * transparent-background uploads without colliding with distinct light colors.
 */
export function ensureWhiteBackgroundInPalette(
  palette: RawRgb[],
  maxColors = MAX_PALETTE_COLORS,
): RawRgb[] {
  const next = palette.map((c) => ({ r: c.r, g: c.g, b: c.b }));
  if (next.length === 0) {
    return [{ r: 255, g: 255, b: 255 }];
  }

  let closestIdx = 0;
  let closestDistSq = Infinity;
  for (let i = 0; i < next.length; i++) {
    const c = next[i];
    const d = colorDistanceSq(c.r, c.g, c.b, 255, 255, 255);
    if (d < closestDistSq) {
      closestDistSq = d;
      closestIdx = i;
    }
  }

  if (closestDistSq <= WHITE_SNAP_DIST_SQ) {
    const conflict = next.some(
      (c, idx) =>
        idx !== closestIdx &&
        colorDistanceSq(c.r, c.g, c.b, 255, 255, 255) < DEDUPE_MIN_DIST_SQ,
    );
    if (!conflict) {
      next[closestIdx] = { r: 255, g: 255, b: 255 };
    }
    return next;
  }

  if (closestDistSq >= DEDUPE_MIN_DIST_SQ) {
    if (next.length < maxColors) {
      next.push({ r: 255, g: 255, b: 255 });
    } else {
      next[maxColors - 1] = { r: 255, g: 255, b: 255 };
    }
  }

  return next;
}

function deduplicatePalette(colors: RawRgb[], maxCount: number): RawRgb[] {
  const unique: RawRgb[] = [];
  for (const c of colors) {
    const tooClose = unique.some(
      (u) => colorDistanceSq(u.r, u.g, u.b, c.r, c.g, c.b) < DEDUPE_MIN_DIST_SQ,
    );
    if (!tooClose) {
      unique.push({
        r: Math.max(0, Math.min(255, Math.round(c.r))),
        g: Math.max(0, Math.min(255, Math.round(c.g))),
        b: Math.max(0, Math.min(255, Math.round(c.b))),
      });
    }
    if (unique.length >= maxCount) {
      break;
    }
  }
  return unique;
}

/**
 * Fallback palette builder when Color Thief returns null/empty on degenerate
 * 1-color or ultra-sparse images. Samples dominant quantized RGB buckets.
 */
function buildHistogramFallbackPalette(
  rgba: Uint8ClampedArray,
  maxColors: number,
): RawRgb[] {
  const buckets = new Map<
    string,
    { r: number; g: number; b: number; count: number }
  >();
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) {
      continue;
    }
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];
    const key = `${r >> 4}-${g >> 4}-${b >> 4}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.r += r;
      existing.g += g;
      existing.b += b;
      existing.count++;
    } else {
      buckets.set(key, { r, g, b, count: 1 });
    }
  }
  const sorted = [...buckets.values()]
    .sort((a, b) => b.count - a.count)
    .map((b) => ({
      r: b.r / b.count,
      g: b.g / b.count,
      b: b.b / b.count,
    }));
  return deduplicatePalette(sorted, maxColors);
}

function extractPaletteWithColorThief(
  sourceCanvas: HTMLCanvasElement,
  downsampledRgba: Uint8ClampedArray,
): RawRgb[] {
  try {
    const extracted = getPaletteSync(sourceCanvas, {
      colorCount: MAX_PALETTE_COLORS + 4,
      quality: 2,
      ignoreWhite: false,
      alphaThreshold: 128,
    });
    if (extracted && extracted.length > 0) {
      const raw = extracted.map((c) => {
        const rgb = c.rgb();
        return { r: rgb.r, g: rgb.g, b: rgb.b };
      });
      const deduped = deduplicatePalette(raw, MAX_PALETTE_COLORS);
      if (deduped.length > 0) {
        return deduped;
      }
    }
  } catch {
    // Fall through to histogram fallback on edge-case canvases
  }
  const fallback = buildHistogramFallbackPalette(
    downsampledRgba,
    MAX_PALETTE_COLORS,
  );
  if (fallback.length === 0) {
    throw new Error('This image has no visible pixels to turn into a puzzle.');
  }
  return fallback;
}

/**
 * Downsamples any drawable source onto a 48x48 offscreen canvas using
 * aspect-ratio-preserving contain fit (optionally filling white behind
 * transparent uploads and letterbox padding).
 */
function downsampleContain48(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  fillWhiteBackground = false,
): { canvas: HTMLCanvasElement; imageData: ImageData } {
  const canvas = document.createElement('canvas');
  canvas.width = GRID_SIZE;
  canvas.height = GRID_SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Could not acquire 2D context for 48x48 downsampling.');
  }

  if (fillWhiteBackground) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, GRID_SIZE, GRID_SIZE);
  } else {
    ctx.clearRect(0, 0, GRID_SIZE, GRID_SIZE);
  }
  ctx.imageSmoothingEnabled = false;

  const safeW = Math.max(1, sourceWidth);
  const safeH = Math.max(1, sourceHeight);
  const scale = Math.min(GRID_SIZE / safeW, GRID_SIZE / safeH);
  const drawW = Math.max(1, Math.round(safeW * scale));
  const drawH = Math.max(1, Math.round(safeH * scale));
  const offsetX = Math.floor((GRID_SIZE - drawW) / 2);
  const offsetY = Math.floor((GRID_SIZE - drawH) / 2);

  ctx.drawImage(source, offsetX, offsetY, drawW, drawH);
  const imageData = ctx.getImageData(0, 0, GRID_SIZE, GRID_SIZE);
  return { canvas, imageData };
}

function buildLevelFromCanvas(
  sourceCanvas: HTMLCanvasElement,
  meta: Pick<LevelData, 'id' | 'name' | 'kind' | 'starterId'>,
  fillWhiteBackground = false,
): LevelData {
  const { canvas: smallCanvas, imageData } = downsampleContain48(
    sourceCanvas,
    sourceCanvas.width,
    sourceCanvas.height,
    fillWhiteBackground,
  );

  // Extract palette using Color Thief v3+ from the full source canvas
  let rawPalette = extractPaletteWithColorThief(sourceCanvas, imageData.data);
  if (fillWhiteBackground) {
    let whiteCount = 0;
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      if (
        data[i + 3] >= 128 &&
        data[i] >= 250 &&
        data[i + 1] >= 250 &&
        data[i + 2] >= 250
      ) {
        whiteCount++;
      }
    }
    if (whiteCount >= MIN_COLOR_CLUSTER_PIXELS) {
      rawPalette = ensureWhiteBackgroundInPalette(
        rawPalette,
        MAX_PALETTE_COLORS,
      );
    }
  }

  // Quantize every active pixel to nearest palette color & merge tiny clusters (< 15 px)
  const quantized = quantizeRgbaBufferToGrid(
    imageData.data,
    GRID_SIZE,
    GRID_SIZE,
    rawPalette,
    MIN_COLOR_CLUSTER_PIXELS,
  );

  if (quantized.totalActivePixels === 0 || quantized.palette.length === 0) {
    throw new Error('No opaque pixels found in this image.');
  }

  // Create a crisp pixelated preview URL (for starter cards and metadata)
  const previewCanvas = document.createElement('canvas');
  previewCanvas.width = 144;
  previewCanvas.height = 144;
  const pCtx = previewCanvas.getContext('2d');
  if (pCtx) {
    pCtx.imageSmoothingEnabled = false;
    pCtx.drawImage(smallCanvas, 0, 0, 144, 144);
  }

  return {
    ...meta,
    grid: quantized.grid,
    palette: quantized.palette,
    totalActivePixels: quantized.totalActivePixels,
    sourcePreviewUrl: previewCanvas.toDataURL('image/png'),
  };
}

export function buildStarterLevel(id: StarterId): LevelData {
  const def =
    STARTER_DEFINITIONS.find((d) => d.id === id) ?? STARTER_DEFINITIONS[0];
  const art = renderStarterArt(def.id);

  const quantized = quantizeRgbaBufferToGrid(
    art.rgba,
    art.width,
    art.height,
    [...art.palette],
    MIN_COLOR_CLUSTER_PIXELS,
  );

  if (quantized.totalActivePixels === 0 || quantized.palette.length === 0) {
    throw new Error(`Starter puzzle "${def.name}" has no active pixels.`);
  }

  // Render crisp 144×144 preview URL (3×3 px per cell) directly from quantized grid
  const scale = 3;
  const previewCanvas = document.createElement('canvas');
  previewCanvas.width = GRID_SIZE * scale;
  previewCanvas.height = GRID_SIZE * scale;
  const pCtx = previewCanvas.getContext('2d');
  if (pCtx) {
    for (let row = 0; row < quantized.grid.length; row++) {
      const gridRow = quantized.grid[row];
      for (let col = 0; col < gridRow.length; col++) {
        const cell = gridRow[col];
        if (!cell.active || cell.colorId === null) continue;
        pCtx.fillStyle = quantized.palette[cell.colorId].hex;
        pCtx.fillRect(col * scale, row * scale, scale, scale);
      }
    }
  }

  return {
    id: `starter-${def.id}`,
    name: def.name,
    kind: 'starter',
    starterId: def.id,
    grid: quantized.grid,
    palette: quantized.palette,
    totalActivePixels: quantized.totalActivePixels,
    sourcePreviewUrl: previewCanvas.toDataURL('image/png'),
  };
}

function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(
        new Error('Could not decode this image file. Try a PNG, JPG, or WebP.'),
      );
    img.src = url;
  });
}

export async function buildUploadedImageLevel(file: File): Promise<LevelData> {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt =
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.webp');

  if (!ALLOWED_IMAGE_TYPES.has(file.type) && !hasAllowedExt) {
    throw new Error('Please upload a PNG, JPG, or WebP image.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const maxDim = 512;
    const scale = Math.min(
      1,
      maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1),
    );
    const targetW = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const targetH = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

    const sourceCanvas = document.createElement('canvas');
    sourceCanvas.width = targetW;
    sourceCanvas.height = targetH;
    const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Could not prepare uploaded image canvas.');
    }
    ctx.clearRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const sourceData = ctx.getImageData(0, 0, targetW, targetH);
    if (!hasVisiblePixels(sourceData.data)) {
      throw new Error(
        'This image has no visible pixels to turn into a puzzle.',
      );
    }

    const hasTransparency = hasTransparentPixels(sourceData.data);
    if (hasTransparency) {
      const composited = compositeRgbaOverWhite(sourceData.data);
      ctx.putImageData(
        new ImageData(new Uint8ClampedArray(composited), targetW, targetH),
        0,
        0,
      );
    }

    const cleanName =
      file.name.replace(/\.[^/.]+$/, '').slice(0, 28) || 'Custom Photo';

    return buildLevelFromCanvas(
      sourceCanvas,
      {
        id: `upload-${Date.now()}`,
        name: cleanName,
        kind: 'upload',
      },
      hasTransparency,
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
