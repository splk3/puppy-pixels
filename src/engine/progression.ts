import {
  SERIES_DEFINITIONS,
  STARTER_DEFINITIONS,
} from '../pipeline/starterArt';
import {
  DEFAULT_DIFFICULTY,
  type Difficulty,
  type StarterDefinition,
  type StarterId,
  type StarterSeries,
} from '../types';

export const COMPLETED_STARTERS_STORAGE_KEY =
  'puppy-pixels:completed-starters:v1';
export const COMPLETED_STARTERS_HARD_STORAGE_KEY =
  'puppy-pixels:completed-starters-hard:v1';
export const DIFFICULTY_STORAGE_KEY = 'puppy-pixels:difficulty:v1';

export function getCompletedStartersStorageKey(
  difficulty: Difficulty = DEFAULT_DIFFICULTY,
): string {
  return difficulty === 'hard'
    ? COMPLETED_STARTERS_HARD_STORAGE_KEY
    : COMPLETED_STARTERS_STORAGE_KEY;
}

const VALID_STARTER_IDS = new Set<string>(STARTER_DEFINITIONS.map((d) => d.id));

export function getStartersBySeries(
  series: StarterSeries,
): StarterDefinition[] {
  return STARTER_DEFINITIONS.filter((d) => d.series === series);
}

export function isSeriesUnlocked(
  series: StarterSeries,
  completed?: ReadonlySet<StarterId>,
): boolean {
  void series;
  void completed;
  return true;
}

export function getSeriesProgress(
  series: StarterSeries,
  completed: ReadonlySet<StarterId>,
): { completed: number; total: number } {
  const list = getStartersBySeries(series);
  let count = 0;
  for (const def of list) {
    if (completed.has(def.id)) {
      count++;
    }
  }
  return { completed: count, total: list.length };
}

export function getUnlockedStarters(
  completed?: ReadonlySet<StarterId>,
): StarterDefinition[] {
  void completed;
  return [...STARTER_DEFINITIONS];
}

export function getNextStarterAfterWin(
  currentId: StarterId,
  completed: ReadonlySet<StarterId>,
): StarterDefinition {
  const currentDef =
    STARTER_DEFINITIONS.find((d) => d.id === currentId) ??
    STARTER_DEFINITIONS[0];

  // Prefer the next unbeaten starter in the current series
  const currentSeries = getStartersBySeries(currentDef.series);
  const currentIdx = currentSeries.findIndex((d) => d.id === currentDef.id);
  for (let offset = 1; offset <= currentSeries.length; offset++) {
    const candidate =
      currentSeries[(currentIdx + offset) % currentSeries.length];
    if (!completed.has(candidate.id)) {
      return candidate;
    }
  }

  // Advance cleanly to the next series in SERIES_DEFINITIONS order
  const seriesIdx = SERIES_DEFINITIONS.findIndex(
    (s) => s.id === currentDef.series,
  );
  for (let offset = 1; offset <= SERIES_DEFINITIONS.length; offset++) {
    const nextSeries =
      SERIES_DEFINITIONS[(seriesIdx + offset) % SERIES_DEFINITIONS.length];
    const nextUnbeaten = getStartersBySeries(nextSeries.id).find(
      (d) => !completed.has(d.id),
    );
    if (nextUnbeaten) {
      return nextUnbeaten;
    }
  }

  // Everything beaten: cycle smoothly through all starters
  const idx = STARTER_DEFINITIONS.findIndex((d) => d.id === currentDef.id);
  return STARTER_DEFINITIONS[(idx + 1) % STARTER_DEFINITIONS.length];
}

function getDefaultStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadDifficulty(
  storage: Pick<Storage, 'getItem'> | null = getDefaultStorage(),
): Difficulty {
  if (!storage) {
    return DEFAULT_DIFFICULTY;
  }
  try {
    const raw = storage.getItem(DIFFICULTY_STORAGE_KEY);
    return raw === 'hard' ? 'hard' : DEFAULT_DIFFICULTY;
  } catch {
    return DEFAULT_DIFFICULTY;
  }
}

export function saveDifficulty(
  difficulty: Difficulty,
  storage: Pick<Storage, 'setItem'> | null = getDefaultStorage(),
): void {
  if (!storage) {
    return;
  }
  try {
    storage.setItem(DIFFICULTY_STORAGE_KEY, difficulty);
  } catch {
    // Ignore quota or blocked storage errors gracefully
  }
}

export function loadCompletedStarters(
  storage: Pick<Storage, 'getItem'> | null = getDefaultStorage(),
  difficulty: Difficulty = DEFAULT_DIFFICULTY,
): Set<StarterId> {
  const result = new Set<StarterId>();
  if (!storage) {
    return result;
  }
  try {
    const raw = storage.getItem(getCompletedStartersStorageKey(difficulty));
    if (!raw) {
      return result;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return result;
    }
    for (const item of parsed) {
      if (typeof item === 'string' && VALID_STARTER_IDS.has(item)) {
        result.add(item as StarterId);
      }
    }
  } catch {
    // Ignore corrupt or blocked storage gracefully
  }
  return result;
}

export function saveCompletedStarters(
  completed: ReadonlySet<StarterId>,
  storage: Pick<Storage, 'setItem'> | null = getDefaultStorage(),
  difficulty: Difficulty = DEFAULT_DIFFICULTY,
): void {
  if (!storage) {
    return;
  }
  try {
    storage.setItem(
      getCompletedStartersStorageKey(difficulty),
      JSON.stringify([...completed]),
    );
  } catch {
    // Ignore quota or blocked storage errors gracefully
  }
}
