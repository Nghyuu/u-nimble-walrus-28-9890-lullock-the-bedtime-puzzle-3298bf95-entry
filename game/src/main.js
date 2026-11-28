// Lullock — the session's heartbeat: one slow loop that reads the input,
// moves the world, eases the light, quiets the sound, and draws the frame.
// A shot query (?shot=start|play|end) freezes the scene into a screenshot state.

import { CANVAS_HEIGHT, CANVAS_WIDTH, SHOT_SEED } from './config.js';
import { createAudio, ensureAudio, playSettleChime, setQuiet } from './audio.js';
import { createDimmer, updateDimmer } from './dimmer.js';
import { createInput, takeDragTurn } from './input.js';
import { renderFrame } from './render.js';
import { applyShot, shotFromUrl } from './shots.js';
import { createWorld, resetWorld, sessionProgress, targetDim, updateWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const shot = shotFromUrl(window.location.search);
// Live play shuffles the night; a shot pins it down so it can be replayed.
const seed = shot === null ? (Date.now() % 2147483647) : SHOT_SEED;
const world = createWorld(seed);
const dimmer = createDimmer();
const audio = createAudio();
let shotDim = 0;
if (shot !== null) shotDim = applyShot(world, shot);

const input = createInput(canvas, () => {
  resetWorld(world, seed);
  dimmer.level = 0;
  setQuiet(audio, 0);
});
// A shot opens already dimmed, so its first frame is the finished picture.
if (shot !== null) dimmer.level = shotDim;

// First touch wakes the sound; screenshots never need it.
window.addEventListener('pointerdown', () => ensureAudio(audio), { once: true });
window.addEventListener('keydown', () => ensureAudio(audio), { once: true });

let lastTime = performance.now();

/** One frame: advance the world, ease the light, draw. */
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  if (shot === null) {
    updateWorld(world, dt, input.turn, takeDragTurn(input));
    if (world.justSettled >= 0) {
      playSettleChime(audio);
      setQuiet(audio, sessionProgress(world));
    }
  }
  const target = shot === null ? targetDim(world) : shotDim;
  const dim = updateDimmer(dimmer, target, dt);
  renderFrame(ctx, world, dim);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
