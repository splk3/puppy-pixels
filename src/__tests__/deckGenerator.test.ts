import { describe, expect, it } from 'vitest';
import {
  generateBalancedDeck,
  partitionCountIntoCapacities,
} from '../pipeline/deckGenerator';
import { quantizeRgbaBufferToGrid } from '../pipeline/quantizePixels';
import { HARD_MAX_PUPPY_CAPACITY, MIN_PUPPY_CAPACITY } from '../types';

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe('balanced puppy deck generator', () => {
  const edgeCounts = [
    15, 20, 25, 26, 27, 28, 29, 30, 31, 39, 40, 49, 50, 77, 199, 640, 2304,
  ];

  it('partitions counts with exact sum and strict [15, 25] bounds for count >= 30', () => {
    const rng = makeSeededRng(42);
    for (const count of edgeCounts) {
      for (let trial = 0; trial < 20; trial++) {
        const caps = partitionCountIntoCapacities(count, rng);
        const sum = caps.reduce((a, b) => a + b, 0);
        expect(sum).toBe(count);

        if (count >= 30) {
          for (const cap of caps) {
            expect(cap).toBeGreaterThanOrEqual(15);
            expect(cap).toBeLessThanOrEqual(25);
          }
        }
      }
    }
  });

  it('guarantees 100% solvability and smart opening seeding (>= 2 exposed matches)', () => {
    const rng = makeSeededRng(1337);
    const counts = [
      { colorId: 0, count: 400 },
      { colorId: 1, count: 350 },
      { colorId: 2, count: 311 },
      { colorId: 3, count: 299 },
      { colorId: 4, count: 185 },
      { colorId: 5, count: 45 },
    ];
    const exposed = new Set([4, 5]);
    const deck = generateBalancedDeck(counts, exposed, rng);

    // Exact capacity match per color
    for (const entry of counts) {
      const totalForColor = deck
        .filter((p) => p.colorId === entry.colorId)
        .reduce((acc, p) => acc + p.maxCapacity, 0);
      expect(totalForColor).toBe(entry.count);
    }

    // Smart opening seeding guarantees at least 2 of first 4 match exposed colors
    const openingMatches = deck
      .slice(0, 4)
      .filter((p) => exposed.has(p.colorId)).length;
    expect(openingMatches).toBeGreaterThanOrEqual(2);
  });

  it('merges tiny color clusters (< 15 px) into nearest neighbor during quantization', () => {
    const w = 10;
    const h = 10;
    const rgba = new Uint8ClampedArray(w * h * 4);

    // 90 red pixels + 6 coral pixels (< 15 px) + 4 transparent pixels
    for (let i = 0; i < w * h; i++) {
      const o = i * 4;
      if (i < 90) {
        rgba[o] = 220;
        rgba[o + 1] = 40;
        rgba[o + 2] = 40;
        rgba[o + 3] = 255;
      } else if (i < 96) {
        rgba[o] = 230;
        rgba[o + 1] = 90;
        rgba[o + 2] = 80;
        rgba[o + 3] = 255;
      } else {
        rgba[o + 3] = 0;
      }
    }

    const result = quantizeRgbaBufferToGrid(
      rgba,
      w,
      h,
      [
        { r: 220, g: 40, b: 40 },
        { r: 230, g: 90, b: 80 },
      ],
      15,
    );

    expect(result.totalActivePixels).toBe(96);
    expect(result.palette.length).toBe(1);
    expect(result.palette[0].totalPixels).toBe(96);
  });

  it('partitions Hard mode counts with exact sum and [15, 50] bounds, using fewer puppies', () => {
    const hardEdgeCounts = [
      15, 25, 30, 50, 51, 64, 65, 77, 199, 640, 2304,
    ];
    const rng = makeSeededRng(777);
    for (const count of hardEdgeCounts) {
      for (let trial = 0; trial < 20; trial++) {
        const caps = partitionCountIntoCapacities(
          count,
          rng,
          HARD_MAX_PUPPY_CAPACITY,
        );
        const sum = caps.reduce((a, b) => a + b, 0);
        expect(sum).toBe(count);
        for (const cap of caps) {
          expect(cap).toBeGreaterThanOrEqual(MIN_PUPPY_CAPACITY);
          expect(cap).toBeLessThanOrEqual(HARD_MAX_PUPPY_CAPACITY);
        }
      }
    }

    const counts = [
      { colorId: 0, count: 640 },
      { colorId: 1, count: 500 },
      { colorId: 2, count: 420 },
      { colorId: 3, count: 380 },
      { colorId: 4, count: 240 },
      { colorId: 5, count: 124 },
    ];
    const exposed = new Set([0, 1]);
    const normalDeck = generateBalancedDeck(
      counts,
      exposed,
      makeSeededRng(2025),
      'normal',
    );
    const hardDeck = generateBalancedDeck(
      counts,
      exposed,
      makeSeededRng(2025),
      'hard',
    );

    for (const entry of counts) {
      const totalForColor = hardDeck
        .filter((p) => p.colorId === entry.colorId)
        .reduce((acc, p) => acc + p.maxCapacity, 0);
      expect(totalForColor).toBe(entry.count);
    }
    expect(hardDeck.some((p) => p.maxCapacity > 25)).toBe(true);
    expect(hardDeck.every((p) => p.maxCapacity <= 50)).toBe(true);
    expect(hardDeck.length).toBeLessThan(normalDeck.length);
  });
});
