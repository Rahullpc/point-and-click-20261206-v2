// The Last Order at Warung Senja — v2. The painter: two rooms, one night.
// The front warung is an open-air stall under a starry sky — string lights,
// a hanging lamp, a chalk menu, wayang, spice jars, a steaming wok — and the
// back kitchen (dapur) glows warm around a clay tungku stove. All art is
// drawn in code: wood grain, tile grout, moonlight and lamp glow included.
import { W, H, FLOOR_TOP, PAL, SERIF, SANS, clamp } from './config.js';
import { ROOM_FRONT, ROOM_BACK } from './config.js';

/** Paint the current room, in depth order: sky, walls, furniture, props. */
export function drawScene(ctx, state) {
  if (state.room === ROOM_BACK) drawDapur(ctx, state);
  else drawWarung(ctx, state);
  drawFireflies(ctx, state);
}

/** Advance the living bits: steam, embers, the wayang's swing, the cat's nap. */
export function updateAmbience(state, dt) {
  const f = state.flags;
  // Steam above the wok when the stove is lit, and a thin wisp off the kettle.
  if (f.stoveLit && state.room === ROOM_FRONT && Math.random() < dt * 14) {
    state.steam.push({ x: 470 + (Math.random() - 0.5) * 90, y: 400, r: 4 + Math.random() * 4, age: 0, life: 2.2 + Math.random(), seed: Math.random() * 10 });
  }
  if (state.room === ROOM_FRONT && Math.random() < dt * 3) {
    state.steam.push({ x: 640 + (Math.random() - 0.5) * 30, y: 395, r: 3 + Math.random() * 3, age: 0, life: 1.8, seed: Math.random() * 10 });
  }
  if (state.tungkuLit && state.room === ROOM_BACK && Math.random() < dt * 20) {
    state.embers.push({ x: 380 + (Math.random() - 0.5) * 120, y: 430, r: 1.5 + Math.random() * 2.5, age: 0, life: 1.1 + Math.random() * 0.8, seed: Math.random() * 10 });
    state.steam.push({ x: 400 + (Math.random() - 0.5) * 60, y: 400, r: 4 + Math.random() * 4, age: 0, life: 2, seed: Math.random() * 10 });
  }
  for (const p of state.steam) {
    p.age += dt;
    p.y -= 26 * dt;
    p.x += Math.sin((p.age + p.seed) * 2.2) * 12 * dt;
  }
  state.steam = state.steam.filter((p) => p.age < p.life);
  for (const p of state.embers) {
    p.age += dt;
    p.y -= 60 * dt;
    p.x += Math.sin((p.age + p.seed) * 5) * 18 * dt;
  }
  state.embers = state.embers.filter((p) => p.age < p.life);
  if (state.fireflies.length < 14 && Math.random() < dt * 2) {
    state.fireflies.push({ x: 60 + Math.random() * 1160, y: 60 + Math.random() * 220, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.8 });
  }
  for (const f2 of state.fireflies) {
    f2.x += Math.sin(state.time * f2.sp + f2.ph) * 10 * dt;
    f2.y += Math.cos(state.time * f2.sp * 0.7 + f2.ph) * 7 * dt;
  }
  // The wayang's swing settles slowly after a touch.
  if (state.wayangSwing > 0) {
    state.wayangSwing = Math.max(0, state.wayangSwing - dt * 0.45);
    state.wayangAngle = Math.sin(state.time * 3.2) * 0.35 * state.wayangSwing;
  }
  state.cat.nap += dt;
}

// ---------- shared helpers ----------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plankWall(ctx, x, y, w, h, base, dark, n) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  for (let i = 1; i < n; i += 1) {
    const yy = y + (h / n) * i;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
  }
}

function tileWall(ctx, x, y, w, h) {
  ctx.fillStyle = PAL.tile;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PAL.tileDark;
  ctx.lineWidth = 1;
  const tw = 64;
  const th = 46;
  for (let xx = x; xx <= x + w; xx += tw) {
    ctx.beginPath();
    ctx.moveTo(xx, y);
    ctx.lineTo(xx, y + h);
    ctx.stroke();
  }
  for (let yy = y; yy <= y + h; yy += th) {
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
  }
  // A few tiles catch the lamp light.
  ctx.fillStyle = 'rgba(255,214,138,0.06)';
  for (let i = 0; i < 8; i += 1) {
    ctx.fillRect(x + 90 + i * 150, y + 12 + (i % 2) * 50, 60, 42);
  }
}

