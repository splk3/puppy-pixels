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
  GRID_SIZE,
  MIN_COLOR_CLUSTER_PIXELS,
  QUEUE_SLOT_COUNT,
} from '../types';

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe('starter pixel art collection (42 puppies across 7 series)', () => {
  it('defines all 7 series with 6 puppies each (42 total)', () => {
    expect(SERIES_DEFINITIONS.map((s) => s.id)).toEqual([
      'series-1',
      'series-2',
      'series-3',
      'christmas',
      'food',
      'costume',
      'playful',
    ]);
    expect(STARTER_DEFINITIONS).toHaveLength(42);
    for (const series of SERIES_DEFINITIONS) {
      expect(
        STARTER_DEFINITIONS.filter((d) => d.series === series.id),
        series.id,
      ).toHaveLength(6);
    }
  });

  for (const def of STARTER_DEFINITIONS) {
    it(`renders ${def.id} (${def.series}) as a crisp 48x48 6-color solvable puzzle`, () => {
      const art = renderStarterArt(def.id);

      expect(art.width).toBe(GRID_SIZE);
      expect(art.height).toBe(GRID_SIZE);
      expect(art.rgba).toHaveLength(GRID_SIZE * GRID_SIZE * 4);
      expect(art.palette).toHaveLength(6);

      // Pairwise RGB color distinctness check (>= 60 Euclidean distance)
      for (let i = 0; i < art.palette.length; i++) {
        for (let j = i + 1; j < art.palette.length; j++) {
          const a = art.palette[i];
          const b = art.palette[j];
          const dist = Math.sqrt(colorDistanceSq(a.r, a.g, a.b, b.r, b.g, b.b));
          expect(dist, `${def.id} colors ${i} vs ${j}`).toBeGreaterThanOrEqual(60);
        }
      }

      const quantized = quantizeRgbaBufferToGrid(
        art.rgba,
        art.width,
        art.height,
        [...art.palette],
        MIN_COLOR_CLUSTER_PIXELS,
      );

      expect(quantized.palette).toHaveLength(6);
      expect(quantized.totalActivePixels).toBe(GRID_SIZE * GRID_SIZE);

      // Contiguous IDs 0..5, descending pixel count, and healthy >= 30 px coverage per color
      for (let i = 0; i < quantized.palette.length; i++) {
        const pal = quantized.palette[i];
        expect(pal.id).toBe(i);
        expect(pal.totalPixels, `${def.id} color ${pal.hex}`).toBeGreaterThanOrEqual(30);
        if (i > 0) {
          expect(pal.totalPixels).toBeLessThanOrEqual(quantized.palette[i - 1].totalPixels);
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
