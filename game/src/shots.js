// The Last Order at Warung Senja — v2. The four screenshot scenes. Each one
// sets the real game state forward to a moment a player could reach, with
// the same fixed seed, so the frame is what the game truly looks like —
// and each one frames a genuinely different composition through the camera:
// the wide warung, a close-up on Mimi and the sugar, a close-up on the
// wok's fire, and the warm ending at Pak Darma's table.
import { SCREEN_PLAY, SCREEN_ENDING } from './state.js';
import { say } from './dialogue.js';

function setCamera(state, cx, cy, s) {
  state.camera.cx = cx;
  state.camera.cy = cy;
  state.camera.s = s;
  state.camera.tx = cx;
  state.camera.ty = cy;
  state.camera.ts = s;
}

/** Stage `name` (cover | puzzle | cook | ending) on a fresh state. */
export function stageShot(name, state) {
  const f = state.flags;
  state.screen = SCREEN_PLAY;
  state.labels = false;
  state.player.x = 470;
  state.player.targetX = 470;
  state.player.facing = 1;
  state.player.walking = false;

  if (name === 'cover') {
    // The full warung at dusk, clean: Raka by the stove, Darma at his table,
    // the first order on Pak Darma's lips, matches and spoon in the strip.
    // Only four small golden dots mark the hotspots — no label clutter.
    setCamera(state, 640, 380, 1);
    state.player.x = 560;
    state.player.targetX = 560;
    state.player.facing = 1;
    say(state, 'Pak Darma', "Three dishes, Raka. Es Teh Manis, Mie Goreng, Kopi Tubruk — just like your grandmother made them.");
    state.dialogueUntil = state.time + 3600;
    return;
  }

  if (name === 'puzzle') {
    // Close on the sugar puzzle: Mimi awake on the sack, the fish chosen.
    f.fishTaken = true;
    state.inventory = ['matches', 'spoon', 'fish'];
    state.selected = 'fish';
    state.cat.awake = true;
    setCamera(state, 853, 470, 1.5);
    state.player.x = 900;
    state.player.targetX = 900;
    state.player.facing = 1;
    say(state, 'Raka', 'Mimi sleeps on the sugar sack, guarding it like treasure. She only moves for fish.');
    state.dialogueUntil = state.time + 3600;
    return;
  }

  if (name === 'cook') {
    // Close on the stove: flame under the wok, noodles in, steam rising.
    f.fishTaken = true;
    f.catFed = true;
    state.cat.moved = true;
    state.cat.x = 900;
    state.cat.y = 585;
    f.sugarTaken = true;
    f.teaLeavesTaken = true;
    f.dishTea = true;
    f.servedTea = true;
    state.served = 1;
    f.sackMoved = true;
    f.oilTaken = true;
    f.stoveOiled = true;
    f.stoveLit = true;
    f.dishMie = true;
    // The tea is served already; the fresh Mie Goreng waits in the strip.
    state.inventory = ['matches', 'spoon', 'mie'];
    setCamera(state, 427, 470, 1.5);
    state.player.x = 600;
    state.player.targetX = 600;
    state.player.facing = -1;
    for (let i = 0; i < 10; i += 1) {
      state.steam.push({ x: 440 + (i % 4) * 24 - 24, y: 400 - i * 5, r: 5 + (i % 3) * 2, age: i * 0.14, life: 2.4, seed: i });
    }
    say(state, 'Raka', "The mie hits the wok — sizzle, smoke, kecap manis! Mie Goreng, done, just like Nenek's.");
    state.dialogueUntil = state.time + 3600;
    return;
  }

  if (name === 'ending') {
    // The last order served: four dishes on the table, the warm goodbye.
    f.fishTaken = true;
    f.catFed = true;
    state.cat.moved = true;
    state.cat.x = 900;
    state.cat.y = 585;
    f.sugarTaken = true;
    f.teaLeavesTaken = true;
    f.dishTea = true;
    f.servedTea = true;
    f.sackMoved = true;
    f.oilTaken = true;
    f.stoveOiled = true;
    f.stoveLit = true;
    f.noodlesTaken = true;
    f.dishMie = true;
    f.servedMie = true;
    f.wayangSwung = true;
    f.keyTaken = true;
    f.boxOpen = true;
    f.beansTaken = true;
    f.groundsTaken = true;
    f.dishKopi = true;
    f.servedKopi = true;
    f.secretRevealed = true;
    f.riceTaken = true;
    f.eggTaken = true;
    f.kecapTaken = true;
    f.dishNasi = true;
    f.servedNasi = true;
    state.served = 4;
    state.inventory = ['matches', 'spoon'];
    state.player.x = 200;
    state.player.targetX = 200;
    state.player.facing = 1;
    setCamera(state, 640, 380, 1);
    state.screen = SCREEN_ENDING;
    say(state, 'Pak Darma', 'Forty years ago, your grandmother served me this same meal — and I gave her first star. Tonight I write about Warung Senja again.');
    state.dialogueUntil = state.time + 3600;
    return;
  }

  // Any other name is the cover.
  setCamera(state, 640, 380, 1);
  say(state, 'Pak Darma', "Three dishes, Raka. Es Teh Manis, Mie Goreng, Kopi Tubruk — just like your grandmother made them.");
  state.dialogueUntil = state.time + 3600;
}
