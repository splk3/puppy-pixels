import { describe, expect, it } from 'vitest';
import {
  COMPLETED_STARTERS_HARD_STORAGE_KEY,
  COMPLETED_STARTERS_STORAGE_KEY,
  DIFFICULTY_STORAGE_KEY,
  getNextStarterAfterWin,
  getSeriesProgress,
  getStartersBySeries,
  getUnlockedStarters,
  isSeriesUnlocked,
  loadCompletedStarters,
  loadDifficulty,
  saveCompletedStarters,
  saveDifficulty,
} from '../engine/progression';
import { SERIES_DEFINITIONS } from '../pipeline/starterArt';
import type { StarterId } from '../types';

function makeMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    store,
  };
}

describe('series progression & unlock logic', () => {
  it('keeps all 15 series (90 puppies) immediately unlocked with no gating', () => {
    const completed = new Set<StarterId>();
    for (const s of SERIES_DEFINITIONS) {
      expect(isSeriesUnlocked(s.id, completed)).toBe(true);
      expect(getStartersBySeries(s.id)).toHaveLength(6);
      expect(getSeriesProgress(s.id, completed)).toEqual({
        completed: 0,
        total: 6,
      });
    }
    expect(getUnlockedStarters(completed)).toHaveLength(90);
  });

  it('advances smoothly within a series and across series boundaries', () => {
    const completed = new Set<StarterId>(['sunny-corgi', 'berry-frenchie']);
    expect(getNextStarterAfterWin('berry-frenchie', completed).id).toBe(
      'minty-shiba',
    );

    // Finish Series 1 → advances to Series 2
    for (const def of getStartersBySeries('series-1')) {
      completed.add(def.id);
    }
    expect(getNextStarterAfterWin('pirate-pug', completed).id).toBe(
      'wizard-dachshund',
    );

    // Finish Series 2 → advances to Series 3
    for (const def of getStartersBySeries('series-2')) {
      completed.add(def.id);
    }
    expect(getNextStarterAfterWin('dj-dalmatian', completed).id).toBe(
      'surfer-golden',
    );

    // Finish Series 3 → advances to Christmas Puppies
    for (const def of getStartersBySeries('series-3')) {
      completed.add(def.id);
    }
    expect(getNextStarterAfterWin('sleepy-lab', completed).id).toBe(
      'santa-corgi',
    );
  });

  it('persists and loads completed starters safely, ignoring corrupt or unknown entries', () => {
    const storage = makeMemoryStorage();
    const initial = new Set<StarterId>([
      'sunny-corgi',
      'santa-corgi',
      'ramen-corgi',
    ]);
    saveCompletedStarters(initial, storage);

    const loaded = loadCompletedStarters(storage);
    expect([...loaded]).toEqual(['sunny-corgi', 'santa-corgi', 'ramen-corgi']);

    // Ignores unknown IDs and non-string entries
    storage.setItem(
      COMPLETED_STARTERS_STORAGE_KEY,
      JSON.stringify(['sunny-corgi', 'fake-pup', 42, null]),
    );
    expect([...loadCompletedStarters(storage)]).toEqual(['sunny-corgi']);

    // Survives corrupt JSON gracefully
    storage.setItem(COMPLETED_STARTERS_STORAGE_KEY, '{not-json');
    expect([...loadCompletedStarters(storage)]).toEqual([]);
  });

  it('tracks Normal and Hard completions independently and persists difficulty', () => {
    const storage = makeMemoryStorage();
    expect(loadDifficulty(storage)).toBe('normal');

    saveDifficulty('hard', storage);
    expect(loadDifficulty(storage)).toBe('hard');

    storage.setItem(DIFFICULTY_STORAGE_KEY, 'invalid-mode');
    expect(loadDifficulty(storage)).toBe('normal');

    const normalDone = new Set<StarterId>(['sunny-corgi']);
    const hardDone = new Set<StarterId>(['berry-frenchie', 'santa-corgi']);
    saveCompletedStarters(normalDone, storage, 'normal');
    saveCompletedStarters(hardDone, storage, 'hard');

    expect([...loadCompletedStarters(storage, 'normal')]).toEqual([
      'sunny-corgi',
    ]);
    expect([...loadCompletedStarters(storage, 'hard')]).toEqual([
      'berry-frenchie',
      'santa-corgi',
    ]);
    expect(storage.store.has(COMPLETED_STARTERS_HARD_STORAGE_KEY)).toBe(true);
  });
});
