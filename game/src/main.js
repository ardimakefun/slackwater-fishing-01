// SLACKWATER — read the surge, give slack, land it.
// Cast to a depth band, read the nibble tell, hook the true bite, then fight:
// reel only while tension sits in the green; release into every surge.
import { SPOTS, TIMES, SPECIES, GEAR, pickSpecies } from './world.js';
import { drawScene, drawLine, drawFish, text, panel, W, H, SURFACE } from './render.js';
import { drawHud, drawTension, drawCatchCard, drawShop, drawDayEnd } from './hud.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
let seed = 20261213;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const S = {
  t: 0, spot: 1, time: 2, tide: 'rising', phase: 'aim', // aim|charging|casting|waiting|bite|fight|caught|dayend
  power: 0, aimX: 820, lure: { x: 0, y: 0, active: false, vx: 0, vy: 0, depth: 1 },
  bobberDip: 0, waitT: 0, biteAt: 0, nibbleAt: 0, hooked: null, tension: 0,
  reeling: false, surgeWarn: false, surgeT: 0, steer: 0,
  day: 1, castsLeft: 14, caughtToday: 0, shells: 20, ledgerValue: 0, goal: 220,
  catchLog: [], speciesSeen: new Set(), bestKg: {}, lastCatch: null,
  gear: { rod: 0, line: 0, lure: 0, net: 0 }, shopOpen: false,
  ambient: [], bubbles: [], particles: [], snags: [], buttons: [],
  prompt: '', message: '', messageUntil: 0, rodTip: null, greenZone: [0.38, 0.72],
};
function say(msg, secs = 3) { S.message = msg; S.messageUntil = S.t + secs; }
function refreshAmbient() {
  S.ambient = [];
  const pool = SPECIES.filter(s => s.spot === S.spot);
  for (let i = 0; i < 7; i++) {
    const sp = pool[i % pool.length];
    S.ambient.push({ sp, x: 260 + rnd() * 940, y: SURFACE + 70 + sp.depth * 128 + rnd() * 70,
      dir: rnd() > 0.5 ? 1 : -1, scale: 0.55 + rnd() * 0.5, phase: rnd() * 9 });
  }
  S.snags = S.spot === 1 ? [{ x: 560, h: 120 }, { x: 1020, h: 150 }]
    : S.spot === 0 ? [{ x: 880, h: 105 }] : [{ x: 620, h: 130 }];
}
function burst(x, y, color, n = 18, speed = 130) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, v = speed * (0.3 + rnd());
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, r: 2 + rnd() * 3.5, life: 1, color });
  }
}
function startCast() {
  const reach = 520 + S.power * (430 + S.gear.rod * 60);
  S.lure = { x: 505, y: 66, active: true, vx: reach * 0.92, vy: -330 - S.power * 190, depth: S.lure.depth };
  S.phase = 'casting'; sfx.cast();
}
function lureLands() {
  S.lure.y = SURFACE + 4; sfx.splash(); burst(S.lure.x, SURFACE, '#dff6ff', 22, 150);
  S.phase = 'waiting'; S.waitT = 0;
  S.biteAt = 2.2 + rnd() * 3.2; S.nibbleAt = 0.9 + rnd() * 1.2;
  // chosen now so its tell can be shown honestly before the bite
  S.pending = pickSpecies(S.spot, S.time, S.lure.depth, S.gear.lure, rnd);
}
function hookSet() {
  const sp = S.pending;
  S.hooked = { sp, x: S.lure.x, y: S.lure.y, dir: S.lure.x > 760 ? -1 : 1,
    stamina: 1, dist: clamp((S.lure.x - 420) / 46, 5, 19), surgeIn: 2.4 + rnd() * 2 };
  S.tension = 0.45; S.phase = 'fight'; sfx.bite();
  burst(S.lure.x, S.lure.y, '#ffd76e', 26, 180);
  say(`Hooked: ${sp.name}! Reel in the green — release on the surge.`, 3.5);
}
function endFight(kind) {
  const sp = S.hooked?.sp; S.hooked = null; S.lure.active = false; S.reeling = false;
  if (kind === 'caught') {
    const kg = sp.kg * (0.75 + rnd() * 0.7), value = Math.round(sp.value * (kg / sp.kg));
    S.lastCatch = { sp, kg, value }; S.caughtToday++; S.ledgerValue += value; S.shells += value;
    S.catchLog.push({ name: sp.name, kg, value }); S.speciesSeen.add(sp.name);
    S.bestKg[sp.name] = Math.max(S.bestKg[sp.name] || 0, kg);
    S.phase = 'caught'; sfx.caught(); sfx.coin();
    burst(360, SURFACE - 60, '#ffd76e', 34, 210);
  } else if (kind === 'snap') { S.phase = 'aim'; sfx.snap(); say('The line snapped — release earlier on the surge.', 3.5); }
  else if (kind === 'snag') { S.phase = 'aim'; sfx.lost(); say('Snagged! Steer with A/D away from the rocks.', 3.5); }
  else { S.phase = 'aim'; sfx.lost(); say('It shook free — keep tension out of the pale slack zone.', 3.5); }
  advanceClock();
}
function advanceClock() {
  S.castsLeft--;
  if (S.castsLeft % 4 === 0) { S.time = (S.time + 1) % 4; S.tide = S.tide === 'rising' ? 'falling' : 'rising'; refreshAmbient(); }
  if (S.castsLeft <= 0 && S.phase !== 'caught') S.phase = 'dayend';
}
function nextDay() {
  S.day++; S.castsLeft = 14; S.caughtToday = 0; S.ledgerValue = 0; S.catchLog = [];
  S.goal = 220 + (S.day - 1) * 60; S.time = 0; S.phase = 'aim'; refreshAmbient();
  say(`Day ${S.day} — dawn on the ${SPOTS[S.spot].name}. Goal ${S.goal} shells.`, 4);
}
function setSpot(i) {
  if (S.phase === 'fight' || S.phase === 'waiting' || S.phase === 'bite') return;
  S.spot = i; S.lure.active = false; if (S.phase !== 'caught') S.phase = 'aim';
  refreshAmbient(); say(`${SPOTS[i].name} — ${SPOTS[i].note}`, 3);
}
// ---- update ----
function update(dt) {
  S.t += dt;
  S.greenZone = [0.36 - S.gear.line * 0.03, 0.72 + S.gear.line * 0.045];
  for (const f of S.ambient) {
    f.x += f.dir * (16 + SPOTS[S.spot].current * 22) * dt;
    f.y += Math.sin(S.t * 1.6 + f.phase) * 7 * dt;
    if (f.x > W + 90) f.x = -90; if (f.x < -90) f.x = W + 90;
  }
  if (rnd() < 0.25) S.bubbles.push({ x: 80 + rnd() * 1120, y: H - 40, r: 2 + rnd() * 4, v: 26 + rnd() * 40 });
  S.bubbles = S.bubbles.filter(b => (b.y -= b.v * dt) > SURFACE + 8);
  S.particles = S.particles.filter(p => {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt * 1.15; return p.life > 0;
  });
  S.bobberDip = Math.max(0, S.bobberDip - dt * 26);
  const prompts = {
    aim: `HOLD mouse/SPACE to charge · release to cast · W/S lure depth · ${S.castsLeft} casts left today`,
    charging: 'Release to cast — longer hold, farther lure',
    casting: '…', waiting: `Watch the bobber: nibbles lie, the true bite dips deep. Jiggle with W/S.`,
    bite: '!! TRUE BITE — SPACE / CLICK NOW!', fight: 'HOLD to reel in the green · RELEASE on surge · A/D steer from snags',
    caught: '', dayend: '',
  };
  S.prompt = S.shopOpen ? '' : (S.phase === 'waiting' && S.tellMsg ? S.tellMsg : prompts[S.phase]);
  if (S.phase === 'charging') S.power = clamp(S.power + dt * 0.85, 0, 1);
  if (S.phase === 'casting') {
    const L = S.lure; L.vy += 620 * dt; L.x += L.vx * dt; L.y += L.vy * dt;
    if (L.y >= SURFACE && L.vy > 0) lureLands();
  }
  if (S.phase === 'waiting') {
    S.waitT += dt;
    const targetY = SURFACE + 62 + S.lure.depth * 128;
    S.lure.y += (targetY - S.lure.y) * Math.min(1, dt * 1.6);
    S.lure.x += SPOTS[S.spot].current * 13 * dt; // current drags the lure
    if (S.waitT >= S.nibbleAt && S.waitT < S.biteAt) {
      S.nibbleAt = S.waitT + 0.7 + rnd() * 0.9; S.bobberDip = 7; sfx.nibble();
      burst(S.lure.x, SURFACE, '#dff6ff', 5, 60);
      if (S.pending) S.tellMsg = `Tell: ${S.pending.tell}… wait for the deep dip.`;
    }
    if (S.waitT >= S.biteAt) { S.phase = 'bite'; S.biteT = 0; S.bobberDip = 22; sfx.bite(); burst(S.lure.x, SURFACE, '#ffffff', 30, 190); }
  }
  if (S.phase === 'bite') {
    S.biteT += dt; S.bobberDip = 22;
    if (S.biteT > 1.05) { S.lure.active = false; S.phase = 'aim'; sfx.lost(); say('Too slow — it spat the lure. Watch for the deep dip.', 3); advanceClock(); }
  }
  if (S.phase === 'fight' && S.hooked) {
    const hk = S.hooked, sp = hk.sp;
    hk.surgeIn -= dt;
    S.surgeWarn = hk.surgeIn < 0.65 && hk.surgeIn > 0;
    const surging = hk.surgeIn <= 0 && hk.surgeIn > -0.85;
    S.surging = surging;
    if (hk.surgeIn <= -0.85) { hk.surgeIn = 2.1 + rnd() * 2.2 - sp.surge * 0.35; hk.dir *= rnd() > 0.35 ? -1 : 1; }
    if (S.surgeWarn && !S._warned) { sfx.surge(); S._warned = true; }
    if (!S.surgeWarn) S._warned = false;
    // tension: reeling + surge raise it, giving slack drops it fast
    let dT = S.reeling ? 0.34 : -0.85;
    if (surging) dT += sp.surge * (S.reeling ? 0.85 : 0.28) * (1 - S.gear.rod * 0.12);
    S.tension = clamp(S.tension + dT * dt, 0, 1.12);
    if (S.reeling && rnd() < 0.5) sfx.reel();
    const inGreen = S.tension >= S.greenZone[0] && S.tension <= S.greenZone[1];
    if (inGreen) { hk.stamina -= dt * (0.085 + (S.reeling ? 0.05 : 0)); hk.dist -= dt * (S.reeling ? 1.15 : 0.25); }
    else if (S.tension < S.greenZone[0]) { hk.stamina = clamp(hk.stamina + dt * 0.045, 0, 1); hk.dist += dt * 0.55; }
    else hk.dist -= dt * 0.5;
    // fish movement: runs, steered by rod angle, current pushes it
    const speed = (surging ? 235 : 78) * sp.surge;
    hk.x += hk.dir * speed * dt + S.steer * 150 * dt + SPOTS[S.spot].current * 26 * dt;
    hk.y += Math.sin(S.t * 3.1) * 46 * dt + (surging ? -34 * dt : 10 * dt);
    hk.x = clamp(hk.x, 400, 1210); hk.y = clamp(hk.y, SURFACE + 56, H - 92);
    if (hk.x <= 405 || hk.x >= 1205) hk.dir *= -1;
    S.lure.x = hk.x + hk.dir * 80 * sp.size; S.lure.y = hk.y + 4; // hook in the mouth
    if (rnd() < 0.6) burst(hk.x, hk.y, '#cfeeff', 2, 55);
    if (S.tension >= 1.1) return endFight('snap');
    for (const sn of S.snags) if (Math.abs(hk.x - sn.x) < 46 && hk.y > H - 70 - sn.h) return endFight('snag');
    if (hk.stamina <= 0 || hk.dist <= 1.6 - S.gear.net * 0.35) return endFight('caught');
    if (hk.dist > 24) return endFight('escaped');
  }
}
// ---- draw ----
function draw() {
  drawScene(c, S);
  if (!S.shopOpen && (S.phase === 'aim' || S.phase === 'charging')) {
    // cast arc preview + depth band marker
    const reach = 520 + (S.phase === 'charging' ? S.power : 0.45) * (430 + S.gear.rod * 60);
    const tx = clamp(505 + reach * 0.92 * 0.86, 560, 1230);
    c.save(); c.setLineDash([4, 10]); c.strokeStyle = 'rgba(255,247,232,0.75)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(505, 66);
    c.quadraticCurveTo((505 + tx) / 2, -90, tx, SURFACE); c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#ffd76e'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(tx, SURFACE + 6, 34, 9, 0, 0, Math.PI * 2); c.stroke();
    const dy = SURFACE + 62 + S.lure.depth * 128;
    c.beginPath(); c.ellipse(tx, dy, 30, 8, 0, 0, Math.PI * 2); c.stroke();
    c.setLineDash([3, 8]); c.beginPath(); c.moveTo(tx, SURFACE + 10); c.lineTo(tx, dy); c.stroke();
    c.restore();
    text(c, ['SHALLOW', 'MID-WATER', 'DEEP'][S.lure.depth], tx, dy - 24, 15, '#ffd76e', 'center');
    if (S.phase === 'charging') {
      panel(c, 330, 116, 300, 46, 0.9);
      text(c, 'CAST POWER', 348, 139, 15, '#ffd9a0');
      c.fillStyle = 'rgba(255,247,232,0.2)'; c.fillRect(452, 128, 160, 20);
      c.fillStyle = '#57c785'; c.fillRect(452, 128, 160 * S.power, 20);
    }
  }
  if (S.phase !== 'fight') drawLine(c, S);
  if ((S.phase === 'waiting' || S.phase === 'bite') && S.pending) {
    // the fish that is reading your lure, mouth at the jig
    const px = S.lure.x - 58 * S.pending.size, py = S.lure.y + 8 + Math.sin(S.t * 5) * 4;
    drawFish(c, S.pending, px, py, 0.95, 1, S.t, S.phase === 'bite');
    if (S.phase === 'bite') text(c, S.pending.name + ' takes it!', px, py - 86, 19, '#ffd9a0', 'center');
  }
  if (S.phase === 'fight' && S.hooked) {
    const hk = S.hooked;
    drawFish(c, hk.sp, hk.x, hk.y, 1.18, hk.dir, S.t, true);
    drawLine(c, S); // line + hook over the fish, ending in its mouth
    if (S.surgeWarn) {
      text(c, hk.dir > 0 ? 'SURGE →' : '← SURGE', hk.x + 150, hk.y - 96, 26, '#ffb59e', 'center');
      text(c, 'RELEASE!', hk.x + 150, hk.y - 66, 20, '#fff7e8', 'center');
    }
    text(c, `${hk.sp.name} · ${hk.dist.toFixed(1)} m`, hk.x, hk.y + 78, 17, '#fff7e8', 'center');
  }
  if (S.phase === 'bite') text(c, '!!', S.lure.x, SURFACE - 52, 54, '#ffd76e', 'center');
  drawHud(c, S); drawTension(c, S); drawCatchCard(c, S); drawDayEnd(c, S); drawShop(c, S);
}
// ---- input ----
const keys = {};
function press() {
  if (S.shopOpen) return;
  if (S.phase === 'aim') { S.phase = 'charging'; S.power = 0; }
  else if (S.phase === 'bite') hookSet();
  else if (S.phase === 'fight') S.reeling = true;
  else if (S.phase === 'caught') { S.phase = S.castsLeft <= 0 ? 'dayend' : 'aim'; }
  else if (S.phase === 'dayend') nextDay();
}
function release() {
  if (S.phase === 'charging') startCast();
  if (S.phase === 'fight') S.reeling = false;
}
canvas.addEventListener('mousedown', e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  for (const b of [...S.buttons].reverse()) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id.startsWith('spot')) return setSpot(+b.id.slice(4));
      if (b.id === 'shop') { S.shopOpen = !S.shopOpen; return; }
      if (b.id.startsWith('gear:') && S.shopOpen) {
        const g = GEAR.find(g => g.id === b.id.slice(5)), lvl = S.gear[g.id], cost = g.base * (lvl + 1);
        if (lvl < 3 && S.shells >= cost) { S.shells -= cost; S.gear[g.id]++; sfx.coin(); say(`${g.name} Lv${lvl + 1}!`, 2.5); }
        return;
      }
    }
  }
  press();
});
window.addEventListener('mouseup', release);
canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  S.aimX = (e.clientX - r.left) * W / r.width;
});
window.addEventListener('keydown', e => {
  if (e.repeat) return; keys[e.key.toLowerCase()] = true;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); press(); }
  if (k === '1' || k === '2' || k === '3') setSpot(+k - 1);
  if (k === 'b') S.shopOpen = !S.shopOpen;
  if (k === 'escape') S.shopOpen = false;
  if (k === 'm') say(toggleMute() ? 'Sound off' : 'Sound on', 1.5);
  if (k === 'w' || k === 'arrowup') S.lure.depth = clamp(S.lure.depth - 1, 0, 2);
  if (k === 's' || k === 'arrowdown') S.lure.depth = clamp(S.lure.depth + 1, 0, 2);
  S.steer = (keys['a'] || keys['arrowleft'] ? -1 : 0) + (keys['d'] || keys['arrowright'] ? 1 : 0);
});
window.addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = false;
  if (e.key === ' ') release();
  S.steer = (keys['a'] || keys['arrowleft'] ? -1 : 0) + (keys['d'] || keys['arrowright'] ? 1 : 0);
});
// ---- screenshot states: real game states, staged deterministically ----
function stageShot(n) {
  S.speciesSeen = new Set(['Ember Perch', 'Copper Bream', 'Arch Lanternfish', 'Violet Trevally', 'Star Koi', 'Moon Mothfish']);
  S.bestKg = { 'Ember Perch': 0.52, 'Copper Bream': 1.1, 'Arch Lanternfish': 0.74, 'Violet Trevally': 2.2, 'Star Koi': 1.5, 'Moon Mothfish': 0.6 };
  S.catchLog = [
    { name: 'Ember Perch', kg: 0.52, value: 10 }, { name: 'Copper Bream', kg: 1.1, value: 17 },
    { name: 'Violet Trevally', kg: 2.2, value: 32 }, { name: 'Arch Lanternfish', kg: 0.74, value: 27 }];
  S.caughtToday = 4; S.ledgerValue = 86; S.shells = 106; S.castsLeft = 9; S.day = 2; S.goal = 280;
  if (n === 1) { // COVER: dusk arch, big trevally surging, tension in the green
    S.spot = 1; S.time = 2; refreshAmbient();
    const sp = SPECIES.find(s => s.name === 'Violet Trevally');
    S.phase = 'fight'; S.tension = 0.62; S.reeling = true; S.surgeWarn = true;
    S.hooked = { sp, x: 850, y: 420, dir: 1, stamina: 0.55, dist: 8.4, surgeIn: 0.4 };
    S.lure = { x: 938, y: 424, active: true, depth: 1 };
    S.ambient = S.ambient.filter(f => f.x < 680); // keep the hero fish clear
    S.gear = { rod: 1, line: 1, lure: 0, net: 0 };
    say('Violet Trevally surges for the arch — give slack!', 99);
  } else if (n === 2) { // dawn kelp: true bite, bobber deep
    S.spot = 0; S.time = 0; refreshAmbient();
    S.phase = 'bite'; S.biteT = 0.2; S.bobberDip = 22;
    S.pending = SPECIES.find(s => s.name === 'Kelp Ribbonfish');
    S.lure = { x: 880, y: SURFACE + 190, active: true, depth: 1 };
    S.ambient = S.ambient.filter(f => Math.abs(f.x - 820) > 190);
    S.caughtToday = 2; S.ledgerValue = 27; S.shells = 47;
  } else if (n === 3) { // landed + counted, catch card over noon arch
    S.spot = 1; S.time = 1; refreshAmbient();
    const sp = SPECIES.find(s => s.name === 'Stoneback Grouper');
    S.speciesSeen.add(sp.name); S.bestKg[sp.name] = 4.1;
    S.catchLog.push({ name: sp.name, kg: 4.1, value: 41 });
    S.caughtToday = 5; S.ledgerValue = 127; S.shells = 147;
    S.lastCatch = { sp, kg: 4.1, value: 41 }; S.phase = 'caught';
  } else { // night moonpool ledger & shop over the water
    S.spot = 2; S.time = 3; refreshAmbient();
    S.phase = 'aim'; S.shopOpen = true;
    S.gear = { rod: 1, line: 1, lure: 0, net: 0 };
  }
  for (let i = 0; i < 26; i++) S.bubbles.push({ x: 120 + rnd() * 1080, y: SURFACE + 40 + rnd() * 420, r: 2 + rnd() * 4, v: 30 });
  S.t = 12.5;
}
window.SLACKWATER = S; // live state, handy for play-testing in devtools
const shot = new URLSearchParams(location.search).get('shot');
refreshAmbient();
if (shot) { stageShot(+shot); update(0.001); draw(); document.title = 'slackwater-ready-' + shot; }
else {
  say('Dusk at the Sunken Arch. Hold to charge a cast — depth with W/S.', 5);
  let last = performance.now();
  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!S.shopOpen) update(dt); else S.t += dt;
    draw(); requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
