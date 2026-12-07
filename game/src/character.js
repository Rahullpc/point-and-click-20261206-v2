// The Last Order at Warung Senja — v2. The people: Raka the young cook,
// Pak Darma the old dalang at his table, and Mimi the cat on the sugar sack.
// Characters are drawn big enough to read at contact-sheet size — faces,
// expressions and clothes included. `scale` lets the ending frame them large.
import { PAL } from './config.js';

/** Raka, standing with his feet at (x, y). Walking swings his legs and arms. */
export function drawRaka(ctx, player, time, scale = 1) {
  const x = player.x;
  const y = player.y;
  const s = scale;
  const walk = player.walking ? Math.sin(player.step * 9) : 0;
  const bob = player.walking ? Math.abs(Math.sin(player.step * 9)) * 3 : Math.sin(time * 1.6) * 1.2;
  ctx.save();
  ctx.translate(x, y - bob * s);
  ctx.scale(player.facing * s, s);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2 + bob, 34, 7, 0, 0, 6.2832);
  ctx.fill();
  // Legs: dark trousers, one forward when walking.
  ctx.fillStyle = '#2c2a33';
  const legSwing = walk * 10;
  ctx.fillRect(-14 + legSwing, -62, 12, 60);
  ctx.fillRect(2 - legSwing, -62, 12, 60);
  // Sandals.
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(-18 + legSwing, -6, 20, 6);
  ctx.fillRect(-2 - legSwing, -6, 20, 6);
  // Shirt: cream, sleeves rolled.
  ctx.fillStyle = '#f3e2c2';
  ctx.beginPath();
  ctx.moveTo(-24, -128);
  ctx.quadraticCurveTo(0, -138, 24, -128);
  ctx.lineTo(20, -66);
  ctx.lineTo(-20, -66);
  ctx.closePath();
  ctx.fill();
  // Red apron with a pocket and Nenek's stitch.
  ctx.fillStyle = '#a83a28';
  ctx.beginPath();
  ctx.moveTo(-20, -126);
  ctx.lineTo(20, -126);
  ctx.lineTo(16, -64);
  ctx.lineTo(-16, -64);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c95a3a';
  ctx.fillRect(-12, -96, 24, 18);
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-12, -96, 24, 18);
  // Apron straps.
  ctx.strokeStyle = '#7a2418';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, -126);
  ctx.lineTo(-10, -140);
  ctx.moveTo(16, -126);
  ctx.lineTo(10, -140);
  ctx.stroke();
  // Arms: one holds the wooden spoon when idle.
  ctx.fillStyle = '#f3e2c2';
  const armSwing = walk * 8;
  ctx.save();
  ctx.translate(-22, -122);
  ctx.rotate(0.35 + armSwing * 0.02);
  ctx.fillRect(-6, 0, 12, 44);
  ctx.restore();
  ctx.save();
  ctx.translate(22, -122);
  ctx.rotate(-0.5 - armSwing * 0.02);
  ctx.fillRect(-6, 0, 12, 44);
  ctx.restore();
  // The spoon in his right hand.
  ctx.save();
  ctx.translate(30, -82);
  ctx.rotate(0.5);
  ctx.fillStyle = '#8a5f36';
  ctx.fillRect(-2, 0, 4, 22);
  ctx.beginPath();
  ctx.ellipse(0, -4, 6, 8, 0, 0, 6.2832);
  ctx.fill();
  ctx.restore();
  // Hands.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(-24, -76 + armSwing, 6, 0, 6.2832);
  ctx.arc(30, -82, 6, 0, 6.2832);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -156, 21, 0, 6.2832);
  ctx.fill();
  // Hair with a red headband (ikat).
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(0, -160, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-21, -164, 42, 8);
  ctx.fillStyle = '#a83a28';
  ctx.fillRect(-21, -166, 42, 7);
  ctx.fillStyle = '#a83a28';
  ctx.beginPath();
  ctx.moveTo(20, -164);
  ctx.lineTo(34, -156);
  ctx.lineTo(20, -154);
  ctx.closePath();
  ctx.fill();
  // Face: eyes, brows, a determined smile.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(-8, -156, 2.4, 0, 6.2832);
  ctx.arc(8, -156, 2.4, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, -164);
  ctx.lineTo(-4, -163);
  ctx.moveTo(4, -163);
  ctx.lineTo(12, -164);
  ctx.stroke();
  ctx.strokeStyle = '#7a3a20';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -148, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

