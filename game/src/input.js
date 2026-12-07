// The Last Order at Warung Senja — v2. Mouse and keyboard, read once per
// frame. Clicks are reported in world coordinates (through the camera), so
// a zoomed shot and normal play hit the same hotspots.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_LABELS = 8;
export const ACTION_RESTART = 16;

export function createInput(canvas, handlers, toWorld) {
  let actions = 0;
  let mouseX = 0;
  let mouseY = 0;
  let dir = 0;
  const keys = new Set();

  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPos(e);
    mouseX = p.x;
    mouseY = p.y;
  });
  canvas.addEventListener('click', (e) => {
    const p = canvasPos(e);
    const w = toWorld(p.x, p.y);
    handlers.onClick(w.x, w.y, p.x, p.y);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space' || e.code === 'Enter') actions |= ACTION_CONFIRM;
    if (e.code === 'Escape') actions |= ACTION_PAUSE;
    if (e.code === 'KeyM') actions |= ACTION_MUTE;
    if (e.code === 'KeyH') actions |= ACTION_LABELS;
    if (e.code === 'KeyR') actions |= ACTION_RESTART;
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    updateDir();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    updateDir();
  });

  function updateDir() {
    const left = keys.has('ArrowLeft') || keys.has('KeyA');
    const right = keys.has('ArrowRight') || keys.has('KeyD');
    dir = (right ? 1 : 0) - (left ? 1 : 0);
  }

  return {
    get mouseX() {
      return mouseX;
    },
    get mouseY() {
      return mouseY;
    },
    direction() {
      return dir;
    },
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
  };
}
