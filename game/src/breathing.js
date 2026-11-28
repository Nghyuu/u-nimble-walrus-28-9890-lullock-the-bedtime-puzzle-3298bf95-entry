// Lullock — the breathing cue that closes the session.
// Three slow breaths, in and out, then the screen rests on a goodnight.
// The circle's size is the cue itself: it swells as you breathe in and
// shrinks as you breathe out, so no counting or reading is needed.

import { BREATH_IN_SECONDS, BREATH_OUT_SECONDS, BREATHS_TO_CLOSE } from './config.js';
import { breathPhase } from './world.js';

/** Plain words for where the session is in its breathing. */
export function breathingWords(world) {
  if (world.finished) return { main: 'Goodnight', sub: 'Close your eyes when you are ready' };
  if (world.breathing === 'in') return { main: 'Breathe in…', sub: 'Slow and easy' };
  return { main: 'Breathe out…', sub: 'Slow and easy' };
}

/** How many breaths are still to come, for the small dots under the circle. */
export function breathsLeft(world) {
  return Math.max(0, BREATHS_TO_CLOSE - world.breathsDone);
}

/** The circle's radius right now: swelling on the in-breath, shrinking on the out. */
export function breathingRadius(world) {
  const phase = breathPhase(world);
  return world.breathing === 'in' ? 52 + 58 * phase : 110 - 58 * phase;
}

/** The length of the breath the player is in, in seconds. */
export function currentBreathSeconds(world) {
  return world.breathing === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
}
