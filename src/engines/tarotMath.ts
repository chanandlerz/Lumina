import { DrawnCardState } from './types';

/**
 * Cryptographically secure uniform random float in [0, 1).
 * Strictly avoids Math.random().
 */
export function csprngFloat(): number {
  const arr = new Uint32Array(1);
  window.crypto.getRandomValues(arr);
  return arr[0] / 4294967296;
}

/**
 * Cryptographically secure uniform random integer in [0, maxExclusive).
 */
export function csprngInt(maxExclusive: number): number {
  if (maxExclusive <= 0) return 0;
  return Math.floor(csprngFloat() * maxExclusive);
}

/**
 * Unbiased Fisher-Yates (Durstenfeld) shuffle backed by CSPRNG.
 * Guarantees all N! permutations have strictly uniform probability.
 */
export function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = csprngInt(i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Bernoulli trial for Jumper Card event (p = 0.05 per shuffle cycle).
 */
export function rollJumperTrial(probability = 0.05): boolean {
  return csprngFloat() < probability;
}

/**
 * Independent Bernoulli trial for Reversed polarity (p = 0.5).
 */
export function rollReversedPolarity(allowReversed: boolean): boolean {
  if (!allowReversed) return false;
  return csprngFloat() < 0.5;
}

/**
 * Performs a complete shuffle cycle on card IDs:
 * 1. Unbiased Fisher-Yates shuffle
 * 2. Bernoulli trial (p = 0.05) for a Jumper Card ejected from the pool
 */
export function performShuffleCycle(
  cardIds: readonly string[],
  allowReversed: boolean
): {
  pool: string[];
  jumper: DrawnCardState | null;
} {
  const shuffled = fisherYatesShuffle(cardIds);
  const hasJumper = rollJumperTrial(0.05);

  if (hasJumper && shuffled.length > 0) {
    const jumperId = shuffled[0];
    const remaining = shuffled.slice(1);
    return {
      pool: remaining,
      jumper: {
        cardId: jumperId,
        isReversed: rollReversedPolarity(allowReversed),
        isJumper: true,
        positionIndex: -1,
      },
    };
  }

  return {
    pool: shuffled,
    jumper: null,
  };
}
