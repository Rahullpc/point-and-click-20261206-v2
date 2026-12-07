// The Last Order at Warung Senja — v2. The inventory strip: always visible
// at the bottom, every object drawn in code. Click an object to select it;
// click a hotspot with it to use it there. A dish in the strip is ready to
// serve to Pak Darma.
import { W, H, STRIP_Y, PAL, SERIF, SANS } from './config.js';

export const ITEMS = {
  matches: { name: 'Korek Api', hint: 'a box of matches, Nenek’s brand' },
  spoon: { name: 'Sendok Kayu', hint: 'Nenek’s wooden spoon, worn smooth' },
  fish: { name: 'Ikan Kembung', hint: 'a fresh fish, still cold from the cooler' },
  sugar: { name: 'Gula Pasir', hint: 'white sugar from Nenek’s sack' },
  tealeaves: { name: 'Daun Teh', hint: 'dried tea leaves from the shelf jar' },
  oil: { name: 'Minyak Tanah', hint: 'kerosene, for the kompor' },
  noodles: { name: 'Mie Kering', hint: 'a nest of dried noodles' },
  key: { name: 'Kunci Kuningan', hint: 'a small brass key, warm from the lamp' },
  beans: { name: 'Biji Kopi', hint: 'dark coffee beans from Nenek’s box' },
  grounds: { name: 'Kopi Giling', hint: 'freshly ground coffee, fragrant' },
  egg: { name: 'Telur Ayam', hint: 'a brown egg from the dapur basket' },
  rice: { name: 'Beras', hint: 'a scoop of rice from the sack' },
  kecap: { name: 'Kecap Manis', hint: 'sweet soy sauce, thick and dark' },
  tea: { name: 'Es Teh Manis', hint: 'sweet iced tea — dish one, ready' },
  mie: { name: 'Mie Goreng', hint: 'smoky fried noodles — dish two, ready' },
  kopi: { name: 'Kopi Tubruk', hint: 'black tubruk coffee — dish three, ready' },
  nasi: { name: 'Nasi Goreng Senja', hint: 'the secret dish — Nenek’s first star' },
};

const SLOT = 62;
const GAP = 10;

/** Screen rectangles for the slots, so clicks can select an object. */
export function slotRects(state) {
  const rects = [];
  const total = state.inventory.length * (SLOT + GAP) - GAP;
  const x0 = 64;
  state.inventory.forEach((id, i) => {
    rects.push({ id, x: x0 + i * (SLOT + GAP), y: STRIP_Y + 4, w: SLOT, h: SLOT });
  });
  return rects;
}