/** Pak Darma, seated with his feet at (cx, cy). */
export function drawDarma(ctx, state, time, scale = 1, cx = 980, cy = 600) {
  const x = cx;
  const y = cy;
  const s = scale;
  const served = state.served;
  const happy = served >= 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Shadow and chair.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 52, 9, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(-58, -58, 12, 58);
  ctx.fillRect(46, -58, 12, 58);
  ctx.fillRect(-62, -62, 124, 10);
  // Sarong over the knees.
  ctx.fillStyle = '#3a4a6b';
  ctx.beginPath();
  ctx.moveTo(-52, -10);
  ctx.quadraticCurveTo(0, -34, 52, -10);
  ctx.lineTo(46, -58);
  ctx.lineTo(-46, -58);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-40, -28);
  ctx.quadraticCurveTo(0, -44, 40, -28);
  ctx.stroke();
  // Batik shirt: deep blue with gold parang curves.
  ctx.fillStyle = '#2c4a7a';
  ctx.beginPath();
  ctx.moveTo(-46, -178);
  ctx.quadraticCurveTo(0, -192, 46, -178);
  ctx.lineTo(40, -62);
  ctx.lineTo(-40, -62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 2;
  for (const yy of [-160, -132, -104, -80]) {
    ctx.beginPath();
    ctx.moveTo(-38, yy);
    ctx.quadraticCurveTo(0, yy + 12, 38, yy);
    ctx.stroke();
  }
  // Arms resting toward the table.
  ctx.fillStyle = '#2c4a7a';
  ctx.save();
  ctx.translate(-44, -168);
  ctx.rotate(0.7);
  ctx.fillRect(-7, 0, 14, 58);
  ctx.restore();
  ctx.save();
  ctx.translate(44, -168);
  ctx.rotate(-0.7);
  ctx.fillRect(-7, 0, 14, 58);
  ctx.restore();
  // Hands, folded, with a ring that catches the light.
  ctx.fillStyle = '#d8a878';
  ctx.beginPath();
  ctx.arc(-24, -104, 8, 0, 6.2832);
  ctx.arc(24, -104, 8, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.arc(24, -106, 3, 0, 6.2832);
  ctx.fill();
  // Head: white hair, peci cap, kind old eyes.
  ctx.fillStyle = '#d8a878';
  ctx.beginPath();
  ctx.arc(0, -206, 26, 0, 6.2832);
  ctx.fill();
  // White hair at the sides.
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(-24, -208, 8, 0, 6.2832);
  ctx.arc(24, -208, 8, 0, 6.2832);
  ctx.fill();
  // Black peci.
  ctx.fillStyle = '#1c1a18';
  ctx.beginPath();
  ctx.ellipse(0, -226, 26, 12, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-26, -232, 52, 8);
  // Wrinkles, brows, eyes that crinkle when he smiles.
  ctx.strokeStyle = 'rgba(90,50,20,0.6)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-14, -216);
  ctx.quadraticCurveTo(0, -212, 14, -216);
  ctx.moveTo(-12, -196);
  ctx.quadraticCurveTo(0, -193, 12, -196);
  ctx.stroke();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(-10, -206, 3, 0, 6.2832);
  ctx.arc(10, -206, 3, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-15, -216);
  ctx.lineTo(-5, -215);
  ctx.moveTo(5, -215);
  ctx.lineTo(15, -216);
  ctx.stroke();
  // Nose and smile — wider once the dishes arrive.
  ctx.strokeStyle = '#a87850';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -204);
  ctx.lineTo(-2, -196);
  ctx.lineTo(2, -194);
  ctx.stroke();
  ctx.strokeStyle = '#7a3a20';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (happy) ctx.arc(0, -192, 10, 0.1 * Math.PI, 0.9 * Math.PI);
  else ctx.arc(0, -190, 7, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  // A small white moustache.
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.ellipse(-6, -190, 7, 3, -0.2, 0, 6.2832);
  ctx.ellipse(6, -190, 7, 3, 0.2, 0, 6.2832);
  ctx.fill();
  ctx.restore();
}

/** Mimi the cat: asleep curled on the sugar sack, or awake and hopeful. */
export function drawCat(ctx, state, time) {
  const cat = state.cat;
  const f = state.flags;
  const x = cat.x;
  const y = cat.y;
  const breathe = Math.sin(time * 1.8) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  if (!cat.moved) {
    // Curled asleep on the sack: orange tabby ball, tail wrapped, ears up.
    ctx.fillStyle = '#d88a2e';
    ctx.beginPath();
    ctx.ellipse(0, -6 + breathe * 0.4, 34, 20, 0, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = '#8a4a12';
    ctx.lineWidth = 2;
    for (const sx of [-18, -6, 6, 18]) {
      ctx.beginPath();
      ctx.moveTo(sx, -24 + breathe * 0.4);
      ctx.lineTo(sx, 8);
      ctx.stroke();
    }
    // Tail curling around.
    ctx.strokeStyle = '#d88a2e';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(8, 2, 22, 0.3, 2.6);
    ctx.stroke();
    ctx.strokeStyle = '#8a4a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(8, 2, 22, 0.3, 2.6);
    ctx.stroke();
    // Head tucked in, one ear visible.
    ctx.fillStyle = '#d88a2e';
    ctx.beginPath();
    ctx.arc(26, -16, 13, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, -26);
    ctx.lineTo(20, -38);
    ctx.lineTo(28, -27);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(28, -28);
    ctx.lineTo(34, -38);
    ctx.lineTo(38, -26);
    ctx.closePath();
    ctx.fill();
    if (cat.awake) {
      // Eyes open, hopeful: the fish is near.
      ctx.fillStyle = '#1c1410';
      ctx.beginPath();
      ctx.arc(22, -16, 2.4, 0, 6.2832);
      ctx.arc(31, -16, 2.4, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#e88a8a';
      ctx.beginPath();
      ctx.arc(27, -10, 2, 0, 6.2832);
      ctx.fill();
    } else {
      // Closed eyes: the "Z" of sleep.
      ctx.strokeStyle = '#1c1410';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(19, -16);
      ctx.quadraticCurveTo(22, -13, 25, -16);
      ctx.moveTo(28, -16);
      ctx.quadraticCurveTo(31, -13, 34, -16);
      ctx.stroke();
      ctx.fillStyle = '#8aa8a0';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('z', 44, -34 + Math.sin(time * 1.4) * 3);
      ctx.font = 'bold 10px Georgia, serif';
      ctx.fillText('z', 52, -46 + Math.sin(time * 1.4 + 1) * 3);
    }
  } else {
    // Fed and happy on the floor: sitting up, tail swishing, fish bones nearby.
    const wag = Math.sin(time * 4) * 0.3;
    ctx.strokeStyle = '#d88a2e';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-16, -4);
    ctx.quadraticCurveTo(-38, -14 + wag * 20, -30, -34);
    ctx.stroke();
    ctx.fillStyle = '#d88a2e';
    ctx.beginPath();
    ctx.ellipse(0, -16, 20, 26, 0, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = '#8a4a12';
    ctx.lineWidth = 2;
    for (const sx of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.moveTo(sx, -38);
      ctx.lineTo(sx, 6);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, -44, 14, 0, 6.2832);
    ctx.fillStyle = '#d88a2e';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-12, -52);
    ctx.lineTo(-8, -64);
    ctx.lineTo(-2, -53);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, -53);
    ctx.lineTo(10, -64);
    ctx.lineTo(14, -52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(-5, -45, 2.4, 0, 6.2832);
    ctx.arc(6, -45, 2.4, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#e88a8a';
    ctx.beginPath();
    ctx.arc(0, -39, 2.4, 0, 6.2832);
    ctx.fill();
    // Fish bones, licked clean.
    ctx.strokeStyle = '#e8e4da';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, 0);
    ctx.lineTo(52, 0);
    ctx.moveTo(36, 0);
    ctx.lineTo(32, -6);
    ctx.moveTo(36, 0);
    ctx.lineTo(32, 6);
    ctx.moveTo(46, 0);
    ctx.lineTo(42, -6);
    ctx.moveTo(46, 0);
    ctx.lineTo(42, 6);
    ctx.stroke();
  }
  ctx.restore();
}
