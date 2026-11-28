// Lullock — the puzzle world: one ring, seven drifting motes, no hurry.
// The player turns the ring; a mote settles when a ring slot drifts close to it.
// When every mote has settled, the world hands over to the breathing cue.

import {
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  BREATHS_TO_CLOSE,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DIM_BREATHING,
  DIM_PER_MOTE,
  MAX_TURN_SPEED,
  MOTE_COUNT,
  SETTLE_ARC,
  TURN_ACCEL,
  TURN_FRICTION,
} from './config.js';
import { makeSeededRandom, randomRange } from './random.js';

const TAU = Math.PI * 2;

/** Shortest signed distance between two angles, in (-PI, PI]. */
export function angleDifference(from, to) {
  let diff = (to - from) % TAU;
  if (diff > Math.PI) diff -= TAU;
  if (diff <= -Math.PI) diff += TAU;
  return diff;
}

/** A fresh world. `seed` fixes the motes' starting drift for screenshots. */
export function createWorld(seed) {
  const random = makeSeededRandom(seed);
  const cx = CANVAS_WIDTH / 2;
  const cy = CANVAS_HEIGHT / 2 - 10;
  const motes = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    const angle = randomRange(random, 0, TAU);
    const radius = randomRange(random, 150, 235);
    motes.push({
      angle,
      radius,
      drift: randomRange(random, -0.02, 0.02), // radians per second, barely moving
      pulse: randomRange(random, 0, TAU),
      pulseSpeed: randomRange(random, 0.4, 0.9),
      settled: false,
      settleGlow: 0,
    });
  }
  return {
    cx,
    cy,
    ringRadius: 118,
    ringAngle: randomRange(random, 0, TAU),
    turnSpeed: 0,
    motes,
    settledCount: 0,
    phase: 'puzzle', // 'puzzle' | 'breathing'
    breathTime: 0,
    breathsDone: 0,
    breathing: 'in', // 'in' | 'out'
    finished: false,
    justSettled: -1, // index of the mote that settled this frame, or -1
    elapsed: 0,
  };
}

/** How far the session has gone, 0 at the first turn, 1 when the last mote settles. */
export function sessionProgress(world) {
  return world.settledCount / MOTE_COUNT;
}

/** The dim level the world asks for: deeper with every settled mote. */
export function targetDim(world) {
  if (world.phase === 'breathing') return DIM_BREATHING;
  return world.settledCount * DIM_PER_MOTE;
}

/** The ring's seven slots, as angles, following the ring. */
export function slotAngles(world) {
  const slots = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    slots.push(world.ringAngle + (i * TAU) / MOTE_COUNT);
  }
  return slots;
}

/**
 * Advance the world by `dt` seconds. `turnInput` is -1, 0 or 1 from the keys;
 * `dragTurn` is extra radians applied this frame from a mouse drag.
 * Returns nothing; read world.justSettled to know when to chime.
 */
export function updateWorld(world, dt, turnInput, dragTurn) {
  world.elapsed += dt;
  world.justSettled = -1;
  if (world.phase === 'breathing') {
    updateBreathing(world, dt);
    return;
  }

  // Gentle turning: keys accelerate the ring, drag nudges it, friction rests it.
  world.turnSpeed += turnInput * TURN_ACCEL * dt;
  if (world.turnSpeed > MAX_TURN_SPEED) world.turnSpeed = MAX_TURN_SPEED;
  if (world.turnSpeed < -MAX_TURN_SPEED) world.turnSpeed = -MAX_TURN_SPEED;
  if (turnInput === 0) {
    const decay = Math.exp(-TURN_FRICTION * dt);
    world.turnSpeed *= decay;
    if (Math.abs(world.turnSpeed) < 0.002) world.turnSpeed = 0;
  }
  world.ringAngle = (world.ringAngle + world.turnSpeed * dt + dragTurn) % TAU;

  // Motes drift almost imperceptibly and shimmer; settled ones glow softly.
  for (const mote of world.motes) {
    mote.pulse += mote.pulseSpeed * dt;
    if (mote.settled) {
      if (mote.settleGlow < 1) mote.settleGlow = Math.min(1, mote.settleGlow + dt * 0.6);
      continue;
    }
    mote.angle = (mote.angle + mote.drift * dt) % TAU;
  }

  // A mote settles when any slot drifts within reach of it.
  const slots = slotAngles(world);
  for (let i = 0; i < world.motes.length; i++) {
    const mote = world.motes[i];
    if (mote.settled) continue;
    for (const slot of slots) {
      if (Math.abs(angleDifference(slot, mote.angle)) < SETTLE_ARC) {
        mote.settled = true;
        // Rest on the ring itself, at the slot that caught it.
        mote.angle = slot;
        mote.radius = world.ringRadius;
        world.settledCount++;
        world.justSettled = i;
        break;
      }
    }
  }

  if (world.settledCount >= MOTE_COUNT) {
    world.phase = 'breathing';
    world.breathTime = 0;
    world.breathing = 'in';
    world.breathsDone = 0;
  }
}

/** Slow breathing: in, then out, three breaths, then the session rests. */
function updateBreathing(world, dt) {
  if (world.finished) return;
  world.breathTime += dt;
  const span = world.breathing === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  if (world.breathTime >= span) {
    world.breathTime = 0;
    if (world.breathing === 'in') {
      world.breathing = 'out';
    } else {
      world.breathing = 'in';
      world.breathsDone++;
      if (world.breathsDone >= BREATHS_TO_CLOSE) world.finished = true;
    }
  }
}

/** 0..1 through the current breath, for the breathing circle's size. */
export function breathPhase(world) {
  const span = world.breathing === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  const t = Math.min(1, world.breathTime / span);
  // Ease in and out so the circle never jumps.
  return t * t * (3 - 2 * t);
}

/** Start the whole session over, keeping the same seed's layout. */
export function resetWorld(world, seed) {
  const fresh = createWorld(seed);
  Object.assign(world, fresh);
}
