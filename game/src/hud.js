// HUD, tension gauge, catch card, day ledger + tackle shop panels.
import { panel, text, drawFish, W, H } from './render.js';
import { SPOTS, TIMES, GEAR, SPECIES } from './world.js';
export function drawHud(c, S) {
  // title block (top-left, out of the water)
  panel(c, 16, 14, 272, 72, 0.85);
  text(c, 'SLACKWATER', 32, 38, 27, '#ffd9a0');
  text(c, 'read the surge · give slack · land it', 32, 66, 14, '#d9f2ec', 'left', 400);
  // day ledger strip (top-right): counted catch + what the day is worth
  panel(c, W - 356, 14, 340, 72, 0.88);
  text(c, `DAY ${S.day}  ·  ${TIMES[S.time]}`, W - 338, 36, 17, '#ffd9a0');
  text(c, `Rod Lv${S.gear.rod} · Line Lv${S.gear.line} · Lure Lv${S.gear.lure}`,
    W - 34, 36, 13, '#bfe8e2', 'right', 400);
  text(c, `${S.caughtToday} fish caught`, W - 338, 63, 17, '#fff7e8');
  text(c, `ledger ${S.ledgerValue} / goal ${S.goal} shells`, W - 34, 63, 15, '#bfe8e2', 'right', 400);
  // spot tabs + shop button (clickable; rects registered for input)
  S.buttons = [];
  SPOTS.forEach((sp, i) => {
    const x = 18 + i * 176, y = H - 52, w = 166, h = 38;
    panel(c, x, y, w, h, i === S.spot ? 0.95 : 0.62);
    text(c, `${i + 1} ${sp.name}`, x + w / 2, y + 19, 15, i === S.spot ? '#ffd9a0' : '#d9f2ec', 'center');
    S.buttons.push({ id: 'spot' + i, x, y, w, h });
  });
  const bx = W - 252, by = H - 52;
  panel(c, bx, by, 234, 38, 0.92);
  text(c, 'LEDGER & SHOP  (B)', bx + 117, by + 19, 16, '#ffd9a0', 'center');
  S.buttons.push({ id: 'shop', x: bx, y: by, w: 234, h: 38 });
  // context prompt, bottom centre over the floor
  if (S.prompt && S.phase !== 'fight') {
    panel(c, W / 2 - 330, H - 104, 660, 40, 0.85);
    text(c, S.prompt, W / 2, H - 84, 18, '#fff7e8', 'center');
  }
  if (S.message && S.t < S.messageUntil && S.phase !== 'fight' && !S.shopOpen) {
    panel(c, W / 2 - 300, 108, 600, 44, 0.9);
    text(c, S.message, W / 2, 130, 20, '#ffd9a0', 'center');
  }
}
export function drawTension(c, S) {
  if (S.phase !== 'fight' || !S.hooked) return;
  const x = 330, y = 574, w = 620, h = 30;
  panel(c, x - 16, y - 34, w + 32, 104, 0.92);
  text(c, 'LINE TENSION', x, y - 16, 17, '#ffd9a0');
  text(c, S.surging ? 'SURGING — RELEASE!' : S.surgeWarn ? '! SURGE COMING — RELEASE!'
      : (S.reeling ? 'REELING…' : 'hold SPACE / mouse to reel'),
    x + w, y - 16, 16, (S.surgeWarn || S.surging) ? '#ffb59e' : '#d9f2ec', 'right');
  // track with green zone; red = snap risk, pale = too slack (fish recovers)
  c.fillStyle = 'rgba(255,247,232,0.18)'; c.fillRect(x, y, w, h);
  const gz = S.greenZone; // [lo, hi] in 0..1
  c.fillStyle = 'rgba(140,200,220,0.55)'; c.fillRect(x, y, w * gz[0], h);
  c.fillStyle = '#57c785'; c.fillRect(x + w * gz[0], y, w * (gz[1] - gz[0]), h);
  c.fillStyle = '#e85d4b'; c.fillRect(x + w * gz[1], y, w * (1 - gz[1]), h);
  text(c, 'TOO SLACK', x + w * gz[0] / 2, y + 15, 13, '#0a2e3d', 'center');
  text(c, 'GREEN = FISH TIRES', x + w * (gz[0] + gz[1]) / 2, y + 15, 14, '#0a2e3d', 'center');
  text(c, 'SNAP!', x + w * (gz[1] + 1) / 2, y + 15, 14, '#fff7e8', 'center');
  const nx = x + w * Math.min(1, S.tension);
  c.fillStyle = '#fff7e8'; c.beginPath(); // needle marker below the bar, clear of labels
  c.moveTo(nx, y + h + 7); c.lineTo(nx - 9, y + h + 19); c.lineTo(nx + 9, y + h + 19); c.closePath(); c.fill();
  c.fillRect(nx - 2, y - 3, 4, h + 6);
  // stamina + distance
  text(c, 'FISH STAMINA', x, y + 48, 13, '#d9f2ec');
  c.fillStyle = 'rgba(255,247,232,0.18)'; c.fillRect(x + 118, y + 41, 220, 13);
  c.fillStyle = '#f2b04b'; c.fillRect(x + 118, y + 41, 220 * Math.max(0, S.hooked.stamina), 13);
  text(c, `DISTANCE ${Math.max(0, S.hooked.dist).toFixed(1)} m`, x + w, y + 48, 15, '#fff7e8', 'right');
}
export function drawCatchCard(c, S) {
  if (S.phase !== 'caught' || !S.lastCatch) return;
  const sp = S.lastCatch.sp, x = W / 2 - 280, y = 132, w = 560, h = 322;
  panel(c, x, y, w, h, 0.94);
  text(c, 'LANDED!', W / 2, y + 36, 30, '#ffd9a0', 'center');
  c.fillStyle = 'rgba(0,0,0,0.35)'; // weight shadow under the fish
  c.beginPath(); c.ellipse(W / 2, y + 168, 150, 16, 0, 0, Math.PI * 2); c.fill();
  drawFish(c, sp, W / 2, y + 122, 1.05, 1, S.t);
  c.fillStyle = 'rgba(200,240,255,0.95)'; // teardrops falling off its belly
  for (let i = 0; i < 7; i++) {
    const dx = W / 2 - 110 + i * 36, dy = y + 158 + ((i * 29) % 22);
    c.beginPath(); c.ellipse(dx, dy, 3.2, 6, 0, 0, Math.PI * 2); c.fill();
  }
  text(c, `${sp.name}  ·  ${S.lastCatch.kg.toFixed(2)} kg`, W / 2, y + 188, 30, '#ffd76e', 'center');
  text(c, `+${S.lastCatch.value} SHELLS  ·  CATCH #${S.caughtToday} TODAY  ·  ${S.speciesSeen.size}/${SPECIES.length} SPECIES LOGGED`,
    W / 2, y + 224, 17, '#bfe8e2', 'center');
  text(c, 'SPACE / click — cast again      B — ledger & shop', W / 2, y + 264, 16, '#ffd9a0', 'center');
}
export function drawShop(c, S) {
  if (!S.shopOpen) return;
  const x = W / 2 - 470, y = 86, w = 940, h = 548;
  panel(c, x, y, w, h, 0.96);
  text(c, 'THE TIDE LEDGER — what the day was worth', W / 2, y + 40, 26, '#ffd9a0', 'center');
  text(c, `Day ${S.day} · ${S.caughtToday} fish landed · purse ${S.shells} shells`,
    W / 2, y + 72, 17, '#fff7e8', 'center', 400);
  // day-goal progress: readable even in the small contact-sheet cell
  c.fillStyle = 'rgba(255,247,232,0.18)'; c.fillRect(W / 2 - 300, y + 86, 600, 24);
  c.fillStyle = '#f2b04b';
  c.fillRect(W / 2 - 300, y + 86, 600 * Math.min(1, S.ledgerValue / S.goal), 24);
  text(c, `${S.ledgerValue} / ${S.goal} SHELLS`, W / 2, y + 98, 16, '#fff7e8', 'center');
  // left: species log
  text(c, 'SPECIES LOG', x + 44, y + 116, 18, '#ffd9a0');
  SPECIES.forEach((sp, i) => {
    const seen = S.speciesSeen.has(sp.name), ly = y + 146 + i * 30;
    if (seen) drawFish(c, sp, x + 92, ly, 0.34, 1, S.t + i);
    else text(c, '?', x + 92, ly, 20, 'rgba(255,247,232,0.4)', 'center');
    text(c, seen ? `${sp.name} — best ${S.bestKg[sp.name]?.toFixed(2) ?? sp.kg} kg`
                 : `??? — ${SPOTS[sp.spot].name}, ${sp.time.map(t => TIMES[t]).join('/')}`,
      x + 150, ly, 15, seen ? '#fff7e8' : 'rgba(255,247,232,0.5)', 'left', 400);
  });
  // right: today's catch list + gear shop
  const rx = x + 560;
  text(c, "TODAY'S CATCH", rx, y + 116, 18, '#ffd9a0');
  if (!S.catchLog.length) text(c, 'nothing yet — the tide is waiting', rx, y + 146, 15, '#d9f2ec', 'left', 400);
  S.catchLog.slice(-6).forEach((e, i) => {
    text(c, `${e.name}  ${e.kg.toFixed(2)} kg  ·  ${e.value} shells`, rx, y + 146 + i * 28, 15, '#fff7e8', 'left', 400);
  });
  text(c, 'TACKLE SHOP — click to buy', rx, y + 336, 18, '#ffd9a0');
  GEAR.forEach((g, i) => {
    const lvl = S.gear[g.id], cost = g.base * (lvl + 1), gy = y + 366 + i * 42;
    const afford = S.shells >= cost && lvl < 3;
    panel(c, rx - 8, gy - 17, 372, 36, afford ? 0.95 : 0.55);
    text(c, `${g.name} ${'■'.repeat(lvl)}${'□'.repeat(3 - lvl)}${lvl >= 3 ? ' MAX' : ` — ${cost} shells`}`, rx + 4, gy, 16, afford ? '#ffd9a0' : '#9fb8c4');
    text(c, g.desc, rx + 356, gy, 13, '#d9f2ec', 'right', 400);
    S.buttons.push({ id: 'gear:' + g.id, x: rx - 8, y: gy - 17, w: 372, h: 36 });
  });
  text(c, 'B / ESC — back to the water', W / 2, y + h - 24, 15, '#bfe8e2', 'center', 400);
}
export function drawDayEnd(c, S) {
  if (S.phase !== 'dayend') return;
  const x = W / 2 - 320, y = 170, w = 640, h = 330;
  panel(c, x, y, w, h, 0.96);
  text(c, S.ledgerValue >= S.goal ? 'A DAY WELL FISHED' : 'THE TIDE GOES OUT', W / 2, y + 52, 30, '#ffd9a0', 'center');
  text(c, `${S.caughtToday} fish · ledger value ${S.ledgerValue} shells · goal ${S.goal}`, W / 2, y + 104, 20, '#fff7e8', 'center');
  S.catchLog.slice(-5).forEach((e, i) =>
    text(c, `${e.name} — ${e.kg.toFixed(2)} kg · ${e.value} shells`, W / 2, y + 148 + i * 30, 17, '#d9f2ec', 'center', 400));
  text(c, 'SPACE — start the next day', W / 2, y + h - 40, 18, '#ffd9a0', 'center');
}
