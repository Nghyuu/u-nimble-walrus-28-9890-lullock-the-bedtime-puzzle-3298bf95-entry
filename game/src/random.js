// Lullock — a tiny seeded random source, so a screenshot can be replayed exactly.
// Screenshots pass a fixed seed; live play seeds from the clock instead.

/** Mulberry32: a small deterministic generator. Returns a function giving [0, 1). */
export function makeSeededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick a number in [min, max) from a random function. */
export function randomRange(random, min, max) {
  return min + random() * (max - min);
}

/** Pick an integer in [min, max] from a random function. */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
