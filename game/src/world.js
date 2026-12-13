// SLACKWATER world data: three tide spots, four times of day, twelve species.
// Spot + time + lure depth decide what bites; gear changes the cast and fight.
export const SPOTS = [
  { id: 'kelp', name: 'Kelp Shallows', sign: 'KELP SHALLOWS', current: 0.35,
    sky: ['#ffd9a0', '#ff9e7d', '#7fc8bc'], water: ['#2e8f86', '#14555e', '#0a2e3d'],
    note: 'warm shallows · gentle current · dawn feeders' },
  { id: 'arch', name: 'Sunken Arch', sign: 'SUNKEN ARCH', current: 0.8,
    sky: ['#ffe3b3', '#f7a56b', '#5b7fb8'], water: ['#1f7a8c', '#0f4a63', '#07263d'],
    note: 'stone arch · cross-current · snags below' },
  { id: 'moon', name: 'Moonpool', sign: 'MOONPOOL', current: 0.55,
    sky: ['#2b2a5e', '#4a3a7a', '#1d4a5e'], water: ['#14506b', '#0a2f4d', '#041a30'],
    note: 'night pool · glowing lures · rare deep fish' },
];
export const TIMES = ['Dawn', 'Noon', 'Dusk', 'Night'];
// depth: 0 shallow, 1 mid, 2 deep. surge: how hard it runs. tell: its bite tell.
export const SPECIES = [
  { name: 'Ember Perch', spot: 0, time: [0, 1], depth: 0, size: 0.7, kg: 0.4, value: 8, surge: 0.5,
    body: '#f28c4b', belly: '#ffd9a8', fin: '#c75b39', pattern: 'bars', tell: 'three quick nibbles' },
  { name: 'Glass Minnow', spot: 0, time: [0, 1, 2], depth: 0, size: 0.5, kg: 0.15, value: 5, surge: 0.35,
    body: '#bfe8e2', belly: '#ffffff', fin: '#7fc8bc', pattern: 'shine', tell: 'a silver flicker' },
  { name: 'Kelp Ribbonfish', spot: 0, time: [0, 2, 3], depth: 1, size: 1.15, kg: 1.1, value: 18, surge: 0.8,
    body: '#3f9e6e', belly: '#cdeac0', fin: '#256b47', pattern: 'ribbon', tell: 'the kelp sways twice' },
  { name: 'Copper Bream', spot: 0, time: [1, 2], depth: 1, size: 0.85, kg: 0.9, value: 14, surge: 0.65,
    body: '#c97b4a', belly: '#f2c894', fin: '#8f4f2c', pattern: 'scales', tell: 'one slow, heavy dip' },
  { name: 'Arch Lanternfish', spot: 1, time: [2, 3], depth: 1, size: 0.8, kg: 0.6, value: 22, surge: 0.7,
    body: '#3a6ea8', belly: '#ffe9a8', fin: '#f2b04b', pattern: 'lantern', tell: 'a light blinks under the arch' },
  { name: 'Stoneback Grouper', spot: 1, time: [1, 2], depth: 2, size: 1.35, kg: 3.4, value: 34, surge: 1.25,
    body: '#6b7a6e', belly: '#c9cfb8', fin: '#46544a', pattern: 'mottle', tell: 'the line goes suddenly slack' },
  { name: 'Violet Trevally', spot: 1, time: [0, 1, 2], depth: 1, size: 1.1, kg: 1.8, value: 26, surge: 1.05,
    body: '#7a5fb8', belly: '#d9ccf5', fin: '#4a3578', pattern: 'stripe', tell: 'a violet flash, then stillness' },
  { name: 'Silt Catfish', spot: 1, time: [3, 0], depth: 2, size: 1.2, kg: 2.2, value: 24, surge: 0.9,
    body: '#5e5a6e', belly: '#b8b2c4', fin: '#3a3648', pattern: 'whiskers', tell: 'mud puffs from the bottom' },
  { name: 'Moon Mothfish', spot: 2, time: [3], depth: 0, size: 0.9, kg: 0.5, value: 40, surge: 0.75,
    body: '#e8e4f5', belly: '#ffffff', fin: '#b8a8e8', pattern: 'moth', tell: 'wings brush the surface' },
  { name: 'Ink Eel', spot: 2, time: [3, 2], depth: 2, size: 1.45, kg: 1.6, value: 38, surge: 1.15,
    body: '#23233d', belly: '#5e5a8a', fin: '#12122a', pattern: 'eel', tell: 'a black ribbon circles the lure' },
  { name: 'Star Koi', spot: 2, time: [3, 0], depth: 1, size: 1.05, kg: 1.3, value: 55, surge: 0.95,
    body: '#f5f0e6', belly: '#ffffff', fin: '#e85d4b', pattern: 'stars', tell: 'gold stars drift upward' },
  { name: 'Old Slackwater', spot: 2, time: [3], depth: 2, size: 1.8, kg: 6.5, value: 120, surge: 1.6,
    body: '#1d4a5e', belly: '#ffd9a0', fin: '#0a2e3d', pattern: 'legend', tell: 'the whole pool holds its breath' },
];
export const GEAR = [
  { id: 'rod', name: 'Bendwood Rod', desc: 'longer casts, softer surges', base: 30 },
  { id: 'line', name: 'Braided Line', desc: 'wider green tension zone', base: 25 },
  { id: 'lure', name: 'Glow Lure', desc: 'rarer fish notice you', base: 35 },
  { id: 'net', name: 'Wide Net', desc: 'land fish from farther out', base: 20 },
];
export function pickSpecies(spot, time, depth, lureLevel, rnd) {
  const pool = SPECIES.filter(s => s.spot === spot && s.time.includes(time));
  const weighted = [];
  for (const s of pool) {
    let w = s.depth === depth ? 5 : 1.4;
    if (s.value >= 38) w *= 0.45 + lureLevel * 0.35;
    weighted.push([s, w]);
  }
  let total = weighted.reduce((a, [, w]) => a + w, 0), r = rnd() * total;
  for (const [s, w] of weighted) { r -= w; if (r <= 0) return s; }
  return weighted[weighted.length - 1][0];
}
