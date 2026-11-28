// Lullock — drawing the night: sky, stars, the glowing ring, the drifting motes,
// and the breathing cue. Everything is drawn on one canvas, in soft low-contrast
// colours that stay readable as the dim deepens.

import { CANVAS_HEIGHT, CANVAS_WIDTH, MOTE_COUNT, PALETTE } from './config.js';
import { breathingRadius } from './breathing.js';
import { slotAngles } from './world.js';

const TAU = Math.PI * 2;

/** Stars fixed in the sky, laid out once so they never twinkle nervously. */
const STARS = [];
{
  let seed = 987654321;
  const next = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let v = seed;
    v = Math.imul(v ^ (v >>> 15), v | 1);
    v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < 90; i++) {
    STARS.push({
      x: next() * CANVAS_WIDTH,
      y: next() * CANVAS_HEIGHT,
      r: 0.6 + next() * 1.4,
      a: 0.15 + next() * 0.35,
    });
  }
}

/** Fill the canvas with the night sky gradient, before anything else. */
function drawSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  for (const star of STARS) {
    ctx.globalAlpha = star.a;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** The soft ring the player turns, with seven small slots around it. */
function drawRing(ctx, world) {
  const { cx, cy, ringRadius } = world;
  ctx.save();
  ctx.strokeStyle = PALETTE.ringSoft;
  ctx.lineWidth = 10;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.arc(cx, cy, ringRadius, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = PALETTE.ring;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, ringRadius, 0, TAU);
  ctx.stroke();

  // Slots: small open arcs the motes settle into.
  const slots = slotAngles(world);
  for (const slot of slots) {
    const x = cx + Math.cos(slot) * ringRadius;
    const y = cy + Math.sin(slot) * ringRadius;
    ctx.fillStyle = PALETTE.ring;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.skyBottom;
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** One drifting mote: a warm glow that brightens when it settles. */
function drawMote(ctx, world, mote) {
  const x = world.cx + Math.cos(mote.angle) * mote.radius;
  const y = world.cy + Math.sin(mote.angle) * mote.radius;
  const shimmer = 0.75 + 0.25 * Math.sin(mote.pulse);
  const radius = mote.settled ? 13 : 9 + 2 * Math.sin(mote.pulse);
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 3.2);
  const colour = mote.settled ? PALETTE.moteSettled : PALETTE.mote;
  glow.addColorStop(0, colour);
  glow.addColorStop(1, 'rgba(255, 217, 160, 0)');
  ctx.globalAlpha = (mote.settled ? 0.9 : 0.55) * shimmer;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 3.2, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.45, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** The moon at the ring's centre, slowly waking as motes settle. */
function drawMoon(ctx, world) {
  const glow = 0.35 + 0.65 * (world.settledCount / MOTE_COUNT);
  ctx.save();
  const halo = ctx.createRadialGradient(world.cx, world.cy, 0, world.cx, world.cy, 64);
  halo.addColorStop(0, 'rgba(255, 233, 196, 0.85)');
  halo.addColorStop(1, 'rgba(255, 233, 196, 0)');
  ctx.globalAlpha = glow;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(world.cx, world.cy, 64, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#fff3d9';
  ctx.beginPath();
  ctx.arc(world.cx, world.cy, 26, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Big, calm text. `soft` uses the quieter colour for hints. */
function drawText(ctx, text, x, y, size, soft) {
  ctx.save();
  ctx.fillStyle = soft ? PALETTE.textSoft : PALETTE.text;
  ctx.font = `${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** The puzzle screen: the ring, the motes, and the moon — no text. */
function drawPuzzle(ctx, world) {
  drawSky(ctx);
  drawMoon(ctx, world);
  drawRing(ctx, world);
  for (const mote of world.motes) drawMote(ctx, world, mote);
}

/** The puzzle's words, drawn after the dim so they stay readable as night falls. */
function drawPuzzleText(ctx, world) {
  drawText(ctx, 'Lullock', CANVAS_WIDTH / 2, 52, 44, false);
  drawText(ctx, 'a bedtime puzzle that dims you to sleep', CANVAS_WIDTH / 2, 92, 18, true);
  const settled = world.settledCount;
  const line = settled === 0
    ? 'Turn the ring slowly — arrows, A / D, or drag — and gather the drifting motes'
    : settled < MOTE_COUNT
      ? `${settled} of ${MOTE_COUNT} motes resting · the room grows darker and quieter`
      : 'All motes resting';
  drawText(ctx, line, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 48, 18, true);
  drawText(ctx, 'No score · no timer · nothing to win', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 20, 14, true);
}

/** The closing breathing cue: a circle that swells and shrinks with slow breaths. */
function drawBreathing(ctx, world) {
  drawSky(ctx);
  const radius = breathingRadius(world);
  const { cx, cy } = world;
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.8);
  halo.addColorStop(0, 'rgba(188, 208, 245, 0.35)');
  halo.addColorStop(1, 'rgba(188, 208, 245, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.8, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.breath;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

/** The breathing cue's words, drawn after the dim so they stay readable. */
function drawBreathingText(ctx, world) {
  const word = world.finished
    ? 'Goodnight'
    : world.breathing === 'in'
      ? 'Breathe in…'
      : 'Breathe out…';
  const { cy } = world;
  drawText(ctx, word, CANVAS_WIDTH / 2, cy - breathingRadius(world) - 56, 40, false);
  const sub = world.finished
    ? 'Close your eyes when you are ready · press R to begin again'
    : 'Slow and easy · three breaths, then rest';
  drawText(ctx, sub, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 60, 18, true);
  drawText(ctx, 'Lullock', CANVAS_WIDTH / 2, 52, 30, true);
}

/**
 * Draw one frame. `dim` is 0 (bright opening) to about 0.72 (deepest night);
 * a dark veil is laid over the scene so the light falls smoothly, never in a
 * jump — and the words are drawn after the veil, so they stay readable.
 */
export function renderFrame(ctx, world, dim) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (world.phase === 'breathing') drawBreathing(ctx, world);
  else drawPuzzle(ctx, world);
  if (dim > 0.001) {
    ctx.save();
    ctx.fillStyle = `rgba(6, 8, 18, ${dim.toFixed(3)})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.restore();
  }
  if (world.phase === 'breathing') drawBreathingText(ctx, world);
  else drawPuzzleText(ctx, world);
}
