// The Last Order at Warung Senja — v2. Hotspots: what can be touched, in
// each room. By default the scene is clean — only four small golden dots
// mark the spots that matter most. Hover shows one tooltip; H shows every
// label; the cursor itself changes shape for look, use, talk and doors.
import { W, H, ROOM_FRONT, ROOM_BACK, PAL, SERIF, SANS } from './config.js';

// kind: look | use | talk | door. marker: one of the four dots on a clean scene.
const FRONT = [
  { id: 'door', room: ROOM_FRONT, x: 8, y: 300, w: 78, h: 260, walkX: 70, kind: 'door', verb: 'Go to', label: 'Pintu Dapur', ly: 440 },
  { id: 'menu', room: ROOM_FRONT, x: 118, y: 128, w: 208, h: 196, walkX: 222, kind: 'look', verb: 'Look at', label: 'Papan Menu' },
  { id: 'cooler', room: ROOM_FRONT, x: 140, y: 486, w: 116, h: 76, walkX: 198, kind: 'use', verb: 'Use', label: 'Cooler — Ikan' },
  { id: 'ricesack', room: ROOM_FRONT, x: 336, y: 506, w: 104, h: 58, walkX: 388, kind: 'use', verb: 'Use', label: 'Karung Beras' },
  { id: 'spicejars', room: ROOM_FRONT, x: 180, y: 402, w: 160, h: 64, walkX: 260, kind: 'use', verb: 'Use', label: 'Toples Bumbu' },
  { id: 'stove', room: ROOM_FRONT, x: 396, y: 388, w: 180, h: 84, walkX: 484, kind: 'use', verb: 'Use', label: 'Kompor & Wajan', marker: true },
  { id: 'kettle', room: ROOM_FRONT, x: 584, y: 396, w: 120, h: 76, walkX: 644, kind: 'use', verb: 'Use', label: 'Ketel — Brass Kettle', marker: true, ly: 482 },
  { id: 'radio', room: ROOM_FRONT, x: 706, y: 386, w: 100, h: 86, walkX: 756, kind: 'use', verb: 'Use', label: 'Radio Tua' },
  { id: 'filter', room: ROOM_FRONT, x: 810, y: 404, w: 64, h: 68, walkX: 842, kind: 'use', verb: 'Use', label: 'Penyaring Kopi', ly: 482 },
  { id: 'wayang', room: ROOM_FRONT, x: 620, y: 150, w: 90, h: 240, walkX: 660, kind: 'use', verb: 'Use', label: 'Wayang Kulit' },
  { id: 'recipebox', room: ROOM_FRONT, x: 792, y: 168, w: 128, h: 84, walkX: 856, kind: 'use', verb: 'Use', label: 'Kotak Resep Nenek' },
  { id: 'darma', room: ROOM_FRONT, x: 900, y: 360, w: 200, h: 240, walkX: 950, kind: 'talk', verb: 'Talk to', label: 'Pak Darma', marker: true },
  { id: 'sugarsack', room: ROOM_FRONT, x: 1124, y: 506, w: 116, h: 58, walkX: 1180, kind: 'use', verb: 'Use', label: 'Karung Gula & Mimi', marker: true },
];

const BACK = [
  { id: 'doorback', room: ROOM_BACK, x: 1194, y: 300, w: 78, h: 260, walkX: 1220, kind: 'door', verb: 'Go to', label: 'Kembali ke Warung' },
  { id: 'spices', room: ROOM_BACK, x: 120, y: 140, w: 250, h: 165, walkX: 245, kind: 'use', verb: 'Use', label: 'Rak Rempah' },
  { id: 'tungku', room: ROOM_BACK, x: 300, y: 420, w: 200, h: 140, walkX: 400, kind: 'use', verb: 'Use', label: 'Tungku Api', marker: true },
  { id: 'mortar', room: ROOM_BACK, x: 560, y: 460, w: 120, h: 100, walkX: 615, kind: 'use', verb: 'Use', label: 'Lesung & Alu' },
  { id: 'eggs', room: ROOM_BACK, x: 706, y: 424, w: 110, h: 60, walkX: 760, kind: 'use', verb: 'Use', label: 'Keranjang Telur', marker: true },
  { id: 'noodles', room: ROOM_BACK, x: 842, y: 424, w: 110, h: 60, walkX: 890, kind: 'use', verb: 'Use', label: 'Keranjang Mie', marker: true },
  { id: 'waterjar', room: ROOM_BACK, x: 1000, y: 390, w: 120, h: 170, walkX: 1060, kind: 'use', verb: 'Use', label: 'Tempayan Air' },
];

export function hotspotsFor(room) {
  return room === ROOM_BACK ? BACK : FRONT;
}

/** World point (wx, wy) of a screen point, through the camera. */
export function screenToWorld(state, sx, sy) {
  const c = state.camera;
  return { x: (sx - 640) / c.s + c.cx, y: (sy - 360) / c.s + c.cy };
}

/** Screen point of a world point, through the camera. */
export function worldToScreen(state, wx, wy) {
  const c = state.camera;
  return { x: (wx - c.cx) * c.s + 640, y: (wy - c.cy) * c.s + 360 };
}

/** The hotspot under a world point, in the current room (or null). */
export function hotspotAt(state, wx, wy) {
  for (const h of hotspotsFor(state.room)) {
    if (wx >= h.x && wx <= h.x + h.w && wy >= h.y && wy <= h.y + h.h) return h;
  }
  return null;
}

