// The Last Order at Warung Senja — v2. Constants for the night: the canvas,
// the walk line, the two rooms, and the warm amber / deep teal palette of a
// Javanese warung at dusk. Everything the painter needs, nothing it must guess.
export const W = 1280;
export const H = 720;
export const WALK_Y = 600;
export const WALK_SPEED = 260;
export const FLOOR_TOP = 560;
export const STRIP_Y = 652;
export const ROOM_FRONT = 'warung';
export const ROOM_BACK = 'dapur';

// A small seeded PRNG so the night sky, the wood grain and the steam are
// identical on every load with the same ?seed=.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Palette: lamp amber against night teal, with wood browns for the warung.
export const PAL = {
  nightTop: '#0b2233',
  nightMid: '#123043',
  nightLow: '#1a3a44',
  skyGlow: '#f7c873',
  moon: '#f6e3ac',
  woodDark: '#3a2417',
  wood: '#5a3a22',
  woodLight: '#7a5230',
  woodPale: '#a67c4e',
  tile: '#274b52',
  tileDark: '#1d3a40',
  counter: '#6b4426',
  counterTop: '#8a5f36',
  amber: '#ffb347',
  gold: '#ffd98a',
  cream: '#f3e2c2',
  ink: '#2a1a0e',
  teal: '#8aa8a0',
  red: '#b8452f',
  green: '#5d7a3a',
  fire: '#ff7a2f',
  fireCore: '#ffd23e',
};

export const SERIF = 'Georgia, "Times New Roman", serif';
export const SANS = '"Trebuchet MS", Verdana, sans-serif';
