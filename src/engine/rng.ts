// Deterministic seeded RNG (file 04 "ระบบที่ควรเป็น Deterministic"; file 05 §13).
// Engine functions receive an Rng instead of calling Math.random().
export interface Rng {
  /** Float in [0, 1). */
  next(): number;
  /** Integer in [min, max], inclusive. */
  int(min: number, max: number): number;
}

/** mulberry32: small, fast, fully reproducible for a given 32-bit seed. */
export function createRng(seed: number): Rng {
  let a = seed >>> 0;
  const next = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int(min, max) {
      if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
        throw new RangeError(`invalid int range ${min}..${max}`);
      }
      return min + Math.floor(next() * (max - min + 1));
    },
  };
}

/** Per-day seed so Day N of the same save replays identically: randomSeed = GameSeed + Day. */
export function daySeed(gameSeed: number, day: number): number {
  return (gameSeed + day) >>> 0;
}