function nightSky(ctx, state, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, PAL.nightTop);
  g.addColorStop(0.7, PAL.nightMid);
  g.addColorStop(1, PAL.nightLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, W, y1 - y0);
  for (const s of state.stars) {
    if (s.y > y1) continue;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 0.7 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.2832);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, big and low over the rooftops.
  ctx.save();
  ctx.shadowColor = 'rgba(246,227,172,0.9)';
  ctx.shadowBlur = 46;
  ctx.fillStyle = PAL.moon;
  ctx.beginPath();
  ctx.arc(1115, 92, 46, 0, 6.2832);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(190,170,120,0.55)';
  ctx.beginPath();
  ctx.arc(1100, 80, 9, 0, 6.2832);
  ctx.arc(1130, 104, 6, 0, 6.2832);
  ctx.arc(1118, 70, 5, 0, 6.2832);
  ctx.fill();
  // Distant rooftops and a minaret, silhouetted.
  ctx.fillStyle = '#0a1c28';
  ctx.beginPath();
  ctx.moveTo(0, y1);
  ctx.lineTo(0, 262);
  ctx.lineTo(90, 238);
  ctx.lineTo(180, 262);
  ctx.lineTo(180, 250);
  ctx.lineTo(200, 250);
  ctx.lineTo(200, 262);
  ctx.lineTo(420, 262);
  ctx.lineTo(470, 240);
  ctx.lineTo(520, 262);
  ctx.lineTo(900, 262);
  ctx.lineTo(960, 246);
  ctx.lineTo(1020, 262);
  ctx.lineTo(1280, 262);
  ctx.lineTo(1280, y1);
  ctx.closePath();
  ctx.fill();
  // One lit window far away.
  ctx.fillStyle = 'rgba(255,200,110,0.85)';
  ctx.fillRect(232, 246, 10, 12);
  ctx.fillRect(946, 250, 8, 10);
}

function stringLights(ctx, state, y0, sag, n, x0, x1) {
  ctx.strokeStyle = '#1c120a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag, x1, y0);
  ctx.stroke();
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + sag * 2 * t * (1 - t) * 2 - sag * 0;
    const yy = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag) + t * t * y0;
    const glow = 0.55 + 0.45 * Math.sin(state.time * 2 + i * 1.7);
    ctx.save();
    ctx.shadowColor = 'rgba(255,190,90,0.95)';
    ctx.shadowBlur = 12 * glow;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(x, yy + 7, 4.5, 0, 6.2832);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#7a4a1a';
    ctx.fillRect(x - 1.5, yy + 1, 3, 6);
  }
}

function hangingLamp(ctx, state, x, yTop, len, big) {
  const r = big ? 34 : 24;
  const y = yTop + len;
  ctx.strokeStyle = '#1c120a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, yTop);
  ctx.lineTo(x, y - r);
  ctx.stroke();
  const flick = 0.85 + 0.15 * Math.sin(state.time * 5 + x);
  const g = ctx.createRadialGradient(x, y, 4, x, y, big ? 170 : 120);
  g.addColorStop(0, `rgba(255,200,110,${0.5 * flick})`);
  g.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, big ? 170 : 120, 0, 6.2832);
  ctx.fill();
  ctx.save();
  ctx.shadowColor = 'rgba(255,180,80,0.9)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#ffcf7d';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.62, r, 0, 0, 6.2832);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.34, r * 0.62, 0, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#8a5a20';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.62, r, 0, 0, 6.2832);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - r * 0.62, y);
  ctx.lineTo(x + r * 0.62, y);
  ctx.stroke();
}

