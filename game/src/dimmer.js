// Lullock — the dimmer: the room's light follows the puzzle, smoothly.
// The target deepens with every settled mote; the level eases toward it
// slowly, so the light never jumps in a single frame.

import { DIM_SMOOTH } from './config.js';

/** A fresh dimmer, starting at full brightness. */
export function createDimmer() {
  return { level: 0 };
}

/**
 * Ease the dim level toward `target` over `dt` seconds.
 * Returns the level to draw with this frame.
 */
export function updateDimmer(dimmer, target, dt) {
  const rate = 1 - Math.exp(-DIM_SMOOTH * dt);
  dimmer.level += (target - dimmer.level) * rate;
  if (Math.abs(dimmer.level - target) < 0.0005) dimmer.level = target;
  return dimmer.level;
}
