import {
  HARD_MAX_PUPPY_CAPACITY,
  MAX_PUPPY_CAPACITY,
  MIN_PUPPY_CAPACITY,
  QUEUE_SLOT_COUNT,
  type Difficulty,
  type PuppyBreedVariant,
  type PuppyUnit,
} from '../types';

const BREED_ORDER: readonly PuppyBreedVariant[] = ['pointy', 'floppy', 'curly'];

function isValidRemainder(
  rem: number,
  maxCapacity = MAX_PUPPY_CAPACITY,
): boolean {
  return (
    rem === 0 ||
    (rem >= MIN_PUPPY_CAPACITY && rem <= maxCapacity) ||
    rem >= MIN_PUPPY_CAPACITY * 2
  );
}

/**
 * Splits a pixel count into randomized puppy capacities strictly in
 * [15, maxCapacity] whenever count >= 30 (and evenly split for 26..29 when
 * maxCapacity is 25). The sum ALWAYS equals count.
 */
export function partitionCountIntoCapacities(
  count: number,
  rng: () => number = Math.random,
  maxCapacity = MAX_PUPPY_CAPACITY,
): number[] {
  if (count <= 0) {
    return [];
  }
  if (count <= maxCapacity) {
    return [count];
  }
  if (count < MIN_PUPPY_CAPACITY * 2) {
    const first = Math.floor(count / 2);
    return [first, count - first];
  }

  const result: number[] = [];
  let remaining = count;

  while (remaining > 0) {
    if (remaining <= maxCapacity) {
      result.push(remaining);
      break;
    }

    if (remaining < MIN_PUPPY_CAPACITY * 2) {
      const first = Math.floor(remaining / 2);
      result.push(first, remaining - first);
      break;
    }

    const validChoices: number[] = [];
    for (let cap = MIN_PUPPY_CAPACITY; cap <= maxCapacity; cap++) {
      if (isValidRemainder(remaining - cap, maxCapacity)) {
        validChoices.push(cap);
      }
    }

    const idx = Math.floor(rng() * validChoices.length);
    const chosen = validChoices[Math.min(idx, validChoices.length - 1)];
    result.push(chosen);
    remaining -= chosen;
  }

  return result;
}

function shuffleInPlace<T>(items: T[], rng: () => number): void {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
}

/**
 * Smart opening seeding ensures at least 2 of the first QUEUE_SLOT_COUNT (4) puppies
 * match colors currently exposed on the outer 360-degree perimeter, preferring
 * distinct exposed colors when available.
 */
export function seedOpeningQueue(
  deck: PuppyUnit[],
  exposedColorIds: Set<number>,
  desiredMatches = 2,
): void {
  if (deck.length === 0 || exposedColorIds.size === 0) {
    return;
  }

  const openingWindow = Math.min(QUEUE_SLOT_COUNT, deck.length);
  const targetMatches = Math.min(desiredMatches, openingWindow);

  const countMatches = () => {
    let matches = 0;
    const matchedColors = new Set<number>();
    for (let i = 0; i < openingWindow; i++) {
      if (exposedColorIds.has(deck[i].colorId)) {
        matches++;
        matchedColors.add(deck[i].colorId);
      }
    }
    return { matches, matchedColors };
  };

  let { matches, matchedColors } = countMatches();
  let safety = openingWindow;

  while (matches < targetMatches && safety > 0) {
    safety--;

    // Find a non-matching slot in the opening window to replace
    let replaceIdx = -1;
    for (let i = 0; i < openingWindow; i++) {
      if (!exposedColorIds.has(deck[i].colorId)) {
        replaceIdx = i;
        break;
      }
    }
    if (replaceIdx === -1) {
      break;
    }

    // Prefer a distinct exposed color from later in the deck; fall back to any exposed color
    let candidateIdx = -1;
    for (let j = openingWindow; j < deck.length; j++) {
      const cid = deck[j].colorId;
      if (exposedColorIds.has(cid) && !matchedColors.has(cid)) {
        candidateIdx = j;
        break;
      }
    }
    if (candidateIdx === -1) {
      for (let j = openingWindow; j < deck.length; j++) {
        if (exposedColorIds.has(deck[j].colorId)) {
          candidateIdx = j;
          break;
        }
      }
    }
    if (candidateIdx === -1) {
      break;
    }

    const tmp = deck[replaceIdx];
    deck[replaceIdx] = deck[candidateIdx];
    deck[candidateIdx] = tmp;

    ({ matches, matchedColors } = countMatches());
  }
}

export function generateBalancedDeck(
  colorCounts: Array<{ colorId: number; count: number }>,
  exposedColorIds: Set<number>,
  rng: () => number = Math.random,
  difficulty: Difficulty = 'normal',
): PuppyUnit[] {
  const maxCapacity =
    difficulty === 'hard' ? HARD_MAX_PUPPY_CAPACITY : MAX_PUPPY_CAPACITY;
  const deck: PuppyUnit[] = [];
  let seq = 0;

  for (const entry of colorCounts) {
    if (entry.count <= 0) {
      continue;
    }
    const capacities = partitionCountIntoCapacities(
      entry.count,
      rng,
      maxCapacity,
    );
    const breed = BREED_ORDER[entry.colorId % BREED_ORDER.length];
    for (const capacity of capacities) {
      seq++;
      deck.push({
        id: `pup-${entry.colorId}-${seq}`,
        colorId: entry.colorId,
        maxCapacity: capacity,
        remainingCapacity: capacity,
        status: 'QUEUED',
        breed,
        cooldownMs: 0,
        celebrateMs: 0,
        bouncePhase: rng() * Math.PI * 2,
        targetRow: null,
        targetCol: null,
        targetEdge: null,
        orbitPos: 0.625,
        orbitDir: seq % 2 === 0 ? 1 : -1,
      });
    }
  }

  shuffleInPlace(deck, rng);
  seedOpeningQueue(deck, exposedColorIds, 2);
  return deck;
}