function woodGrain(ctx, state, x, y, w, h) {
  ctx.strokeStyle = 'rgba(30,16,6,0.35)';
  ctx.lineWidth = 1;
  for (const g of state.grain) {
    if (g.x < x || g.x > x + w || g.y < y || g.y > y + h) continue;
    ctx.globalAlpha = g.a;
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    ctx.quadraticCurveTo(g.x + g.w / 2, g.y + 3, g.x + g.w, g.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawFireflies(ctx, state) {
  for (const f of state.fireflies) {
    const a = 0.25 + 0.6 * Math.abs(Math.sin(state.time * 1.4 + f.ph));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#d8f79a';
    ctx.beginPath();
    ctx.arc(f.x, f.y, 2.2, 0, 6.2832);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawSteam(ctx, state) {
  for (const p of state.steam) {
    const t = p.age / p.life;
    ctx.globalAlpha = 0.34 * (1 - t);
    ctx.fillStyle = '#e8f2ee';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * (1 + t * 1.6), 0, 6.2832);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawEmbers(ctx, state) {
  for (const p of state.embers) {
    const t = p.age / p.life;
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = t < 0.5 ? '#ffd23e' : '#ff7a2f';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, 6.2832);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------- the front warung ----------

function drawWarung(ctx, state) {
  const f = state.flags;
  // Open sky above the stall.
  nightSky(ctx, state, 0, 300);
  // Roof beam and posts.
  ctx.fillStyle = '#241407';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = '#33200f';
  ctx.fillRect(0, 58, W, 10);
  for (const px of [100, 640, 1234]) {
    ctx.fillStyle = PAL.woodDark;
    ctx.fillRect(px - 14, 58, 28, 502);
    ctx.fillStyle = 'rgba(255,200,120,0.08)';
    ctx.fillRect(px - 14, 58, 5, 502);
  }
  // Back wall: wood above, tile below.
  plankWall(ctx, 0, 300, W, 122, PAL.wood, '#2c1a0c', 4);
  tileWall(ctx, 0, 422, W, 138);
  woodGrain(ctx, state, 0, 300, W, 260);

  // String lights across the open front.
  stringLights(ctx, state, 66, 46, 16, 60, 1220);
  stringLights(ctx, state, 92, 34, 12, 180, 1100);
  // Hanging lamps.
  hangingLamp(ctx, state, 640, 58, 96, true);
  hangingLamp(ctx, state, 205, 58, 70, false);
  hangingLamp(ctx, state, 1060, 58, 78, false);

  drawMenuBoard(ctx, state);
  drawShelf(ctx, state);
  drawWayang(ctx, state);
  drawDoor(ctx, 8, 300, 78, 260, 'DAPUR', '→');
  drawCounter(ctx, state);
  drawFloorProps(ctx, state);
  drawSteam(ctx, state);

  // Warm lamp wash over the whole room.
  const wash = ctx.createRadialGradient(640, 200, 60, 640, 330, 620);
  wash.addColorStop(0, 'rgba(255,190,100,0.10)');
  wash.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, 660);
}

function drawMenuBoard(ctx, state) {
  const x = 118;
  const y = 128;
  const w = 208;
  const h = 196;
  ctx.fillStyle = '#2c1a0c';
  roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  roundRect(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 2;
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 3);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.gold;
  ctx.font = `bold 26px ${SERIF}`;
  ctx.fillText('MENU', x + w / 2, y + 38);
  ctx.fillStyle = PAL.cream;
  ctx.font = `italic 14px ${SERIF}`;
  ctx.fillText('MALAM TERAKHIR', x + w / 2, y + 60);
  ctx.strokeStyle = '#c99327';
  ctx.beginPath();
  ctx.moveTo(x + 24, y + 72);
  ctx.lineTo(x + w - 24, y + 72);
  ctx.stroke();
  const dishes = [
    ['Es Teh Manis', state.flags.servedTea],
    ['Mie Goreng', state.flags.servedMie],
    ['Kopi Tubruk', state.flags.servedKopi],
    ['Nasi Goreng Senja', state.flags.servedNasi],
  ];
  ctx.font = `17px ${SERIF}`;
  ctx.textAlign = 'left';
  dishes.forEach(([name, served], i) => {
    const yy = y + 102 + i * 24;
    const secret = i === 3 && !state.flags.secretRevealed;
    ctx.fillStyle = served ? '#7fae7a' : PAL.cream;
    ctx.fillText(secret ? '•  ???' : `•  ${name}`, x + 20, yy);
    if (served) {
      ctx.fillStyle = '#7fae7a';
      ctx.fillText('✓', x + w - 30, yy);
    }
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9a86a';
  ctx.font = `italic 13px ${SERIF}`;
  ctx.fillText('— ala Nenek —', x + w / 2, y + h - 8);
}

function drawShelf(ctx, state) {
  // High shelf with the recipe box and tea jars.
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(758, 252, 430, 14);
  ctx.fillStyle = PAL.woodLight;
  ctx.fillRect(758, 252, 430, 4);
  // Recipe box.
  const bx = 792;
  const by = 168;
  ctx.fillStyle = '#4a2c14';
  roundRect(ctx, bx, by, 128, 84, 6);
  ctx.fill();
  ctx.fillStyle = '#5f3a1c';
  roundRect(ctx, bx + 6, by + 6, 116, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#c99327';
  ctx.beginPath();
  ctx.arc(bx + 64, by + 52, 11, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#2c1a0c';
  ctx.beginPath();
  ctx.arc(bx + 64, by + 52, 5, 0, 6.2832);
  ctx.fill();
  if (state.flags.boxOpen) {
    ctx.fillStyle = '#f3e2c2';
    ctx.fillRect(bx + 14, by + 66, 100, 12);
    ctx.fillStyle = '#2a1a0e';
    ctx.font = `10px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('RESEP NENEK', bx + 64, by + 75);
  }
  ctx.fillStyle = PAL.cream;
  ctx.font = `italic 13px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('Resep Nenek', bx + 64, 282);
  // Tea and coffee jars.
  const jars = [
    [950, '#c98a2e', 'TEH'],
    [1010, '#6b4423', 'KOPI'],
    [1070, '#b8452f', 'CABAI'],
  ];
  for (const [jx, col, label] of jars) {
    ctx.fillStyle = 'rgba(240,220,180,0.28)';
    roundRect(ctx, jx, 196, 44, 56, 5);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.fillRect(jx + 4, 214, 36, 34);
    ctx.fillStyle = '#8a5f36';
    ctx.fillRect(jx - 2, 190, 48, 10);
    ctx.fillStyle = '#2a1a0e';
    ctx.font = `bold 9px ${SANS}`;
    ctx.fillText(label, jx + 22, 234);
  }
  // A small basket of limes under the shelf.
  ctx.fillStyle = '#8a5f36';
  ctx.beginPath();
  ctx.ellipse(1140, 250, 34, 12, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#7fae5a';
  for (const [lx, ly] of [[1122, 242], [1136, 236], [1150, 242], [1144, 246]]) {
    ctx.beginPath();
    ctx.arc(lx, ly, 7, 0, 6.2832);
    ctx.fill();
  }
}

function drawWayang(ctx, state) {
  const x = 655;
  const yTop = 150;
  ctx.save();
  ctx.translate(x, yTop);
  ctx.rotate(state.wayangAngle);
  ctx.strokeStyle = '#1c120a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 26);
  ctx.stroke();
  // The puppet: dark leather silhouette with gold piercings.
  ctx.fillStyle = '#241407';
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.quadraticCurveTo(34, 60, 26, 130);
  ctx.quadraticCurveTo(20, 190, 4, 224);
  ctx.quadraticCurveTo(-12, 190, -18, 130);
  ctx.quadraticCurveTo(-26, 60, 0, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.arc(0, 52, 12, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#241407';
  ctx.beginPath();
  ctx.arc(0, 52, 6, 0, 6.2832);
  ctx.fill();
  // Headdress spike.
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.moveTo(-6, 30);
  ctx.lineTo(0, -2);
  ctx.lineTo(8, 30);
  ctx.closePath();
  ctx.fill();
  // Pierced dots down the body.
  ctx.fillStyle = '#ffd98a';
  for (const [dx, dy] of [[-8, 100], [8, 100], [0, 120], [-8, 142], [8, 142], [0, 162]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.5, 0, 6.2832);
    ctx.fill();
  }
  ctx.restore();
  // The key glints behind the puppet once it has swung.
  if (state.flags.wayangSwung && !state.flags.keyTaken) {
    const kx = x + 34;
    const ky = 300 + Math.sin(state.time * 2) * 3;
    ctx.save();
    ctx.shadowColor = 'rgba(255,220,120,0.9)';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(kx, ky, 7, 0, 6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(kx, ky + 7);
    ctx.lineTo(kx, ky + 26);
    ctx.moveTo(kx, ky + 20);
    ctx.lineTo(kx + 7, ky + 20);
    ctx.moveTo(kx, ky + 26);
    ctx.lineTo(kx + 7, ky + 26);
    ctx.stroke();
    ctx.restore();
  }
}

function drawDoor(ctx, x, y, w, h, label, arrow) {
  ctx.fillStyle = '#2c1a0c';
  roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 8);
  ctx.fill();
  ctx.fillStyle = '#4a2f18';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = '#241407';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x, y + (h / 4) * i);
    ctx.lineTo(x + w, y + (h / 4) * i);
    ctx.stroke();
  }
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.arc(x + w - 14, y + h / 2, 5, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = PAL.cream;
  ctx.font = `bold 13px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 34);
  ctx.font = `bold 22px ${SANS}`;
  ctx.fillText(arrow, x + w / 2, y + h - 18);
}

function drawCounter(ctx, state) {
  const f = state.flags;
  // Counter body and top.
  ctx.fillStyle = PAL.counter;
  ctx.fillRect(0, 470, W, 92);
  ctx.fillStyle = PAL.counterTop;
  ctx.fillRect(0, 466, W, 12);
  plankWall(ctx, 0, 478, W, 84, PAL.counter, '#3a2412', 2);
  woodGrain(ctx, state, 0, 466, W, 96);
  // Spice jars on the counter, left.
  const spices = [
    [186, '#b8452f', 'CABAI'],
    [238, '#c98a2e', 'KUNYIT'],
    [290, '#7a5a2e', 'KETUMBAR'],
  ];
  for (const [jx, col, label] of spices) {
    ctx.fillStyle = 'rgba(240,220,180,0.30)';
    roundRect(ctx, jx, 408, 40, 58, 5);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.fillRect(jx + 4, 426, 32, 36);
    ctx.fillStyle = '#8a5f36';
    ctx.fillRect(jx - 2, 402, 44, 9);
    ctx.fillStyle = '#2a1a0e';
    ctx.font = `bold 8px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(label, jx + 20, 446);
  }
  // The stove and wok, centre-left.
  drawStove(ctx, state, 400, 470);
  // Brass kettle, steaming gently.
  ctx.fillStyle = '#c99327';
  ctx.beginPath();
  ctx.ellipse(640, 440, 34, 30, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#8a5f36';
  ctx.fillRect(628, 404, 24, 10);
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(672, 428);
  ctx.quadraticCurveTo(700, 420, 694, 396);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(608, 420);
  ctx.quadraticCurveTo(584, 420, 586, 446);
  ctx.stroke();
  // Old radio, still playing kroncong.
  ctx.fillStyle = '#5a3a22';
  roundRect(ctx, 706, 420, 84, 50, 5);
  ctx.fill();
  ctx.fillStyle = '#2c1a0c';
  ctx.beginPath();
  ctx.arc(726, 445, 13, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(744, 430, 40, 12);
  ctx.fillStyle = '#2c1a0c';
  ctx.font = `8px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(state.flags.radioOn ? '♪ 88.4 FM' : '— off —', 746, 439);
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(782, 420);
  ctx.lineTo(806, 386);
  ctx.stroke();
  // Coffee filter (V60) with its glass pot.
  ctx.fillStyle = '#d8cbb2';
  ctx.beginPath();
  ctx.moveTo(818, 412);
  ctx.lineTo(866, 412);
  ctx.lineTo(856, 448);
  ctx.lineTo(828, 448);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = f.dishKopi ? '#3a2412' : '#8a6a42';
  ctx.beginPath();
  ctx.ellipse(842, 414, 20, 5, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = 'rgba(200,180,150,0.5)';
  roundRect(ctx, 824, 450, 36, 20, 4);
  ctx.fill();
  if (f.dishKopi) {
    ctx.fillStyle = '#2a1608';
    ctx.fillRect(828, 458, 28, 9);
  }
  // A plate with the finished dish, when one waits to be served.
  const waiting = f.dishTea && !f.servedTea ? 'tea' : f.dishMie && !f.servedMie ? 'mie' : f.dishKopi && !f.servedKopi ? 'kopi' : f.dishNasi && !f.servedNasi ? 'nasi' : null;
  if (waiting) drawDishPlate(ctx, 920, 452, waiting, state.time);
}

function drawStove(ctx, state, x, yTop) {
  const f = state.flags;
  // Stove body.
  ctx.fillStyle = '#1d1a18';
  roundRect(ctx, x, yTop - 62, 168, 62, 8);
  ctx.fill();
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(x + 10, yTop - 52, 148, 8);
  // Flame ring when lit: drawn after the wok, licking up its sides.
  if (f.stoveLit) {
    const fl = 0.8 + 0.2 * Math.sin(state.time * 11);
    const g = ctx.createRadialGradient(x + 84, yTop - 70, 10, x + 84, yTop - 70, 150);
    g.addColorStop(0, 'rgba(255,140,50,0.22)');
    g.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x + 84, yTop - 70, 150, 0, 6.2832);
    ctx.fill();
  }
  // The wok.
  ctx.fillStyle = '#151312';
  ctx.beginPath();
  ctx.ellipse(x + 84, yTop - 58, 82, 26, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#242019';
  ctx.beginPath();
  ctx.ellipse(x + 84, yTop - 62, 76, 20, 0, Math.PI, 0);
  ctx.fill();
  if (f.dishMie || f.dishNasi) {
    // Noodles / fried rice heaped in the wok, drawn as thin strands.
    ctx.strokeStyle = f.dishNasi ? '#c98a4a' : '#e8b64a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 9; i += 1) {
      const nx = x + 30 + (i % 5) * 24;
      const ny = yTop - 72 + Math.floor(i / 5) * 8;
      ctx.beginPath();
      ctx.arc(nx, ny, 9, 0.3, 2.6);
      ctx.stroke();
    }
    if (f.dishNasi) {
      ctx.fillStyle = '#fff3cf';
      ctx.beginPath();
      ctx.ellipse(x + 110, yTop - 76, 12, 9, 0, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#e8b64a';
      ctx.beginPath();
      ctx.arc(x + 110, yTop - 76, 5, 0, 6.2832);
      ctx.fill();
    }
  }
  // Flame tongues licking the wok's sides, in front of the pan.
  if (f.stoveLit) {
    const fl = 0.8 + 0.2 * Math.sin(state.time * 11);
    ctx.save();
    ctx.shadowColor = 'rgba(255,140,40,0.9)';
    ctx.shadowBlur = 18;
    for (let i = 0; i < 5; i += 1) {
      const fx = i < 2 ? x + 6 + i * 16 : x + 138 + (i - 2) * 16;
      const fh = (14 + 8 * Math.sin(state.time * 9 + i * 2.1)) * fl;
      ctx.fillStyle = i % 2 ? PAL.fire : PAL.fireCore;
      ctx.beginPath();
      ctx.moveTo(fx - 6, yTop - 52);
      ctx.quadraticCurveTo(fx, yTop - 52 - fh, fx + 6, yTop - 52);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  // Wok handle.
  ctx.strokeStyle = '#151312';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 162, yTop - 62);
  ctx.lineTo(x + 196, yTop - 78);
  ctx.stroke();
  // Oil can beside the stove once the oil is fetched.
  if (f.oilTaken && !f.stoveOiled) {
    ctx.fillStyle = '#7a7f8a';
    ctx.fillRect(x + 176, yTop - 40, 18, 34);
    ctx.fillStyle = '#4a4e55';
    ctx.fillRect(x + 180, yTop - 50, 10, 10);
  }
}

function drawDishPlate(ctx, x, y, kind, time, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.shadowColor = 'rgba(255,210,120,0.7)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#f3e2c2';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 11, 0, 0, 6.2832);
  ctx.fill();
  ctx.shadowBlur = 0;
  if (kind === 'tea') {
    ctx.fillStyle = '#c98a2e';
    ctx.beginPath();
    ctx.ellipse(0, -3, 22, 7, 0, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#e8f2ee';
    ctx.fillRect(-14, -16, 6, 12);
    ctx.fillRect(8, -14, 6, 10);
  } else if (kind === 'mie' || kind === 'nasi') {
    ctx.strokeStyle = kind === 'nasi' ? '#c98a4a' : '#e8b64a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-16 + i * 8, -6 + (i % 2) * 3, 7, 0.3, 2.6);
      ctx.stroke();
    }
    if (kind === 'nasi') {
      ctx.fillStyle = '#fff3cf';
      ctx.beginPath();
      ctx.ellipse(10, -8, 7, 5, 0, 0, 6.2832);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#2a1608';
    ctx.beginPath();
    ctx.ellipse(0, -4, 18, 6, 0, 0, 6.2832);
    ctx.fill();
  }
  ctx.restore();
}

function drawFloorProps(ctx, state) {
  const f = state.flags;
  // Floor.
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(0, 560, W, 92);
  plankWall(ctx, 0, 560, W, 92, '#4a2f18', '#2c1a0c', 3);
  woodGrain(ctx, state, 0, 560, W, 92);
  // Cooler box with the fish.
  ctx.fillStyle = '#3a6a7a';
  roundRect(ctx, 140, 486, 116, 76, 8);
  ctx.fill();
  ctx.fillStyle = '#5a8a9a';
  ctx.fillRect(140, 486, 116, 12);
  ctx.fillStyle = '#e8f2ee';
  ctx.font = `bold 13px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('ES • IKAN', 198, 552);
  if (!f.fishTaken) {
    ctx.fillStyle = '#9ec4d4';
    ctx.beginPath();
    ctx.ellipse(198, 500, 26, 10, 0, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(222, 500);
    ctx.lineTo(236, 490);
    ctx.lineTo(236, 510);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a4a5a';
    ctx.beginPath();
    ctx.arc(184, 498, 2.5, 0, 6.2832);
    ctx.fill();
  }
  // Rice sack.
  drawSack(ctx, 336, 506, 104, 58, '#c9b18a', 'BERAS', f.sackMoved);
  // Sugar sack, Mimi's throne (the cat is drawn over it by character.js).
  drawSack(ctx, 1124, 506, 116, 58, '#d8c9a8', 'GULA', false);
  // Broom leaning by the right post.
  ctx.strokeStyle = '#6b4426';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1256, 420);
  ctx.lineTo(1270, 556);
  ctx.stroke();
  ctx.fillStyle = '#c98a2e';
  ctx.beginPath();
  ctx.moveTo(1264, 548);
  ctx.lineTo(1278, 548);
  ctx.lineTo(1280, 580);
  ctx.lineTo(1260, 580);
  ctx.closePath();
  ctx.fill();
  // Hanging chili strings and garlic by the wall.
  for (const [cx, col] of [[352, '#b8452f'], [368, '#b8452f']]) {
    ctx.fillStyle = col;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(cx + (i % 2 ? 6 : -4), 330 + i * 12, 5, 8, 0.3, 0, 6.2832);
      ctx.fill();
    }
  }
  // Crates under the counter, right side.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(1000, 566, 90, 60);
  ctx.strokeStyle = '#2c1a0c';
  ctx.strokeRect(1000, 566, 90, 60);
  ctx.beginPath();
  ctx.moveTo(1000, 566);
  ctx.lineTo(1090, 626);
  ctx.moveTo(1090, 566);
  ctx.lineTo(1000, 626);
  ctx.stroke();
  // Banana leaves in a basket by the counter.
  ctx.fillStyle = '#8a5f36';
  ctx.beginPath();
  ctx.ellipse(960, 470, 26, 10, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#4a7a2e';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(944 + i * 11, 452 - (i % 2) * 8, 6, 22, (i - 1.5) * 0.28, 0, 6.2832);
    ctx.fill();
  }
  // Darma's table, with a lamp and — once served — the dishes.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(884, 452, 196, 12);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(968, 464, 14, 96);
  ctx.fillRect(884, 452, 196, 4);
  // Small table lamp.
  ctx.fillStyle = '#c99327';
  ctx.beginPath();
  ctx.moveTo(1072, 452);
  ctx.lineTo(1084, 452);
  ctx.lineTo(1080, 428);
  ctx.lineTo(1076, 428);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.shadowColor = 'rgba(255,200,110,0.9)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(1078, 424, 7, 0, 6.2832);
  ctx.fill();
  ctx.restore();
  const served = [
    state.flags.servedTea ? 'tea' : null,
    state.flags.servedMie ? 'mie' : null,
    state.flags.servedKopi ? 'kopi' : null,
    state.flags.servedNasi ? 'nasi' : null,
  ].filter(Boolean);
  served.forEach((kind, i) => drawDishPlate(ctx, 880 + i * 44, 446, kind, state.time, 0.85));
}

function drawSack(ctx, x, y, w, h, col, label, moved) {
  if (moved) {
    // Shoved aside: slumped, half open, tie and label still showing.
    ctx.save();
    ctx.translate(x + w / 2, y + h);
    ctx.rotate(0.35);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, -h / 2, w / 2, h / 2 + 8, 0, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(-12, -h - 4, 24, 10);
    ctx.fillStyle = 'rgba(60,40,16,0.65)';
    ctx.font = `bold 12px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, -h / 2 + 4);
    ctx.restore();
    return;
  }
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x, y + 8, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y + 8, x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,16,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h - 8);
  ctx.quadraticCurveTo(x + w / 2, y + h - 18, x + w - 10, y + h - 8);
  ctx.stroke();
  ctx.fillStyle = 'rgba(60,40,16,0.65)';
  ctx.font = `bold 12px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h - 22);
  // Tied top.
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(x + w / 2 - 12, y - 6, 24, 10);
}

// ---------- the back kitchen (dapur) ----------

function drawDapur(ctx, state) {
  // Warm plaster walls, brick below, a moonlit window.
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, '#3a2412');
  g.addColorStop(1, '#54341a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 560);
  ctx.fillStyle = '#241407';
  ctx.fillRect(0, 0, W, 58);
  // Window with the moon.
  ctx.fillStyle = '#0b2233';
  roundRect(ctx, 1000, 110, 200, 170, 6);
  ctx.fill();
  ctx.fillStyle = '#2c1a0c';
  ctx.fillRect(1094, 110, 12, 170);
  ctx.fillRect(1000, 190, 200, 12);
  ctx.save();
  ctx.shadowColor = 'rgba(246,227,172,0.9)';
  ctx.shadowBlur = 30;
  ctx.fillStyle = PAL.moon;
  ctx.beginPath();
  ctx.arc(1100, 150, 26, 0, 6.2832);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff6d8';
  for (const [sx, sy] of [[1030, 240], [1070, 130], [1160, 230], [1140, 130]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2, 0, 6.2832);
    ctx.fill();
  }
  // Brick band.
  ctx.fillStyle = '#4a2c1c';
  ctx.fillRect(0, 420, W, 140);
  ctx.strokeStyle = '#2c1a0c';
  ctx.lineWidth = 1;
  for (let yy = 420; yy < 560; yy += 28) {
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(W, yy);
    ctx.stroke();
  }
  for (let xx = 0; xx < W; xx += 56) {
    ctx.beginPath();
    ctx.moveTo(xx, 420);
    ctx.lineTo(xx, 560);
    ctx.stroke();
  }
  drawSpiceRack(ctx, state);
  drawTungku(ctx, state);
  drawMortar(ctx, state);
  drawBaskets(ctx, state);
  drawWaterJar(ctx, state);
  drawDoor(ctx, 1194, 300, 78, 260, 'WARUNG', '→');
  // Hanging ladles and a wok on the wall.
  ctx.strokeStyle = '#8a5f36';
  ctx.lineWidth = 3;
  for (const [lx, len] of [[640, 60], [680, 74], [720, 56]]) {
    ctx.beginPath();
    ctx.moveTo(lx, 300);
    ctx.lineTo(lx, 300 + len);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(lx, 300 + len + 8, 8, 12, 0, 0, 6.2832);
    ctx.stroke();
  }
  // A round wok hangs on its hook, and a shelf of stacked bowls fills the wall.
  ctx.strokeStyle = '#1c120a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(880, 260);
  ctx.lineTo(880, 290);
  ctx.stroke();
  ctx.fillStyle = '#151312';
  ctx.beginPath();
  ctx.arc(880, 322, 34, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#2e2a26';
  ctx.beginPath();
  ctx.arc(880, 320, 28, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(420, 300, 170, 10);
  ctx.fillStyle = '#d8cbb2';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(450 + i * 48, 292, 20, 8, 0, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(450 + i * 48, 286, 16, 6, 0, 0, 6.2832);
    ctx.fill();
  }
  ctx.fillStyle = '#b8452f';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(960, 210 + i * 13, 5, 8, 0.25, 0, 6.2832);
    ctx.fill();
  }
  // Fire glow when the tungku burns.
  if (state.tungkuLit) {
    const g2 = ctx.createRadialGradient(400, 440, 20, 400, 440, 320);
    g2.addColorStop(0, 'rgba(255,130,40,0.30)');
    g2.addColorStop(1, 'rgba(255,130,40,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, 660);
  }
  drawSteam(ctx, state);
  drawEmbers(ctx, state);
  // Floor.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(0, 560, W, 92);
  plankWall(ctx, 0, 560, W, 92, '#3a2412', '#1c120a', 3);
  woodGrain(ctx, state, 0, 560, W, 92);
}

function drawSpiceRack(ctx, state) {
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(120, 210, 250, 12);
  ctx.fillRect(120, 290, 250, 12);
  const jars = [
    [140, '#b8452f', 'CABAI'],
    [196, '#c98a2e', 'KUNYIT'],
    [252, '#7a5a2e', 'JINTAN'],
    [308, '#5d7a3a', 'DAUN'],
  ];
  for (const [jx, col, label] of jars) {
    ctx.fillStyle = 'rgba(240,220,180,0.30)';
    roundRect(ctx, jx, 150, 42, 60, 5);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.fillRect(jx + 4, 168, 34, 38);
    ctx.fillStyle = '#8a5f36';
    ctx.fillRect(jx - 2, 144, 46, 10);
    ctx.fillStyle = '#2a1a0e';
    ctx.font = `bold 8px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(label, jx + 21, 190);
  }
  // Dried corn and garlic braids on the lower shelf.
  ctx.fillStyle = '#e8b64a';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(150 + i * 26, 268, 9, 16, 0.2, 0, 6.2832);
    ctx.fill();
  }
  ctx.fillStyle = '#e8dcc0';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(270 + i * 22, 272, 10, 0, 6.2832);
    ctx.fill();
  }
  // Chili strings.
  ctx.fillStyle = '#b8452f';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.ellipse(392, 180 + i * 14, 6, 9, 0.2, 0, 6.2832);
    ctx.fill();
  }
}

function drawTungku(ctx, state) {
  const x = 300;
  const y = 420;
  // Clay body.
  ctx.fillStyle = '#7a4a30';
  ctx.beginPath();
  ctx.moveTo(x, y + 140);
  ctx.lineTo(x, y + 40);
  ctx.quadraticCurveTo(x + 100, y + 10, x + 200, y + 40);
  ctx.lineTo(x + 200, y + 140);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3418';
  ctx.beginPath();
  ctx.ellipse(x + 100, y + 42, 96, 18, 0, 0, 6.2832);
  ctx.fill();
  // Fire mouth.
  ctx.fillStyle = '#1c0e04';
  ctx.beginPath();
  ctx.ellipse(x + 100, y + 110, 52, 30, 0, 0, 6.2832);
  ctx.fill();
  if (state.tungkuLit) {
    const fl = 0.85 + 0.15 * Math.sin(state.time * 10);
    ctx.save();
    ctx.shadowColor = 'rgba(255,140,40,0.95)';
    ctx.shadowBlur = 26;
    for (let i = 0; i < 6; i += 1) {
      const fx = x + 62 + i * 16;
      const fh = (22 + 10 * Math.sin(state.time * 8 + i * 2)) * fl;
      ctx.fillStyle = i % 2 ? PAL.fire : PAL.fireCore;
      ctx.beginPath();
      ctx.moveTo(fx - 8, y + 122);
      ctx.quadraticCurveTo(fx, y + 122 - fh, fx + 8, y + 122);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  // Pot on top, lid ajar, steam when lit.
  ctx.fillStyle = '#2e2a26';
  ctx.beginPath();
  ctx.ellipse(x + 100, y + 34, 74, 18, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#3a352e';
  ctx.beginPath();
  ctx.ellipse(x + 100, y + 26, 74, 16, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#1d1a18';
  ctx.beginPath();
  ctx.ellipse(x + 118, y + 14, 46, 8, 0.2, 0, 6.2832);
  ctx.fill();
  // Firewood pile.
  ctx.fillStyle = '#6b4426';
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.translate(x + 230 + (i % 3) * 16, y + 120 - Math.floor(i / 3) * 16);
    ctx.rotate((i - 2) * 0.12);
    ctx.fillRect(-26, -6, 52, 12);
    ctx.restore();
  }
}

function drawMortar(ctx, state) {
  const x = 560;
  const y = 470;
  ctx.fillStyle = '#8a7a5a';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 110, y);
  ctx.lineTo(x + 96, y + 70);
  ctx.lineTo(x + 14, y + 70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b5a42';
  ctx.beginPath();
  ctx.ellipse(x + 55, y + 2, 55, 10, 0, 0, 6.2832);
  ctx.fill();
  if (state.flags.beansTaken && !state.flags.groundsTaken) {
    ctx.fillStyle = '#3a2412';
    ctx.beginPath();
    ctx.ellipse(x + 55, y, 34, 6, 0, 0, 6.2832);
    ctx.fill();
  }
  // The pestle, leaning.
  ctx.strokeStyle = '#5a4426';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 78, y - 52);
  ctx.lineTo(x + 96, y + 6);
  ctx.stroke();
}

function drawBaskets(ctx, state) {
  // Low table with two baskets: eggs and dried noodles.
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(700, 470, 260, 12);
  ctx.fillRect(716, 482, 12, 78);
  ctx.fillRect(932, 482, 12, 78);
  // Egg basket.
  ctx.fillStyle = '#8a5f36';
  ctx.beginPath();
  ctx.ellipse(760, 466, 48, 16, 0, 0, Math.PI);
  ctx.fill();
  if (!state.flags.eggTaken) {
    ctx.fillStyle = '#f3e2c2';
    for (const [ex, ey] of [[736, 452], [754, 446], [772, 452], [764, 458], [744, 458]]) {
      ctx.beginPath();
      ctx.ellipse(ex, ey, 9, 11, 0, 0, 6.2832);
      ctx.fill();
    }
  }
  // Noodle basket.
  ctx.fillStyle = '#8a5f36';
  ctx.beginPath();
  ctx.ellipse(890, 466, 48, 16, 0, 0, Math.PI);
  ctx.fill();
  if (!state.flags.noodlesTaken) {
    ctx.fillStyle = '#e8b64a';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(862 + i * 12, 452 - (i % 2) * 5, 10, 4, 0.5, 0, 6.2832);
      ctx.fill();
    }
  }
}

function drawWaterJar(ctx, state) {
  const x = 1010;
  const y = 420;
  ctx.fillStyle = '#6b4a3a';
  ctx.beginPath();
  ctx.moveTo(x + 20, y);
  ctx.quadraticCurveTo(x - 10, y + 60, x + 12, y + 140);
  ctx.lineTo(x + 88, y + 140);
  ctx.quadraticCurveTo(x + 110, y + 60, x + 80, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a2f22';
  ctx.beginPath();
  ctx.ellipse(x + 50, y + 2, 30, 8, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#7a9ab0';
  ctx.beginPath();
  ctx.ellipse(x + 50, y + 4, 22, 5, 0, 0, 6.2832);
  ctx.fill();
  // A dipper leaning on it.
  ctx.strokeStyle = '#8a5f36';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 84, y - 30);
  ctx.lineTo(x + 66, y + 30);
  ctx.stroke();
  ctx.fillStyle = '#6b4426';
  ctx.beginPath();
  ctx.arc(x + 84, y - 32, 9, 0, 6.2832);
  ctx.fill();
}