/** Draw the strip: label, slots, icons, the selected object's hint, progress. */
export function drawInventory(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#140d06';
  ctx.fillRect(0, STRIP_Y, W, H - STRIP_Y);
  ctx.fillStyle = '#c99327';
  ctx.fillRect(0, STRIP_Y, W, 2);
  ctx.fillStyle = PAL.teal;
  ctx.font = `bold 12px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('TAS', 14, STRIP_Y + 26);
  ctx.fillStyle = '#8aa8a0';
  ctx.font = `12px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(`Dishes served: ${state.served} / 4`, W - 16, STRIP_Y + 26);
  for (const slot of slotRects(state)) {
    const item = ITEMS[slot.id];
    const selected = state.selected === slot.id;
    ctx.fillStyle = selected ? '#3a2a12' : '#241a10';
    ctx.strokeStyle = selected ? PAL.amber : '#5a4426';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(slot.x + 8, slot.y);
    ctx.lineTo(slot.x + slot.w - 8, slot.y);
    ctx.quadraticCurveTo(slot.x + slot.w, slot.y, slot.x + slot.w, slot.y + 8);
    ctx.lineTo(slot.x + slot.w, slot.y + slot.h - 8);
    ctx.quadraticCurveTo(slot.x + slot.w, slot.y + slot.h, slot.x + slot.w - 8, slot.y + slot.h);
    ctx.lineTo(slot.x + 8, slot.y + slot.h);
    ctx.quadraticCurveTo(slot.x, slot.y + slot.h, slot.x, slot.y + slot.h - 8);
    ctx.lineTo(slot.x, slot.y + 8);
    ctx.quadraticCurveTo(slot.x, slot.y, slot.x + 8, slot.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawIcon(ctx, slot.id, slot.x + slot.w / 2, slot.y + 26);
    ctx.fillStyle = selected ? PAL.gold : PAL.cream;
    ctx.font = `10px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(item.name, slot.x + slot.w / 2, slot.y + slot.h - 6);
  }
  // The selected object's hint, in italics.
  if (state.selected && ITEMS[state.selected]) {
    const rects = slotRects(state);
    const last = rects[rects.length - 1];
    ctx.fillStyle = '#c9b18a';
    ctx.font = `italic 14px ${SERIF}`;
    ctx.textAlign = 'left';
    ctx.fillText(ITEMS[state.selected].hint, (last ? last.x + last.w + 18 : 200), STRIP_Y + 40);
  }
  ctx.restore();
}

/** One tiny icon per object, drawn with canvas paths. */
export function drawIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2;
  switch (id) {
    case 'matches': {
      ctx.fillStyle = '#8a2f22';
      ctx.fillRect(-12, -8, 24, 16);
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(-12, -8, 24, 5);
      ctx.fillStyle = '#ffd23e';
      for (let i = 0; i < 3; i += 1) ctx.fillRect(-8 + i * 8, -4, 4, 8);
      break;
    }
    case 'spoon': {
      ctx.strokeStyle = '#a67c4e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-6, 12);
      ctx.lineTo(6, -8);
      ctx.stroke();
      ctx.fillStyle = '#a67c4e';
      ctx.beginPath();
      ctx.ellipse(8, -12, 6, 8, 0.6, 0, 6.2832);
      ctx.fill();
      break;
    }
    case 'fish': {
      ctx.fillStyle = '#9ec4d4';
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 7, 0, 0, 6.2832);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(24, -7);
      ctx.lineTo(24, 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2a4a5a';
      ctx.beginPath();
      ctx.arc(-9, -2, 1.8, 0, 6.2832);
      ctx.fill();
      break;
    }
    case 'sugar': {
      ctx.fillStyle = '#f3e2c2';
      ctx.beginPath();
      ctx.moveTo(-10, 12);
      ctx.quadraticCurveTo(-12, -8, 0, -12);
      ctx.quadraticCurveTo(12, -8, 10, 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9b18a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-8, 2);
      ctx.lineTo(8, 2);
      ctx.stroke();
      break;
    }
    case 'tealeaves': {
      ctx.fillStyle = '#5d7a3a';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.ellipse(-8 + i * 8, -2 + (i % 2) * 6, 5, 9, (i - 1) * 0.5, 0, 6.2832);
        ctx.fill();
      }
      break;
    }
    case 'oil': {
      ctx.fillStyle = '#7a7f8a';
      ctx.fillRect(-8, -6, 16, 20);
      ctx.fillStyle = '#4a4e55';
      ctx.fillRect(-4, -14, 8, 8);
      ctx.fillStyle = '#c98a2e';
      ctx.fillRect(-8, 4, 16, 4);
      break;
    }
    case 'noodles': {
      ctx.strokeStyle = '#e8b64a';
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, 6 + i * 4, 0.4, 2.4);
        ctx.stroke();
      }
      break;
    }
    case 'key': {
      ctx.strokeStyle = PAL.gold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-6, -4, 6, 0, 6.2832);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(14, -4);
      ctx.moveTo(10, -4);
      ctx.lineTo(10, 2);
      ctx.moveTo(14, -4);
      ctx.lineTo(14, 2);
      ctx.stroke();
      break;
    }
    case 'beans': {
      ctx.fillStyle = '#3a2412';
      for (const [bx, by] of [[-8, -4], [4, -6], [-2, 6], [8, 6]]) {
        ctx.beginPath();
        ctx.ellipse(bx, by, 6, 7, 0.4, 0, 6.2832);
        ctx.fill();
      }
      break;
    }
    case 'grounds': {
      ctx.fillStyle = '#3a2412';
      ctx.beginPath();
      ctx.ellipse(0, 4, 14, 8, 0, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#5a3a22';
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        ctx.arc(-10 + i * 4, -4 - (i % 2) * 3, 1.6, 0, 6.2832);
        ctx.fill();
      }
      break;
    }
    case 'egg': {
      ctx.fillStyle = '#f3e2c2';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 12, 0, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#d8c9a8';
      ctx.beginPath();
      ctx.ellipse(-2, 4, 4, 5, 0, 0, 6.2832);
      ctx.fill();
      break;
    }
    case 'rice': {
      ctx.fillStyle = '#f3ead8';
      for (let i = 0; i < 8; i += 1) {
        ctx.beginPath();
        ctx.ellipse(-10 + (i % 4) * 7, -4 + Math.floor(i / 4) * 8, 3, 2, 0.4, 0, 6.2832);
        ctx.fill();
      }
      break;
    }
    case 'kecap': {
      ctx.fillStyle = '#2a1608';
      ctx.fillRect(-7, -10, 14, 22);
      ctx.fillStyle = '#c98a2e';
      ctx.fillRect(-7, -10, 14, 5);
      ctx.fillStyle = '#f3e2c2';
      ctx.font = 'bold 8px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('K', 0, 8);
      break;
    }
    case 'tea': {
      ctx.fillStyle = '#c98a2e';
      ctx.fillRect(-9, -8, 18, 20);
      ctx.fillStyle = '#e8f2ee';
      ctx.fillRect(-5, -12, 3, 8);
      ctx.fillRect(3, -12, 3, 6);
      break;
    }
    case 'mie': {
      ctx.fillStyle = '#f3e2c2';
      ctx.beginPath();
      ctx.ellipse(0, 4, 16, 6, 0, 0, 6.2832);
      ctx.fill();
      ctx.strokeStyle = '#e8b64a';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(-6 + i * 6, 2, 5, 0.3, 2.6);
        ctx.stroke();
      }
      break;
    }
    case 'kopi': {
      ctx.fillStyle = '#2a1608';
      ctx.beginPath();
      ctx.ellipse(0, 4, 12, 8, 0, 0, 6.2832);
      ctx.fill();
      ctx.strokeStyle = '#8a6a42';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -2, 8, Math.PI, 0);
      ctx.stroke();
      break;
    }
    case 'nasi': {
      ctx.fillStyle = '#f3e2c2';
      ctx.beginPath();
      ctx.ellipse(0, 4, 16, 6, 0, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#c98a4a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 5, 0, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#fff3cf';
      ctx.beginPath();
      ctx.ellipse(6, -4, 5, 4, 0, 0, 6.2832);
      ctx.fill();
      break;
    }
    default:
      break;
  }
  ctx.restore();
}