/** The hotspot nearest Raka, for Space / Enter. */
export function nearestHotspot(state) {
  let best = null;
  let bestD = Infinity;
  for (const h of hotspotsFor(state.room)) {
    const cx = h.x + h.w / 2;
    const d = Math.abs(cx - state.player.x);
    if (d < bestD) {
      bestD = d;
      best = h;
    }
  }
  return best;
}

/** Glow ring around the hovered hotspot (world space) + markers + labels. */
export function drawHotspots(ctx, state) {
  const list = hotspotsFor(state.room);
  // Soft golden dots on the four key spots, when labels are off.
  if (!state.labels) {
    for (const h of list) {
      if (!h.marker) continue;
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      const pulse = 0.55 + 0.45 * Math.sin(state.time * 2.4 + h.x);
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.4 * pulse;
      ctx.strokeStyle = PAL.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 10 + 4 * pulse, 0, 6.2832);
      ctx.stroke();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = PAL.gold;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, 6.2832);
      ctx.fill();
      ctx.restore();
    }
  }
  // Hover glow around the whole hotspot.
  if (state.hover) {
    const h = state.hover;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,217,138,0.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -state.time * 18;
    ctx.beginPath();
    ctx.moveTo(h.x + 8, h.y);
    ctx.lineTo(h.x + h.w - 8, h.y);
    ctx.quadraticCurveTo(h.x + h.w, h.y, h.x + h.w, h.y + 8);
    ctx.lineTo(h.x + h.w, h.y + h.h - 8);
    ctx.quadraticCurveTo(h.x + h.w, h.y + h.h, h.x + h.w - 8, h.y + h.h);
    ctx.lineTo(h.x + 8, h.y + h.h);
    ctx.quadraticCurveTo(h.x, h.y + h.h, h.x, h.y + h.h - 8);
    ctx.lineTo(h.x, h.y + 8);
    ctx.quadraticCurveTo(h.x, h.y, h.x + 8, h.y);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
  // Every label, in screen space, at its hand-placed anchor so neighbours
  // never collide (uniform top offset, with ly overrides for the cluster).
  if (state.labels) {
    list.forEach((h) => {
      const p = worldToScreen(state, h.x + h.w / 2, h.ly ?? h.y - 12);
      drawLabelPill(ctx, `${h.verb} — ${h.label}`, p.x, p.y);
    });
  }
  // The hovered hotspot's own tooltip, by the cursor — hidden while the
  // full label tour is on, so a hotspot is never named twice.
  if (state.hover && state.mouse && !state.labels) {
    const h = state.hover;
    drawLabelPill(ctx, `${h.verb} — ${h.label}`, state.mouse.x + 14, state.mouse.y - 18);
  }
}

function drawLabelPill(ctx, text, cx, cy) {
  ctx.save();
  ctx.font = `bold 13px ${SANS}`;
  const w = ctx.measureText(text).width + 22;
  const x = Math.max(8, Math.min(W - w - 8, cx - w / 2));
  const y = Math.max(8, Math.min(H - 30, cy));
  ctx.fillStyle = 'rgba(12,8,4,0.92)';
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 9, y);
  ctx.lineTo(x + w - 9, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 9);
  ctx.lineTo(x + w, y + 13);
  ctx.quadraticCurveTo(x + w, y + 22, x + w - 9, y + 22);
  ctx.lineTo(x + 9, y + 22);
  ctx.quadraticCurveTo(x, y + 22, x, y + 13);
  ctx.quadraticCurveTo(x, y, x + 9, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.gold;
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 15);
  ctx.restore();
}

/** The custom cursor: an arrow, eye, hand, speech bubble or door arrow. */
export function drawCursor(ctx, state, mx, my) {
  const h = state.hover;
  const kind = h ? h.kind : 'walk';
  ctx.save();
  ctx.translate(mx, my);
  ctx.fillStyle = '#f3e2c2';
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 1.6;
  if (kind === 'look') {
    // An eye.
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 7, 0, 0, 6.2832);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2a1a0e';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, 6.2832);
    ctx.fill();
  } else if (kind === 'talk') {
    // A speech bubble.
    ctx.beginPath();
    ctx.ellipse(0, -2, 13, 10, 0, 0, 6.2832);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.lineTo(-10, 14);
    ctx.lineTo(-1, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a1a0e';
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.arc(dx, -2, 1.8, 0, 6.2832);
      ctx.fill();
    }
  } else if (kind === 'door') {
    // A right arrow.
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.lineTo(4, -6);
    ctx.lineTo(4, -12);
    ctx.lineTo(14, 0);
    ctx.lineTo(4, 12);
    ctx.lineTo(4, 6);
    ctx.lineTo(-10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'use') {
    // A pointing hand.
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 2);
    ctx.lineTo(8, -4);
    ctx.lineTo(8, 8);
    ctx.quadraticCurveTo(8, 12, 2, 12);
    ctx.lineTo(-6, 12);
    ctx.quadraticCurveTo(-12, 12, -12, 6);
    ctx.lineTo(-12, -2);
    ctx.quadraticCurveTo(-12, -8, -7, -8);
    ctx.lineTo(-4, -8);
    ctx.lineTo(-4, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // A plain arrow, with a little walk hint.
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 16);
    ctx.lineTo(4, 12);
    ctx.lineTo(8, 18);
    ctx.lineTo(11, 16);
    ctx.lineTo(7, 10);
    ctx.lineTo(12, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
