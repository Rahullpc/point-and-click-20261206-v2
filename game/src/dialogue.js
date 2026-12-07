// The Last Order at Warung Senja — v2. One line of dialogue at a time, in a
// warm bottom bar. Pak Darma remembers: his greeting changes with every dish
// served, and he recalls Mimi, Nenek's recipe and the first star he gave.
import { W, PAL, SERIF } from './config.js';

/** Say one line. `until` is a time in seconds; shots pass a huge one. */
export function say(state, speaker, text, until = 6) {
  state.dialogue = { speaker, text };
  state.dialogueUntil = state.time + until;
}

/** Drop a line that has run its course. */
export function currentDialogue(state) {
  if (state.dialogue && state.time > state.dialogueUntil) state.dialogue = null;
}

/** What Pak Darma says when Raka talks to him, remembering the night so far. */
export function darmaLine(state) {
  const f = state.flags;
  if (f.secretRevealed && !f.dishNasi) {
    return '“Nasi Goreng Senja, Raka — rice from Nenek’s sack, an egg from the dapur, kecap from the shelf. The dish she made the night she won her first star.”';
  }
  if (f.servedKopi && !f.secretRevealed) {
    return '“Three dishes, exactly like hers. Sit, Raka. There is one more order — a secret one, from forty years ago.”';
  }
  if (f.servedMie) {
    return '“The mie tastes of smoke and kecap manis, just like 1986. Your grandmother would hum while she tossed the wok. One dish left.”';
  }
  if (f.servedTea) {
    return '“Sweet tea, cold as the mountain spring. Mimi still guards that sugar sack, I see — she only ever moved for fish, even back then.”';
  }
  if (f.catFed) {
    return '“Ha! Mimi moved for the fish, as always. Your grandmother called her the sugar guardian. The sack is yours now.”';
  }
  return '“Three dishes, Raka. Es Teh Manis, Mie Goreng, Kopi Tubruk — just like your grandmother made them. Then I will tell you why I came.”';
}

/** The secret order, revealed after the third dish is served. */
export function secretLine(state) {
  return '“Forty years ago, Nenek cooked me Nasi Goreng Senja on the night I gave her first star. Cook it once more, Raka — rice, egg, kecap — and the warung’s story is complete.”';
}

/** Draw the dialogue bar in screen space, above the inventory strip. */
export function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const { speaker, text } = state.dialogue;
  const x = 90;
  const y = 548;
  const w = W - 180;
  const h = 96;
  ctx.save();
  ctx.fillStyle = 'rgba(12,8,4,0.88)';
  ctx.beginPath();
  ctx.moveTo(x + 14, y);
  ctx.lineTo(x + w - 14, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 14);
  ctx.lineTo(x + w, y + h - 14);
  ctx.quadraticCurveTo(x + w, y + h, x + w - 14, y + h);
  ctx.lineTo(x + 14, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - 14);
  ctx.lineTo(x, y + 14);
  ctx.quadraticCurveTo(x, y, x + 14, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker tag.
  ctx.fillStyle = PAL.amber;
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 14);
  ctx.lineTo(x + 16 + ctx.measureText(speaker).width + 34, y - 14);
  ctx.lineTo(x + 16 + ctx.measureText(speaker).width + 26, y + 2);
  ctx.lineTo(x + 16, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a1a0e';
  ctx.font = `bold 15px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText(speaker, x + 30, y + 1);
  // The line, wrapped to two lines at most.
  ctx.fillStyle = PAL.cream;
  ctx.font = `19px ${SERIF}`;
  const lines = wrapText(ctx, text, w - 56);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, x + 28, y + 38 + i * 26);
  });
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}
