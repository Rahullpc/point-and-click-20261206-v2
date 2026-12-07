// The Last Order at Warung Senja — v2. The puzzles: four dishes, each a
// chain that runs through the story, not a shopping list. Fish wakes the
// cat, the cat frees the sugar, the sugar sweetens the tea; oil hides
// behind the rice sack, noodles wait in the dapur, the wayang hides the
// key, the key opens Nenek's recipe box, the mortar grinds the beans —
// and after the third dish, Pak Darma reveals a secret fourth order.
import { ROOM_FRONT, ROOM_BACK } from './config.js';
import { note, readyDish, allServed } from './state.js';
import { say, darmaLine, secretLine } from './dialogue.js';

const SERVED_FLAG = { tea: 'servedTea', mie: 'servedMie', kopi: 'servedKopi', nasi: 'servedNasi' };

function give(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

function take(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
}

function has(state, id) {
  return state.inventory.includes(id);
}

/** Raka has arrived at a hotspot: do the job he came for. */
export function useHotspot(state, h, audio) {
  const f = state.flags;
  note(state, `use ${h.id}`);
  switch (h.id) {
    case 'door': {
      state.room = ROOM_BACK;
      state.player.x = 1200;
      state.player.targetX = 1200;
      state.player.facing = -1;
      audio.click();
      say(state, 'Raka', 'The dapur — woodsmoke, spice racks, Nenek’s tungku. Everything I need is back here.');
      break;
    }
    case 'doorback': {
      state.room = ROOM_FRONT;
      state.player.x = 90;
      state.player.targetX = 90;
      state.player.facing = 1;
      audio.click();
      say(state, 'Raka', 'Back to the warung. Pak Darma is still waiting.');
      break;
    }
    case 'menu': {
      audio.click();
      say(state, 'Raka', f.secretRevealed
        ? 'The menu board: Es Teh Manis, Mie Goreng, Kopi Tubruk — and at the bottom, in Nenek’s hand: Nasi Goreng Senja.'
        : 'The menu board: Es Teh Manis, Mie Goreng, Kopi Tubruk. Three dishes, one last night.');
      break;
    }
    case 'cooler': {
      if (!f.fishTaken) {
        f.fishTaken = true;
        give(state, 'fish');
        audio.pickup();
        say(state, 'Raka', 'A fresh kembung, still cold from the cooler. Mimi will smell this from across the room.');
      } else {
        say(state, 'Raka', 'The cooler is empty now — just ice and yesterday’s smell of fish.');
      }
      break;
    }
    case 'ricesack': {
      if (!f.sackMoved) {
        f.sackMoved = true;
        audio.click();
        say(state, 'Raka', 'I shove the rice sack aside — and there it is: a tin of minyak tanah, hidden behind it.');
      } else if (!f.oilTaken) {
        f.oilTaken = true;
        give(state, 'oil');
        audio.pickup();
        say(state, 'Raka', 'Minyak tanah, for the kompor. Nenek always hid the good oil behind the rice.');
      } else if (f.secretRevealed && !f.riceTaken) {
        f.riceTaken = true;
        give(state, 'rice');
        audio.pickup();
        say(state, 'Raka', 'A scoop of rice for the secret dish. Nenek’s sack, still half full after all these years.');
      } else {
        say(state, 'Raka', 'Rice, rice, and more rice. The sack has fed this warung for forty years.');
      }
      break;
    }
    case 'spicejars': {
      if (f.secretRevealed && !f.kecapTaken) {
        f.kecapTaken = true;
        give(state, 'kecap');
        audio.pickup();
        say(state, 'Raka', 'Kecap manis — thick, dark, sweet. The secret dish is not itself without it.');
      } else if (!f.sugarTaken) {
        say(state, 'Raka', 'Chili, turmeric, coriander — the jars are full, but none of them is sugar. Mimi guards that.');
      } else {
        say(state, 'Raka', 'Chili, turmeric, coriander. Nenek measured everything by smell, never by spoon.');
      }
      break;
    }
    case 'stove': {
      if (!f.stoveOiled) {
        if (has(state, 'oil')) {
          take(state, 'oil');
          f.stoveOiled = true;
          audio.pour();
          say(state, 'Raka', 'The wick drinks the kerosene. Now a match, and the kompor wakes up.');
        } else if (!f.sackMoved) {
          say(state, 'Raka', 'The kompor is cold and dry. Something must be hidden behind that rice sack.');
        } else {
          say(state, 'Raka', 'The kompor needs minyak tanah first — the tin is behind the rice sack.');
        }
      } else if (!f.stoveLit) {
        f.stoveLit = true;
        audio.fire();
        for (let i = 0; i < 12; i += 1) {
          state.steam.push({ x: 430 + (i % 4) * 30, y: 400 - i * 4, r: 5 + (i % 3) * 2, age: i * 0.1, life: 2.2, seed: i });
        }
        say(state, 'Raka', 'The match catches — blue flame, then gold. The wok is hot. Time to cook.');
      } else if (has(state, 'noodles') && !f.dishMie) {
        take(state, 'noodles');
        f.dishMie = true;
        give(state, 'mie');
        audio.sizzle();
        say(state, 'Raka', 'The mie hits the wok — sizzle, smoke, kecap manis! Mie Goreng, done, just like Nenek’s.');
      } else if (f.secretRevealed && has(state, 'rice') && has(state, 'egg') && has(state, 'kecap') && !f.dishNasi) {
        take(state, 'rice');
        take(state, 'egg');
        take(state, 'kecap');
        f.dishNasi = true;
        give(state, 'nasi');
        audio.sizzle();
        say(state, 'Raka', 'Rice, egg, kecap — the wok sings. Nasi Goreng Senja, the dish that won Nenek her first star.');
      } else if (f.dishMie && !f.servedMie) {
        say(state, 'Raka', 'The Mie Goreng waits on the plate. Serve it to Pak Darma while it is still steaming.');
      } else if (f.dishNasi && !f.servedNasi) {
        say(state, 'Raka', 'The Nasi Goreng Senja waits. This one I serve myself, with both hands.');
      } else {
        say(state, 'Raka', 'The wok is hot and ready. It has cooked a thousand nights; tonight is the last.');
      }
      break;
    }
    case 'kettle': {
      if (has(state, 'sugar') && has(state, 'tealeaves') && !f.dishTea) {
        take(state, 'sugar');
        take(state, 'tealeaves');
        f.dishTea = true;
        give(state, 'tea');
        audio.pour();
        say(state, 'Raka', 'Sugar in, tea leaves in, boiling water over — Es Teh Manis, sweet and cold as mountain spring.');
      } else if (!f.sugarTaken) {
        say(state, 'Raka', 'The kettle is empty. Sweet tea needs sugar — and Mimi sleeps on the only sack.');
      } else if (!has(state, 'tealeaves')) {
        say(state, 'Raka', 'Sugar, yes — but the dried tea leaves are in the dapur spice rack.');
      } else if (f.dishTea && !f.servedTea) {
        say(state, 'Raka', 'The Es Teh Manis is ready. Serve it to Pak Darma.');
      } else {
        say(state, 'Raka', 'The brass kettle, polished by forty years of hands. It remembers every brew.');
      }
      break;
    }
    case 'radio': {
      f.radioOn = !f.radioOn;
      audio.click();
      say(state, 'Raka', f.radioOn ? '♪ Kroncong drifts from the old radio — 88.4 FM, the same station Nenek loved.' : 'The radio goes quiet. Just the night, and the crickets, and the wok.');
      break;
    }
    case 'filter': {
      if (has(state, 'grounds') && !f.dishKopi) {
        take(state, 'grounds');
        f.dishKopi = true;
        give(state, 'kopi');
        audio.pour();
        say(state, 'Raka', 'Hot water through the grounds, slow and black — Kopi Tubruk, strong enough to wake the dead.');
      } else if (!f.groundsTaken) {
        say(state, 'Raka', 'The coffee filter waits for ground beans. The lesung in the dapur does the grinding.');
      } else if (f.dishKopi && !f.servedKopi) {
        say(state, 'Raka', 'The Kopi Tubruk is ready. Serve it — the last of the three.');
      } else {
        say(state, 'Raka', 'The V60, chipped at the rim. Nenek poured the same way every morning: slow, patient, no hurry.');
      }
      break;
    }
    case 'wayang': {
      if (!f.wayangSwung) {
        f.wayangSwung = true;
        state.wayangSwing = 1;
        audio.swing();
        say(state, 'Raka', 'The wayang swings on its string — and something glints behind it. A key!');
      } else if (!f.keyTaken) {
        f.keyTaken = true;
        give(state, 'key');
        audio.pickup();
        say(state, 'Raka', 'A small brass key, warm from the lamp. It must open Nenek’s recipe box.');
      } else {
        say(state, 'Raka', 'The wayang sways gently. Arjuna, mid-battle, watching over the warung as always.');
      }
      break;
    }
    case 'recipebox': {
      if (!f.boxOpen) {
        if (has(state, 'key')) {
          take(state, 'key');
          f.boxOpen = true;
          f.beansTaken = true;
          give(state, 'beans');
          audio.unlock();
          say(state, 'Raka', 'The box clicks open — Nenek’s coffee beans, and her note: “Kopi tubruk — air mendidih, kopi kasar, sabar.”');
        } else {
          say(state, 'Raka', 'Locked. Nenek’s recipe box — the key must be somewhere in this warung.');
        }
      } else {
        say(state, 'Raka', 'Nenek’s handwriting, faded but firm: “Kopi tubruk — air mendidih, kopi kasar, sabar.”');
      }
      break;
    }
    case 'darma': {
      const dish = readyDish(state);
      if (dish) {
        take(state, dish);
        f[SERVED_FLAG[dish]] = true;
        state.served += 1;
        audio.chime();
        note(state, `served ${dish} (${state.served}/4)`);
        if (dish === 'kopi') {
          f.secretRevealed = true;
          say(state, 'Pak Darma', secretLine(state));
        } else if (dish === 'nasi') {
          state.pendingEnding = true;
          state.endingAt = state.time + 2.5;
          say(state, 'Pak Darma', '“Just like hers. Forty years ago I gave her first star for this very dish. Tonight, I write about Warung Senja again.”');
        } else {
          say(state, 'Pak Darma', darmaLine(state));
        }
      } else {
        say(state, 'Pak Darma', darmaLine(state));
      }
      break;
    }
    case 'sugarsack': {
      if (!f.catFed) {
        if (has(state, 'fish')) {
          take(state, 'fish');
          f.catFed = true;
          state.cat.moved = true;
          state.cat.x = 900;
          state.cat.y = 585;
          audio.meow();
          say(state, 'Raka', 'Mimi sniffs the fish… stretches… and trots off to eat. The sugar sack is mine at last!');
        } else {
          state.cat.awake = has(state, 'fish');
          say(state, 'Raka', 'Mimi sleeps on the sugar sack, guarding it like treasure. She only moves for fish.');
        }
      } else if (!f.sugarTaken) {
        f.sugarTaken = true;
        give(state, 'sugar');
        audio.pickup();
        say(state, 'Raka', 'White sugar, a full scoop. Mimi watches from her fish, pretending not to care.');
      } else {
        say(state, 'Raka', 'The sack is empty now — just burlap and the smell of sugar.');
      }
      break;
    }
    case 'tungku': {
      if (!state.tungkuLit) {
        state.tungkuLit = true;
        audio.fire();
        say(state, 'Raka', 'The tungku catches — woodsmoke curls up, and the dapur warms like Nenek is here again.');
      } else {
        say(state, 'Raka', 'The pot simmers over the tungku. This is where Nenek cooked the rice for forty years.');
      }
      break;
    }
    case 'mortar': {
      if (has(state, 'beans') && !f.groundsTaken) {
        take(state, 'beans');
        f.groundsTaken = true;
        give(state, 'grounds');
        audio.click();
        say(state, 'Raka', 'Grind, grind — the lesung turns beans to fragrant grounds. The dapur smells like morning.');
      } else if (!f.beansTaken) {
        say(state, 'Raka', 'The lesung waits for coffee beans. They are locked in Nenek’s recipe box.');
      } else {
        say(state, 'Raka', 'The mortar is empty. The grounds are already ground.');
      }
      break;
    }
    case 'eggs': {
      if (f.secretRevealed && !f.eggTaken) {
        f.eggTaken = true;
        give(state, 'egg');
        audio.pickup();
        say(state, 'Raka', 'A brown egg from the basket. One more piece of the secret dish.');
      } else if (!f.secretRevealed) {
        say(state, 'Raka', 'Eggs for tomorrow’s breakfast. Nothing to cook with them — yet.');
      } else {
        say(state, 'Raka', 'The basket is empty.');
      }
      break;
    }
    case 'noodles': {
      if (!f.noodlesTaken) {
        f.noodlesTaken = true;
        give(state, 'noodles');
        audio.pickup();
        say(state, 'Raka', 'A nest of dried noodles. The kompor just needs to be lit first.');
      } else {
        say(state, 'Raka', 'The basket is empty.');
      }
      break;
    }
    case 'spices': {
      if (!f.teaLeavesTaken) {
        f.teaLeavesTaken = true;
        give(state, 'tealeaves');
        audio.pickup();
        say(state, 'Raka', 'Dried tea leaves from the rack — the good ones Nenek kept away from the damp.');
      } else {
        say(state, 'Raka', 'Chilies, turmeric, cumin, dried corn. The rack smells like every market in Java.');
      }
      break;
    }
    case 'waterjar': {
      say(state, 'Raka', 'Cool water from the tempayan. The kettle has its own — this one is for washing hands and luck.');
      break;
    }
    default: {
      say(state, 'Raka', 'Nothing here but the night and the smell of the warung.');
      break;
    }
  }
}
