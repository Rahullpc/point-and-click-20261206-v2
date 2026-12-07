// The Last Order at Warung Senja — v2. The whole night in one plain object:
// where Raka stands, which room he is in, what he carries, what the warung
// remembers, and which of the four dishes are cooked, served, or still only
// a wish. The camera lets a screenshot frame a moment instead of the whole room.
import { WALK_Y, ROOM_FRONT, mulberry32 } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_ENDING = 'ending';

export const TOTAL_DISHES = 4;

/** A fresh night at the warung. Raka starts by the stove, carrying only what Nenek left him. */
export function createState(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 110; i += 1) {
    stars.push({ x: rng() * 1280, y: rng() * 260, r: 0.6 + rng() * 1.7, tw: rng() * Math.PI * 2 });
  }
  // Wood-grain strokes for the counter and floor, fixed by the seed.
  const grain = [];
  for (let i = 0; i < 320; i += 1) {
    grain.push({ x: rng() * 1280, y: 380 + rng() * 260, w: 10 + rng() * 55, a: 0.03 + rng() * 0.07 });
  }
  return {
    seed,
    rng,
    stars,
    grain,
    screen: SCREEN_TITLE,
    room: ROOM_FRONT,
    time: 0,
    // Raka, the young cook — big enough to read at contact-sheet size.
    player: { x: 430, y: WALK_Y, targetX: 430, facing: 1, walking: false, step: 0 },
    // What Raka carries; the strip always shows at least the first two.
    inventory: ['matches', 'spoon'],
    selected: null,
    hover: null,
    labels: false,
    muted: false,
    // One line of dialogue at a time, with its speaker.
    dialogue: null,
    dialogueUntil: 0,
    // The camera: world point (cx, cy) at screen centre, scaled by s.
    // s = 1 shows the whole warung; shots zoom into a moment.
    camera: { cx: 640, cy: 380, s: 1, tx: 640, ty: 380, ts: 1 },
    // The warung remembers everything Pak Darma is owed.
    flags: {
      fishTaken: false,
      catFed: false,
      sugarTaken: false,
      teaLeavesTaken: false,
      dishTea: false,
      sackMoved: false,
      oilTaken: false,
      stoveOiled: false,
      stoveLit: false,
      noodlesTaken: false,
      dishMie: false,
      wayangSwung: false,
      keyTaken: false,
      boxOpen: false,
      beansTaken: false,
      groundsTaken: false,
      dishKopi: false,
      servedTea: false,
      servedMie: false,
      servedKopi: false,
      secretRevealed: false,
      riceTaken: false,
      eggTaken: false,
      kecapTaken: false,
      dishNasi: false,
      servedNasi: false,
      radioOn: true,
    },
    served: 0,
    // Steam above the wok and kettle, embers over the tungku, fireflies outside.
    steam: [],
    embers: [],
    fireflies: [],
    // Mimi the cat: asleep on the sugar sack until a fish changes her mind.
    cat: { x: 1160, y: 528, moved: false, nap: 0, awake: false },
    // The wayang puppet swings when touched, revealing the key behind it.
    wayangSwing: 0,
    wayangAngle: 0,
    // The tungku fire in the back kitchen, once it is lit.
    tungkuLit: false,
    // A short log the play-test reads to prove the night really happened.
    log: [],
  };
}

/** Note an event in the state log (and nowhere else). */
export function note(state, text) {
  state.log.push(`${state.time.toFixed(1)}s ${text}`);
  if (state.log.length > 200) state.log.shift();
}

/** The four dishes, in the order Nenek wrote them on the menu board. */
export function dishList(state) {
  return [
    { id: 'tea', name: 'Es Teh Manis', made: state.flags.dishTea, served: state.flags.servedTea },
    { id: 'mie', name: 'Mie Goreng', made: state.flags.dishMie, served: state.flags.servedMie },
    { id: 'kopi', name: 'Kopi Tubruk', made: state.flags.dishKopi, served: state.flags.servedKopi },
    { id: 'nasi', name: 'Nasi Goreng Senja', made: state.flags.dishNasi, served: state.flags.servedNasi, secret: true },
  ];
}

/** True once every dish has been served and the ending may begin. */
export function allServed(state) {
  return state.flags.servedTea && state.flags.servedMie && state.flags.servedKopi && state.flags.servedNasi;
}

/** The dish currently cooked and waiting in the strip, if any. */
export function readyDish(state) {
  for (const id of ['tea', 'mie', 'kopi', 'nasi']) {
    if (state.inventory.includes(id)) return id;
  }
  return null;
}
