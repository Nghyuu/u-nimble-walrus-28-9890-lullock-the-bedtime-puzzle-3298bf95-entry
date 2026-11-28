// Lullock — screenshot shots: ?shot=start | play | end sets the scene
// deterministically, so each screenshot is reproducible.
//   start — the bright opening, no mote settled yet
//   play  — mid-session, four motes resting, the room half dimmed
//   end   — the closing breathing cue, the room at its darkest
// A fixed seed keeps the motes in the same places every time.

import { SHOT_SEED } from './config.js';
import { slotAngles } from './world.js';

/** Which shot the page was opened for, or null for live play. */
export function shotFromUrl(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (shot === 'start' || shot === 'play' || shot === 'end') return shot;
  return null;
}

/**
 * Put a fresh world into the state a shot needs, deterministically.
 * Returns the dim level the shot should open at.
 */
export function applyShot(world, shot) {
  if (shot === 'start') {
    return 0;
  }
  if (shot === 'play') {
    // Settle the first four motes onto four of the ring's slots,
    // and let the dim follow.
    const slots = slotAngles(world);
    for (let i = 0; i < 4; i++) {
      const mote = world.motes[i];
      mote.settled = true;
      mote.settleGlow = 1;
      mote.angle = slots[i];
      mote.radius = world.ringRadius;
    }
    world.settledCount = 4;
    return 0.3;
  }
  // end: every mote resting, the breathing cue already under way.
  const slots = slotAngles(world);
  for (let i = 0; i < world.motes.length; i++) {
    const mote = world.motes[i];
    mote.settled = true;
    mote.settleGlow = 1;
    mote.angle = slots[i];
    mote.radius = world.ringRadius;
  }
  world.settledCount = world.motes.length;
  world.phase = 'breathing';
  world.breathing = 'in';
  world.breathTime = 2.2; // part-way through the in-breath, circle half grown
  world.breathsDone = 1;
  return 0.72;
}

/** The seed every shot uses. */
export function shotSeed() {
  return SHOT_SEED;
}
