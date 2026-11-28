// Lullock — shared constants for the whole session.
// One slow puzzle, one gentle dim, one quiet ending. Nothing here hurries.

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 640;

export const SHOT_SEED = 20261129;

// How many drifting motes the ring must gather before the breathing cue.
export const MOTE_COUNT = 7;

// The ring turns slowly on purpose: a tired hand should never chase it.
export const MAX_TURN_SPEED = 0.55; // radians per second
export const TURN_ACCEL = 1.6; // radians per second squared
export const DRAG_TURN = 0.004; // radians per pixel of drag
export const TURN_FRICTION = 1.4; // per second, eases the ring to rest

// A mote settles when a slot drifts within this angle of it.
export const SETTLE_ARC = 0.16; // radians

// The scene dims as motes settle, then dims a little more while breathing.
export const DIM_PER_MOTE = 0.075;
export const DIM_BREATHING = 0.72;
export const DIM_SMOOTH = 0.35; // per second, so light never jumps

// Sound quiets with the light: full at the start, a whisper by the end.
export const VOLUME_START = 0.5;
export const VOLUME_END = 0.14;

// One breath: in for four slow seconds, out for five.
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 5;
export const BREATHS_TO_CLOSE = 3;

// Calm, low-contrast night palette. Readable even at the darkest dim.
export const PALETTE = {
  skyTop: '#2a3358',
  skyBottom: '#12172e',
  ring: '#8fa3d9',
  ringSoft: '#5d6ea8',
  mote: '#ffd9a0',
  moteSettled: '#ffe9c4',
  star: '#cdd7f2',
  text: '#e8ecf7',
  textSoft: '#aab6d8',
  breath: '#bcd0f5',
};
