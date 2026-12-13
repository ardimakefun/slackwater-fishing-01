// SLACKWATER renderer: a painted tide-pool diorama on one canvas.
// Sky + dock above the waterline, the whole fight visible below it.
import { SPOTS, TIMES } from './world.js';
export const W = 1280, H = 720, SURFACE = 208;
const TAU = Math.PI * 2;
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g;
}
function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function panel(c, x, y, w, h, alpha = 0.88) {
  c.save(); c.fillStyle = `rgba(8,32,44,${alpha})`; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = 'rgba(255,217,160,0.55)'; c.lineWidth = 1.5; c.stroke(); c.restore();
}
export function text(c, s, x, y, size = 16, color = '#fff7e8', align = 'left', weight = 700) {
  c.save(); c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 4; c.shadowOffsetY = 1;
  c.fillStyle = color; c.fillText(s, x, y); c.restore();
}
// One fish, drawn from its species: body, belly, tail, fins, pattern, eye.
export function drawFish(c, sp, x, y, scale, dir, t, hooked = false) {
  // species silhouette: eels/ribbons long and thin, grouper deep-bodied,
  // minnows slim, mothfish broad-winged — not one oval for all twelve
  const shape = { eel: [1.3, 0.42], ribbon: [1.25, 0.5], mottle: [0.95, 1.3],
    shine: [0.85, 0.68], moth: [1.0, 0.95], whiskers: [1.05, 0.9] }[sp.pattern] || [1, 1];
  const L = 132 * sp.size * scale * shape[0], B = L * 0.27 * shape[1];
  c.save(); c.translate(x, y); c.scale(dir, 1);
  const wag = Math.sin(t * (hooked ? 11 : 5) + x * 0.01) * (hooked ? 0.22 : 0.1);
  c.rotate(wag * 0.35);
  // tail
  c.fillStyle = sp.fin; c.beginPath();
  c.moveTo(-L * 0.42, 0);
  c.quadraticCurveTo(-L * 0.7, -B * (1.25 + wag), -L * 0.8, -B * 1.5);
  c.quadraticCurveTo(-L * 0.6, 0, -L * 0.8, B * 1.5);
  c.quadraticCurveTo(-L * 0.7, B * (1.25 - wag), -L * 0.42, 0); c.fill();
  // body (path kept so species patterns clip to the body, not the fins)
  const bodyPath = () => {
    c.beginPath();
    c.moveTo(L * 0.52, 0);
    c.quadraticCurveTo(L * 0.28, -B * 1.05, -L * 0.1, -B * 0.82);
    c.quadraticCurveTo(-L * 0.48, -B * 0.5, -L * 0.48, 0);
    c.quadraticCurveTo(-L * 0.48, B * 0.5, -L * 0.1, B * 0.82);
    c.quadraticCurveTo(L * 0.28, B * 1.05, L * 0.52, 0); c.closePath();
  };
  const g = grad(c, 0, -B, 0, B, [sp.body, sp.belly]);
  c.fillStyle = g; bodyPath(); c.fill();
  // dorsal + pectoral fins
  c.fillStyle = sp.fin; c.globalAlpha = 0.9; c.beginPath();
  c.moveTo(-L * 0.05, -B * 0.8); c.quadraticCurveTo(L * 0.12, -B * 1.3, L * 0.3, -B * 0.75);
  c.quadraticCurveTo(L * 0.1, -B * 0.55, -L * 0.05, -B * 0.8); c.fill();
  c.beginPath(); c.moveTo(L * 0.08, B * 0.35);
  c.quadraticCurveTo(-L * 0.08, B * 1.25, -L * 0.22, B * 0.95);
  c.quadraticCurveTo(-L * 0.05, B * 0.5, L * 0.08, B * 0.35); c.fill();
  c.globalAlpha = 1;
  // patterns, clipped to the body path
  c.save(); bodyPath(); c.clip();
  // gill curve + back highlight for volume
  c.strokeStyle = 'rgba(16,34,46,0.35)'; c.lineWidth = 2.5; c.beginPath();
  c.arc(L * 0.22, 0, B * 0.72, -1.1, 1.1); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.28)';
  c.beginPath(); c.ellipse(-L * 0.02, -B * 0.55, L * 0.34, B * 0.3, -0.12, 0, TAU); c.fill();
  if (sp.pattern === 'bars' || sp.pattern === 'stripe') {
    c.fillStyle = sp.fin; c.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) c.fillRect(-L * 0.3 + i * L * 0.18, -B, L * 0.07, B * 2);
  } else if (sp.pattern === 'stars' || sp.pattern === 'lantern' || sp.pattern === 'legend') {
    c.fillStyle = '#ffd76e';
    for (let i = 0; i < 9; i++) {
      const sx = -L * 0.35 + ((i * 37) % 70) / 100 * L, sy = -B * 0.6 + ((i * 53) % 100) / 100 * B * 1.2;
      c.beginPath(); c.arc(sx, sy, 3.2, 0, TAU); c.fill();
    }
    if (sp.pattern !== 'stars') { c.globalAlpha = 0.35; c.beginPath(); c.arc(L * 0.1, B * 0.4, B * 0.9, 0, TAU); c.fill(); }
  } else if (sp.pattern === 'mottle' || sp.pattern === 'scales') {
    c.fillStyle = sp.fin; c.globalAlpha = 0.4;
    for (let i = 0; i < 14; i++) {
      c.beginPath(); c.arc(-L * 0.4 + ((i * 29) % 85) / 100 * L, -B * 0.7 + ((i * 41) % 100) / 100 * B * 1.4, B * 0.22, 0, TAU); c.fill();
    }
  } else if (sp.pattern === 'shine' || sp.pattern === 'moth') {
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(-L * 0.45, -B * 0.16, L * 0.9, B * 0.3);
  } else if (sp.pattern === 'ribbon' || sp.pattern === 'eel') {
    c.strokeStyle = sp.belly; c.lineWidth = 3; c.globalAlpha = 0.7; c.beginPath();
    for (let i = 0; i <= 20; i++) { const px = -L * 0.45 + i / 20 * L * 0.9; const py = Math.sin(i * 0.9 + t * 4) * B * 0.3; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
  }
  c.restore();
  if (sp.pattern === 'whiskers') {
    c.strokeStyle = sp.belly; c.lineWidth = 2.5; c.beginPath();
    c.moveTo(L * 0.48, B * 0.15); c.quadraticCurveTo(L * 0.75, B * 0.3, L * 0.85, B * 0.05);
    c.moveTo(L * 0.48, B * 0.3); c.quadraticCurveTo(L * 0.72, B * 0.6, L * 0.8, B * 0.55); c.stroke();
  }
  if (sp.pattern === 'moth') { // pale wing-fins
    c.fillStyle = 'rgba(232,228,245,0.85)'; c.beginPath();
    c.ellipse(-L * 0.02, -B * 1.25, L * 0.24, B * 0.55, -0.5, 0, TAU); c.fill();
  }
  // eye with iris ring + jaw line (no cartoon smile)
  c.fillStyle = '#ffd76e'; c.beginPath(); c.arc(L * 0.34, -B * 0.22, Math.max(4, L * 0.058), 0, TAU); c.fill();
  c.fillStyle = '#10222e'; c.beginPath(); c.arc(L * 0.34, -B * 0.22, Math.max(3, L * 0.042), 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(L * 0.36, -B * 0.3, Math.max(1.2, L * 0.016), 0, TAU); c.fill();
  c.strokeStyle = 'rgba(16,34,46,0.75)'; c.lineWidth = 2.5; c.beginPath();
  c.moveTo(L * 0.52, B * 0.03); c.lineTo(L * 0.37, B * 0.16); c.stroke();
  // tail fin rays
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.8;
  for (const fy of [-0.9, -0.35, 0.35, 0.9]) {
    c.beginPath(); c.moveTo(-L * 0.46, 0); c.lineTo(-L * 0.74, B * fy * 1.35); c.stroke();
  }
  c.restore();
}
function kelp(c, x, h, t, hue) {
  c.save(); c.strokeStyle = hue; c.lineCap = 'round';
  for (let s = -1; s <= 1; s++) {
    c.lineWidth = 7 - Math.abs(s) * 2; c.beginPath(); c.moveTo(x + s * 12, H - 26);
    for (let i = 1; i <= 6; i++) {
      const yy = H - 26 - (h / 6) * i;
      c.lineTo(x + s * 12 + Math.sin(t * 1.3 + i * 0.9 + x) * 13 * (i / 6), yy);
    }
    c.stroke();
    c.fillStyle = hue;
    for (let i = 1; i < 5; i++) {
      const yy = H - 26 - (h / 5) * i, xx = x + s * 12 + Math.sin(t * 1.3 + i + x) * 11;
      c.beginPath(); c.ellipse(xx + 12, yy, 15, 5, -0.6, 0, TAU); c.fill();
    }
  }
  c.restore();
}
function rock(c, x, y, w, h, col) {
  c.fillStyle = col; c.beginPath();
  c.moveTo(x - w / 2, y); c.lineTo(x - w * 0.28, y - h); c.lineTo(x + w * 0.12, y - h * 1.12);
  c.lineTo(x + w * 0.42, y - h * 0.55); c.lineTo(x + w / 2, y); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.13)'; c.beginPath();
  c.moveTo(x - w * 0.28, y - h); c.lineTo(x + w * 0.12, y - h * 1.12); c.lineTo(x + w * 0.2, y - h * 0.4);
  c.lineTo(x - w * 0.1, y - h * 0.35); c.closePath(); c.fill();
}
export function drawScene(c, S) {
  const spot = SPOTS[S.spot], t = S.t;
  // sky by time of day: dawn peach, noon blue, dusk amber-violet, night indigo
  const skies = [
    ['#ffd9a0', '#ffb08a', '#8fd0c2'], ['#5ea8e6', '#a8dcff', '#e8f7ff'],
    ['#3e3b6e', '#d96b52', '#ffd08a'], spot.sky];
  c.fillStyle = grad(c, 0, 0, 0, SURFACE, skies[S.time]); c.fillRect(0, 0, W, SURFACE);
  const night = S.time === 3;
  // sun / moon: low at dawn, high at noon, on the horizon at dusk
  const sx = 840, sy = [150, 52, 176, 74][S.time];
  const glow = c.createRadialGradient(sx, sy, 8, sx, sy, 190);
  glow.addColorStop(0, night ? 'rgba(232,228,245,0.9)' : 'rgba(255,224,150,0.95)');
  glow.addColorStop(1, 'rgba(255,224,150,0)');
  c.fillStyle = glow; c.fillRect(sx - 200, sy - 200, 400, 400);
  c.fillStyle = night ? '#f2eefc' : '#fff3c4';
  c.beginPath(); c.arc(sx, sy, night ? 34 : 42, 0, TAU); c.fill();
  if (night) { c.fillStyle = spot.sky[0]; c.beginPath(); c.arc(sx + 16, sy - 8, 30, 0, TAU); c.fill();
    c.fillStyle = '#fff';
    for (let i = 0; i < 70; i++) { const px = (i * 173) % W, py = (i * 97) % 170; c.globalAlpha = 0.35 + ((i * 31) % 60) / 100; c.fillRect(px, py, 2, 2); }
    c.globalAlpha = 1; }
  // distant headlands + lighthouse
  c.fillStyle = night ? 'rgba(20,26,58,0.85)' : 'rgba(90,110,140,0.55)';
  c.beginPath(); c.moveTo(560, SURFACE); c.quadraticCurveTo(760, 96, 960, SURFACE); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(900, SURFACE); c.quadraticCurveTo(1120, 130, 1280, SURFACE); c.closePath(); c.fill();
  c.fillStyle = night ? '#2a2a4e' : '#7a5a48'; c.fillRect(1146, 118, 20, 90);
  c.fillStyle = '#e85d4b'; c.fillRect(1146, 138, 20, 14); c.fillRect(1146, 166, 20, 14);
  c.fillStyle = '#ffd76e'; c.beginPath(); c.arc(1156, 112, 9, 0, TAU); c.fill();
  if (night) { c.fillStyle = 'rgba(255,215,110,0.20)'; c.beginPath();
    c.moveTo(1156, 112); c.lineTo(760, 190); c.lineTo(780, 208); c.closePath(); c.fill(); }
  // clouds / birds
  c.fillStyle = night ? 'rgba(60,54,110,0.7)' : 'rgba(255,244,224,0.85)';
  for (const [cx, cy, s] of [[300, 62, 1], [640, 44, 0.8], [880, 96, 0.65]]) {
    const drift = ((t * 6 + cx) % (W + 300)) - 150;
    for (const [ox, oy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      c.beginPath(); c.ellipse(drift + ox * s, cy + oy * s, r * s * 1.5, r * s * 0.55, 0, 0, TAU); c.fill();
    }
  }
  if (!night) { c.strokeStyle = 'rgba(40,50,80,0.8)'; c.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) { const bx = 420 + i * 90 + Math.sin(t + i) * 8, by = 58 + (i % 3) * 22 + Math.cos(t * 1.4 + i) * 5;
      c.beginPath(); c.moveTo(bx - 11, by); c.quadraticCurveTo(bx - 3, by - 7, bx, by);
      c.quadraticCurveTo(bx + 3, by - 7, bx + 11, by); c.stroke(); } }
  // water body
  c.fillStyle = grad(c, 0, SURFACE, 0, H, spot.water); c.fillRect(0, SURFACE, W, H - SURFACE);
  // sky reflection + sun/moon shimmer just under the surface
  c.save(); c.globalAlpha = 0.16; c.fillStyle = skies[S.time][1];
  c.fillRect(0, SURFACE, W, 64); c.restore();
  c.save(); c.strokeStyle = night ? 'rgba(220,225,255,0.75)' : 'rgba(255,233,176,0.8)';
  c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const yy = SURFACE + 14 + i * 17, len = 120 - i * 11 + Math.sin(t * 2 + i * 1.7) * 22;
    c.globalAlpha = 0.75 - i * 0.08;
    c.beginPath(); c.moveTo(sx - len / 2, yy); c.lineTo(sx + len / 2, yy); c.stroke();
  }
  c.restore();
  // god rays
  c.save(); c.globalAlpha = night ? 0.07 : 0.12; c.fillStyle = night ? '#b8a8e8' : '#ffe9b0';
  for (let i = 0; i < 6; i++) {
    const rx = 180 + i * 190 + Math.sin(t * 0.5 + i) * 26;
    c.beginPath(); c.moveTo(rx, SURFACE); c.lineTo(rx + 54, SURFACE);
    c.lineTo(rx + 150, H); c.lineTo(rx + 30, H); c.closePath(); c.fill();
  }
  c.restore();
  // depth bands (the three lure depths, labelled in-world)
  c.save(); c.setLineDash([3, 9]); c.strokeStyle = 'rgba(255,247,232,0.22)'; c.lineWidth = 1.5;
  for (const y of [SURFACE + 128, SURFACE + 258, SURFACE + 388]) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
  }
  c.restore();
  text(c, 'SHALLOW', W - 24, SURFACE + 62, 13, 'rgba(255,247,232,0.6)', 'right');
  text(c, 'MID-WATER', W - 24, SURFACE + 192, 13, 'rgba(255,247,232,0.6)', 'right');
  text(c, 'DEEP', W - 24, SURFACE + 322, 13, 'rgba(255,247,232,0.6)', 'right');
  // spot scenery
  if (S.spot === 0) {
    for (const [x, h] of [[120, 300], [300, 380], [520, 260], [760, 400], [1010, 320], [1190, 390]])
      kelp(c, x, h, t, 'rgba(38,120,84,0.85)');
    rock(c, 430, H - 18, 190, 74, '#2c5a5e'); rock(c, 900, H - 14, 240, 92, '#24504f');
  } else if (S.spot === 1) {
    // sunken stone arch, centre stage
    c.save(); c.strokeStyle = '#4a6e7a'; c.lineWidth = 46; c.lineCap = 'round';
    c.beginPath(); c.arc(790, 560, 235, Math.PI * 1.02, Math.PI * 1.98); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.20)'; c.lineWidth = 12;
    c.beginPath(); c.arc(790, 560, 250, Math.PI * 1.15, Math.PI * 1.8); c.stroke();
    c.strokeStyle = 'rgba(10,40,54,0.55)'; c.lineWidth = 4; // arch stone joints
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (1.05 + i * 0.1125);
      c.beginPath();
      c.moveTo(790 + Math.cos(a) * 214, 560 + Math.sin(a) * 214);
      c.lineTo(790 + Math.cos(a) * 258, 560 + Math.sin(a) * 258); c.stroke();
    }
    c.restore();
    c.fillStyle = '#40626e'; c.fillRect(528, 520, 58, 200); c.fillRect(995, 520, 58, 200);
    for (const [x, h] of [[150, 240], [1120, 300]]) kelp(c, x, h, t, 'rgba(30,100,90,0.8)');
    rock(c, 330, H - 16, 220, 96, '#2c4a56'); rock(c, 790, H - 10, 300, 64, '#27424e');
  } else {
    rock(c, 240, H - 16, 300, 120, '#1c3350'); rock(c, 1060, H - 14, 320, 140, '#182c48');
    for (const [x, h] of [[430, 300], [880, 340]]) kelp(c, x, h, t, 'rgba(58,90,140,0.85)');
    // moonpool glow + plankton
    const mg = c.createRadialGradient(760, SURFACE + 40, 10, 760, SURFACE + 40, 420);
    mg.addColorStop(0, 'rgba(184,168,232,0.35)'); mg.addColorStop(1, 'rgba(184,168,232,0)');
    c.fillStyle = mg; c.fillRect(320, SURFACE, 880, 480);
    c.fillStyle = '#cfe8ff';
    for (let i = 0; i < 60; i++) {
      const px = (i * 211 + Math.sin(t + i) * 14) % W, py = SURFACE + 30 + ((i * 137) % 430);
      c.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 1.7));
      c.beginPath(); c.arc(px, py, 2.1, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }
  // sandy floor + shells
  c.fillStyle = night ? '#14304a' : '#8a7a52';
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, H - 34);
  for (let x = 0; x <= W; x += 80) c.quadraticCurveTo(x + 40, H - 52 - ((x * 7) % 17), x + 80, H - 34);
  c.lineTo(W, H); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,220,190,0.8)';
  for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(60 + i * 79, H - 16 - (i % 3) * 7, 8, 4.5, 0.3, 0, TAU); c.fill(); }
  // snags (fight hazards, marked)
  for (const sn of S.snags) {
    rock(c, sn.x, H - 30, 92, sn.h, 'rgba(52,84,96,0.95)');
    text(c, '! SNAG', sn.x, H - 44 - sn.h, 14, '#ffb59e', 'center');
  }
  // ambient fish
  for (const f of S.ambient) drawFish(c, f.sp, f.x, f.y, f.scale * 0.72, f.dir, t + f.phase);
  // bubbles + particles
  c.strokeStyle = 'rgba(220,245,255,0.75)'; c.lineWidth = 1.6;
  for (const b of S.bubbles) { c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.stroke(); }
  for (const p of S.particles) {
    c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.color;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
  // surface waves
  c.strokeStyle = 'rgba(255,247,232,0.85)'; c.lineWidth = 3; c.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + Math.sin(x * 0.02 + t * 2.2) * 4;
    x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.stroke();
  c.strokeStyle = 'rgba(255,247,232,0.35)'; c.lineWidth = 2; c.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + 13 + Math.sin(x * 0.017 - t * 1.7) * 3.5;
    x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.stroke();
  drawDock(c, S);
}
function drawDock(c, S) {
  const t = S.t;
  // posts + planks
  c.fillStyle = '#5e4230';
  for (const x of [36, 170, 318]) c.fillRect(x, SURFACE - 26, 17, 150);
  c.fillStyle = '#8a6248'; c.fillRect(0, SURFACE - 44, 372, 20);
  c.fillStyle = '#a87a58'; c.fillRect(0, SURFACE - 44, 372, 7);
  c.strokeStyle = 'rgba(60,38,24,0.6)'; c.lineWidth = 2;
  for (let x = 44; x < 372; x += 44) { c.beginPath(); c.moveTo(x, SURFACE - 44); c.lineTo(x, SURFACE - 24); c.stroke(); }
  // crate, bucket, lantern, sign
  c.fillStyle = '#7a563e'; c.fillRect(28, SURFACE - 96, 58, 52);
  c.strokeStyle = '#54382a'; c.strokeRect(28, SURFACE - 96, 58, 52);
  c.beginPath(); c.moveTo(28, SURFACE - 96); c.lineTo(86, SURFACE - 44); c.stroke();
  c.fillStyle = '#3d6e8a'; c.beginPath();
  c.moveTo(104, SURFACE - 82); c.lineTo(146, SURFACE - 82); c.lineTo(140, SURFACE - 44); c.lineTo(110, SURFACE - 44); c.closePath(); c.fill();
  c.fillStyle = '#bfe8e2'; c.beginPath(); c.ellipse(125, SURFACE - 82, 21, 5, 0, 0, TAU); c.fill();
  const flick = 0.85 + Math.sin(t * 9) * 0.15;
  c.fillStyle = `rgba(255,196,90,${flick})`; c.beginPath(); c.arc(168, SURFACE - 92, 11, 0, TAU); c.fill();
  c.strokeStyle = '#3a2c20'; c.lineWidth = 3; c.strokeRect(157, SURFACE - 108, 22, 32);
  c.beginPath(); c.moveTo(168, SURFACE - 108); c.lineTo(168, SURFACE - 44); c.stroke();
  // spot sign, centred between title and ledger
  panel(c, 520, 14, 240, 62, 0.82);
  text(c, SPOTS[S.spot].sign, 640, 38, 21, '#ffd9a0', 'center');
  text(c, `${TIMES[S.time]} · tide ${S.tide}`, 640, 62, 15, '#d9f2ec', 'center', 400);
  // angler (hat + coat), clear of the title panel; rod bends with tension
  const ax = 322, ay = SURFACE - 44, lean = S.phase === 'fight' ? S.tension * 10 : 2;
  c.save(); c.translate(ax, ay); c.rotate(lean * 0.004);
  c.strokeStyle = '#24303e'; c.lineCap = 'round';
  c.lineWidth = 13; c.beginPath(); c.moveTo(0, -58); c.lineTo(-7, 0); c.moveTo(2, -58); c.lineTo(17, 0); c.stroke();
  c.fillStyle = '#c75b39'; c.beginPath(); // coat
  c.moveTo(-15, -58); c.quadraticCurveTo(-19, -112, 0, -118);
  c.quadraticCurveTo(20, -112, 16, -58); c.quadraticCurveTo(0, -50, -15, -58); c.fill();
  c.fillStyle = '#b86a42'; c.beginPath(); c.arc(2, -130, 14, 0, TAU); c.fill(); // head
  c.strokeStyle = 'rgba(60,32,20,0.7)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#24303e'; c.beginPath(); c.arc(9, -132, 2.4, 0, TAU); c.fill(); // eye
  c.fillStyle = '#2e6e6a'; c.beginPath(); c.ellipse(2, -142, 27, 7, -0.08, 0, TAU); c.fill(); // hat brim
  c.fillRect(-13, -160, 30, 20);
  c.strokeStyle = '#c75b39'; c.lineWidth = 11; c.beginPath();
  c.moveTo(8, -104); c.quadraticCurveTo(34, -92, 48, -76); c.stroke(); // arm to rod
  c.restore();
  // rod: grip at hands, tip bends toward the fish under tension
  const grip = { x: ax + 46, y: ay - 74 };
  const bend = S.phase === 'fight' ? S.tension * 58 : (S.phase === 'charging' ? S.power * 28 : 5);
  const tip = { x: grip.x + 146 - bend * 0.5, y: grip.y - 56 + bend };
  c.strokeStyle = '#4a3428'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
  c.moveTo(grip.x - 22, grip.y + 13);
  c.quadraticCurveTo(grip.x + 84, grip.y - 52 + bend * 0.3, tip.x, tip.y); c.stroke();
  c.strokeStyle = '#d9c9a8'; c.lineWidth = 2; c.beginPath();
  c.moveTo(grip.x + 36, grip.y - 26 + bend * 0.12);
  c.quadraticCurveTo(grip.x + 96, grip.y - 56 + bend * 0.4, tip.x, tip.y); c.stroke();
  c.fillStyle = '#24303e'; c.beginPath(); c.arc(grip.x + 6, grip.y + 8, 10, 0, TAU); c.fill();
  c.fillStyle = '#ffd76e'; c.beginPath(); c.arc(grip.x + 6, grip.y + 8, 4, 0, TAU); c.fill();
  S.rodTip = tip; S.rodGrip = grip;
}
export function drawLine(c, S) {
  if (!S.lure.active) return;
  const tip = S.rodTip || { x: 412, y: 60 }, lure = S.lure;
  const taut = S.phase === 'fight' ? S.tension : 0.25;
  c.save();
  c.strokeStyle = taut > 0.82 ? '#ffb59e' : 'rgba(255,250,235,0.92)';
  c.lineWidth = taut > 0.82 ? 3 : 2.2;
  // bobber at surface point of the line
  const bx = lure.x, by = SURFACE + Math.sin(S.t * 2.4) * 4 + (S.bobberDip || 0);
  if (S.phase === 'waiting' || S.phase === 'bite') {
    // one continuous line: rod tip -> bobber -> lure (no V)
    const mx = (tip.x + bx) / 2, my = (tip.y + by) / 2 + 46;
    c.beginPath(); c.moveTo(tip.x, tip.y); c.quadraticCurveTo(mx, my, bx, by); c.stroke();
    c.strokeStyle = 'rgba(255,250,235,0.65)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(bx, by); c.lineTo(lure.x, lure.y); c.stroke();
    c.fillStyle = '#e85d4b'; c.beginPath(); c.arc(bx, by, 10, Math.PI, TAU); c.fill();
    c.fillStyle = '#fff7e8'; c.beginPath(); c.arc(bx, by, 10, 0, Math.PI); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(bx, by + 8, 26 + (S.bobberDip || 0) * 1.6, 6, 0, 0, TAU); c.stroke();
    // splash crown + ripples when the bite dips the bobber deep
    if ((S.bobberDip || 0) > 12) {
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2.5;
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.15 + i * 0.12);
        c.beginPath(); c.moveTo(bx, by - 4);
        c.lineTo(bx + Math.cos(a) * 30, by - 4 - Math.sin(a) * 26); c.stroke();
      }
      for (const r of [44, 66]) { c.beginPath(); c.ellipse(bx, by + 10, r, r * 0.22, 0, 0, TAU); c.stroke(); }
    }
  } else {
    // fight / casting: one taut curve from rod tip to the fish's mouth
    const mx = (tip.x + lure.x) / 2, my = (tip.y + lure.y) / 2 + (1 - taut) * 90;
    c.beginPath(); c.moveTo(tip.x, tip.y); c.quadraticCurveTo(mx, my, lure.x, lure.y); c.stroke();
  }
  // lure: glowing jig
  const lg = c.createRadialGradient(lure.x, lure.y, 2, lure.x, lure.y, 30);
  lg.addColorStop(0, 'rgba(255,215,110,0.95)'); lg.addColorStop(1, 'rgba(255,215,110,0)');
  c.fillStyle = lg; c.beginPath(); c.arc(lure.x, lure.y, 30, 0, TAU); c.fill();
  c.fillStyle = '#ffd76e'; c.beginPath(); c.ellipse(lure.x, lure.y, 11, 6, 0.6, 0, TAU); c.fill();
  c.strokeStyle = '#c9d6de'; c.lineWidth = 2.5; c.beginPath();
  c.arc(lure.x + 8, lure.y + 8, 7, 0.2, 4.4); c.stroke();
  c.restore();
}
