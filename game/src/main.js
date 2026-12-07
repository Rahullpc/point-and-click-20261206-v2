// The Last Order at Warung Senja — v2. Boot and the one loop: input is read
// every frame, the world advances in fixed 1/60 s steps, and the painter
// draws what is there — through a camera that can zoom into a moment.
// Screens: title, play, paused, ending.
//
// ?seed=N fixes the night's stars and steam. ?shot=cover|puzzle|cook|ending
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { W, H, WALK_SPEED, STRIP_Y, PAL, SERIF, SANS, clamp } from './config.js';
import { createState, note, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_ENDING } from './state.js';
import { drawScene, updateAmbience } from './scene.js';
import { drawRaka, drawDarma, drawCat } from './character.js';
import { hotspotAt, nearestHotspot, drawHotspots, drawCursor, screenToWorld, worldToScreen } from './hotspots.js';
import { say, drawDialogue, currentDialogue } from './dialogue.js';
import { drawInventory, slotRects } from './inventory.js';
import { useHotspot } from './puzzles.js';
import { createAudio } from './audio.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE, ACTION_MUTE, ACTION_LABELS, ACTION_RESTART } from './input.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261206;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let state = createState(seed);
const audio = createAudio();
let lastStepSound = 0;

/** Announce a screen change for screen readers and the status line. */
function announce(message) {
  status.textContent = message;
}

/** Start the night: the intro line, Pak Darma's order. */
function startGame() {
  state.screen = SCREEN_PLAY;
  say(state, 'Pak Darma', "One last night, Raka. Cook me your grandmother's three dishes, and I will tell you why I came.");
  announce('Playing. Click a hotspot to walk there and use it. H shows every label.');
}

/** Back to a fresh night, straight into play. */
function restartGame() {
  // __game.state is a getter over this same binding, so the new state is
  // visible to the play-test hook without any assignment here.
  state = createState(seed);
  startGame();
}

/** Raka walks toward his target; on arrival he does the job he came for. */
function updatePlayer(dt) {
  const p = state.player;
  const dir = p.targetX - p.x;
  if (Math.abs(dir) > 4) {
    const step = Math.sign(dir) * WALK_SPEED * dt;
    p.x += Math.abs(step) > Math.abs(dir) ? dir : step;
    p.facing = dir > 0 ? 1 : -1;
    p.walking = true;
    p.step += dt;
    if (state.time - lastStepSound > 0.34) {
      lastStepSound = state.time;
      audio.step();
    }
  } else {
    p.x = p.targetX;
    p.walking = false;
    if (state.pendingHotspot) {
      const h = state.pendingHotspot;
      state.pendingHotspot = null;
      useHotspot(state, h, audio);
    }
  }
}

/** Ease the camera toward its target (instant in shot mode). */
function updateCamera(dt) {
  const c = state.camera;
  const k = Math.min(1, dt * 3.5);
  c.cx += (c.tx - c.cx) * k;
  c.cy += (c.ty - c.cy) * k;
  c.s += (c.ts - c.s) * k;
}

/** One fixed step of the world. */
function step(dt) {
  state.time += dt;
  updateAmbience(state, dt);
  updateCamera(dt);
  if (state.screen === SCREEN_PLAY) {
    updatePlayer(dt);
    // The ending begins a few seconds after the secret dish is served.
    if (state.pendingEnding && state.time >= state.endingAt) {
      state.pendingEnding = false;
      state.screen = SCREEN_ENDING;
      audio.chime();
      announce('Ending. Warung Senja lives on.');
    }
  }
  currentDialogue(state);
}

/** Paint everything: the world through the camera, then screen-space UI. */
function draw() {
  ctx.clearRect(0, 0, W, H);
  const c = state.camera;
  ctx.save();
  ctx.translate(640, 360);
  ctx.scale(c.s, c.s);
  ctx.translate(-c.cx, -c.cy);
  drawScene(ctx, state);
  if (state.room === 'warung') {
    drawCat(ctx, state, state.time);
    if (state.screen === SCREEN_ENDING) {
      drawDarma(ctx, state, state.time, 1.45, 1100, 600);
    } else {
      drawDarma(ctx, state, state.time, 1);
    }
  }
  if (state.screen === SCREEN_ENDING) {
    drawRaka(ctx, state.player, state.time, 1.35);
  } else if (state.screen !== SCREEN_TITLE) {
    drawRaka(ctx, state.player, state.time, 1);
  }
  if (state.screen === SCREEN_PLAY) drawHotspots(ctx, state);
  ctx.restore();

  // Screen-space UI: dialogue, inventory, screens, cursor.
  if (state.screen !== SCREEN_ENDING) drawDialogue(ctx, state);
  if (state.screen !== SCREEN_TITLE) drawInventory(ctx, state);
  if (state.screen === SCREEN_TITLE) drawTitle();
  else if (state.screen === SCREEN_PAUSED) drawPaused();
  else if (state.screen === SCREEN_ENDING) drawEnding();
  if (!shot && state.screen === SCREEN_PLAY) drawCursor(ctx, state, input.mouseX, input.mouseY);
}

function drawTitle() {
  ctx.save();
  ctx.fillStyle = 'rgba(8,14,18,0.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('The Last Order', W / 2, 236);
  ctx.fillStyle = '#f3e2c2';
  ctx.font = 'italic 32px Georgia, serif';
  ctx.fillText('at Warung Senja', W / 2, 284);
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 180, 312);
  ctx.lineTo(W / 2 + 180, 312);
  ctx.stroke();
  ctx.fillStyle = '#d9c9a8';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('One last night before the warung closes forever.', W / 2, 348);
  ctx.fillText('Cook Nenek’s four dishes for the mysterious Pak Darma —', W / 2, 374);
  ctx.fillText('and learn why he really came.', W / 2, 400);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— Click to begin —', W / 2, 452);
  ctx.fillStyle = '#8aa8a0';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Click a hotspot to walk & use it · Arrows / A D to walk · Space to use · H labels · M mute · R restart', W / 2, 502);
  ctx.restore();
}

