import { describe, expect, it } from 'vitest';
import { computeInitialExposure } from '../engine/perimeter';
import { colorDistanceSq } from '../pipeline/colorUtils';
import { generateBalancedDeck } from '../pipeline/deckGenerator';
import { quantizeRgbaBufferToGrid } from '../pipeline/quantizePixels';
import {
  SERIES_DEFINITIONS,
  STARTER_DEFINITIONS,
  renderStarterArt,
} from '../pipeline/starterArt';
import {
  ACTIVE_SLOT_COUNT,
  GRID_SIZE,
  MAX_PALETTE_COLORS,
  MIN_COLOR_CLUSTER_PIXELS,
  MIN_DISTINCT_COLOR_DISTANCE,
  QUEUE_SLOT_COUNT,
} from '../types';

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe('starter pixel art collection (90 puppies across 15 series)', () => {
  it('supports up to 8 distinct colors while keeping 6 active and 6 deploy slots', () => {
    expect(MAX_PALETTE_COLORS).toBe(8);
    expect(ACTIVE_SLOT_COUNT).toBe(6);
    expect(QUEUE_SLOT_COUNT).toBe(6);
  });

  it('defines all 15 series with 6 puppies each (90 total)', () => {
    expect(SERIES_DEFINITIONS.map((s) => s.id)).toEqual([
      'series-1',
      'series-2',
      'series-3',
      'christmas',
      'food',
      'costume',
      'playful',
      'sleepy',
      'ice-cream',
      'flower',
      'halloween',
      'cupcake',
      'easter',
      'sea',
      'valentines',
    ]);
    expect(STARTER_DEFINITIONS).toHaveLength(90);
    for (const series of SERIES_DEFINITIONS) {
      expect(
        STARTER_DEFINITIONS.filter((d) => d.series === series.id),
        series.id,
      ).toHaveLength(6);
    }
  });

  for (const def of STARTER_DEFINITIONS) {
    it(`renders ${def.id} (${def.series}) as a crisp 48x48 7-8 color solvable puzzle`, () => {
      const art = renderStarterArt(def.id);

      expect(art.width).toBe(GRID_SIZE);
      expect(art.height).toBe(GRID_SIZE);
      expect(art.rgba).toHaveLength(GRID_SIZE * GRID_SIZE * 4);
      expect(art.palette.length).toBeGreaterThanOrEqual(7);
      expect(art.palette.length).toBeLessThanOrEqual(MAX_PALETTE_COLORS);

      // Pairwise RGB color distinctness check (>= 60 Euclidean distance)
      for (let i = 0; i < art.palette.length; i++) {
        for (let j = i + 1; j < art.palette.length; j++) {
          const a = art.palette[i];
          const b = art.palette[j];
          const dist = Math.sqrt(colorDistanceSq(a.r, a.g, a.b, b.r, b.g, b.b));
          expect(dist, `${def.id} colors ${i} vs ${j}`).toBeGreaterThanOrEqual(
            Math.max(60, MIN_DISTINCT_COLOR_DISTANCE),
          );
        }
      }

      const quantized = quantizeRgbaBufferToGrid(
        art.rgba,
        art.width,
        art.height,
        [...art.palette],
        MIN_COLOR_CLUSTER_PIXELS,
      );

      expect(quantized.palette).toHaveLength(art.palette.length);
      expect(quantized.totalActivePixels).toBe(GRID_SIZE * GRID_SIZE);

      // Contiguous IDs 0..(k-1), descending pixel count, and healthy >= 30 px coverage per color
      for (let i = 0; i < quantized.palette.length; i++) {
        const pal = quantized.palette[i];
        expect(pal.id).toBe(i);
        expect(
          pal.totalPixels,
          `${def.id} color ${pal.hex}`,
        ).toBeGreaterThanOrEqual(30);
        if (i > 0) {
          expect(pal.totalPixels).toBeLessThanOrEqual(
            quantized.palette[i - 1].totalPixels,
          );
        }
      }

      // At least 2 distinct colors exposed on the outer perimeter
      const exposed = computeInitialExposure(quantized.grid);
      expect(exposed.size).toBeGreaterThanOrEqual(2);

      // Balanced deck accounts for every single pixel and seeds >= 2 exposed matches
      const deck = generateBalancedDeck(
        quantized.palette.map((p) => ({ colorId: p.id, count: p.totalPixels })),
        exposed,
        makeSeededRng(100 + def.id.length),
      );
      for (const pal of quantized.palette) {
        const sum = deck
          .filter((p) => p.colorId === pal.id)
          .reduce((acc, p) => acc + p.maxCapacity, 0);
        expect(sum).toBe(pal.totalPixels);
      }
      const openingMatches = deck
        .slice(0, QUEUE_SLOT_COUNT)
        .filter((p) => exposed.has(p.colorId)).length;
      expect(openingMatches).toBeGreaterThanOrEqual(2);
    });
  }
});
