// Lullock — listening: arrow keys or A / D turn the ring gently,
// dragging the canvas turns it directly. R begins the session again.
// Nothing here is fast; holding a key only ever turns at the ring's own pace.

/** Attach keyboard and pointer controls to the canvas. Returns the live state. */
export function createInput(canvas, onRestart) {
  const state = {
    turn: 0, // -1 (left), 0 (still), 1 (right)
    dragTurn: 0, // radians applied this frame from dragging
  };
  const keys = new Set();

  function recomputeTurn() {
    const left = keys.has('ArrowLeft') || keys.has('a') || keys.has('A');
    const right = keys.has('ArrowRight') || keys.has('d') || keys.has('D');
    state.turn = (right ? 1 : 0) - (left ? 1 : 0);
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'r' || event.key === 'R') {
      onRestart();
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'a' || event.key === 'A' || event.key === 'd' || event.key === 'D') {
      keys.add(event.key);
      recomputeTurn();
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key);
    recomputeTurn();
  });
  window.addEventListener('blur', () => {
    keys.clear();
    recomputeTurn();
  });

  let dragging = false;
  let lastAngle = 0;

  // Dragging turns the ring around its centre: the angle of the pointer
  // around the canvas centre is the angle the ring follows.
  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width) - canvas.width / 2;
    const y = (event.clientY - rect.top) * (canvas.height / rect.height) - canvas.height / 2 + 10;
    return Math.atan2(y, x);
  }

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    // A slow drag follows the hand; a fast flick is softened, never sudden.
    const softened = Math.max(-0.05, Math.min(0.05, delta));
    state.dragTurn += softened;
    lastAngle = angle;
  });
  const endDrag = () => {
    dragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  return state;
}

/** Take this frame's drag rotation and clear it, so it is applied exactly once. */
export function takeDragTurn(state) {
  const turn = state.dragTurn;
  state.dragTurn = 0;
  return turn;
}