function drawPaused() {
  ctx.save();
  ctx.fillStyle = 'rgba(8,14,18,0.66)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3e2c2';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('Paused — Istirahat', W / 2, 330);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#d9c9a8';
  ctx.fillText('Esc or Space to keep cooking · M to mute · R to start the night over', W / 2, 372);
  ctx.restore();
}

function drawEnding() {
  ctx.save();
  // Warm golden wash over the warung: the night turns kind.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(60,30,8,0.45)');
  g.addColorStop(1, 'rgba(20,10,4,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // A soft band behind the words so they read over the lamplight.
  ctx.fillStyle = 'rgba(12,7,3,0.55)';
  ctx.fillRect(0, 66, W, 296);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('Warung Senja Lives On', W / 2, 128);
  ctx.fillStyle = '#f3e2c2';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('“Forty years ago, your grandmother served me this same meal —', W / 2, 178);
  ctx.fillText('and I gave her first star. Tonight, I write about Warung Senja again.”', W / 2, 206);
  ctx.fillText('— Pak Darma, retired food critic', W / 2, 238);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#d9c9a8';
  ctx.fillText('Word spreads. The lanterns stay lit. The last order was only the beginning.', W / 2, 282);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('THE END — Terima kasih sudah bermain', W / 2, 326);
  ctx.fillStyle = '#8aa8a0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Press R to cook the night again', W / 2, 352);
  ctx.restore();
}

/** What a click does depends on where it lands: title, dialogue, inventory, hotspot, or floor. */
function onClick(wx, wy, sx, sy) {
  audio.ensure();
  if (state.screen === SCREEN_TITLE) {
    startGame();
    return;
  }
  if (state.screen === SCREEN_ENDING) return;
  if (state.screen === SCREEN_PAUSED) {
    state.screen = SCREEN_PLAY;
    announce('Playing.');
    return;
  }
  // A tap on the dialogue bar just dismisses the line.
  if (state.dialogue && sx >= 90 && sx <= 1190 && sy >= 548 && sy <= 644) {
    state.dialogue = null;
    return;
  }
  // Inventory slots select (or deselect) an object.
  for (const slot of slotRects(state)) {
    if (sx >= slot.x && sx <= slot.x + slot.w && sy >= slot.y && sy <= slot.y + slot.h) {
      state.selected = state.selected === slot.id ? null : slot.id;
      audio.click();
      return;
    }
  }
  const h = hotspotAt(state, wx, wy);
  if (h) {
    state.pendingHotspot = h;
    state.player.targetX = clamp(h.walkX, 60, 1220);
    return;
  }
  // Bare floor: just walk there.
  if (sy > 540 && sy < 650) {
    state.pendingHotspot = null;
    state.player.targetX = clamp(wx, 60, 1220);
  }
}

const input = createInput(
  canvas,
  { onClick },
  (sx, sy) => screenToWorld(state, sx, sy),
);

/** Keyboard actions, read once per frame. */
function handleActions() {
  const actions = input.takeActions();
  if (actions & ACTION_MUTE) {
    audio.setMuted(!audio.muted);
    state.muted = audio.muted;
    announce(audio.muted ? 'Muted.' : 'Sound on.');
  }
  if (actions & ACTION_LABELS) {
    state.labels = !state.labels;
  }
  if (actions & ACTION_PAUSE) {
    if (state.screen === SCREEN_PLAY) {
      state.screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (state.screen === SCREEN_PAUSED) {
      state.screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }
  if (actions & ACTION_RESTART) {
    if (state.screen === SCREEN_ENDING || state.screen === SCREEN_PAUSED) restartGame();
  }
  if (actions & ACTION_CONFIRM) {
    if (state.screen === SCREEN_TITLE) startGame();
    else if (state.screen === SCREEN_PAUSED) {
      state.screen = SCREEN_PLAY;
      announce('Playing.');
    } else if (state.screen === SCREEN_PLAY) {
      const h = nearestHotspot(state);
      if (h) {
        state.pendingHotspot = h;
        state.player.targetX = clamp(h.walkX, 60, 1220);
      }
    }
  }
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    // Arrow keys steer Raka directly, cancelling any walk-to job.
    const dir = input.direction();
    if (dir !== 0 && state.screen === SCREEN_PLAY) {
      state.pendingHotspot = null;
      state.player.targetX = clamp(state.player.x + dir * WALK_SPEED * STEP * 3, 60, 1220);
    }
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    // Hover follows the mouse even between frames.
    state.mouse = { x: input.mouseX, y: input.mouseY };
    const w = screenToWorld(state, input.mouseX, input.mouseY);
    state.hover = state.screen === SCREEN_PLAY && input.mouseY < STRIP_Y ? hotspotAt(state, w.x, w.y) : null;
    draw();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === SCREEN_PLAY) {
      state.screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });
  announce('The Last Order at Warung Senja. Click to begin.');
  requestAnimationFrame(frame);
}

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    // Let a little time pass so steam and glow settle into the frame.
    state.time += 0.6;
    updateAmbience(state, 0.6);
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// The play-test hook: the real state, live, for the verification script.
window.__game = {
  get state() {
    return state;
  },
  get screen() {
    return state.screen;
  },
};

if (shot) runShot(shot);
else runGame();
