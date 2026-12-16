// Broadcast staging for THE UPSIDE-DOWN GALLERY.
// Rules the screenshots must obey: paintings fill the frame edge to
// edge (the twin is bold-cropped, never shrinking into a void), the
// brass turn-wheel overlaps both paintings with a huge angle, gravity
// visibly follows the turn, and every number agrees across shots:
// cover 9/12 at 135°, gallery 34/36 closed · 444/468, vault 11/12 at
// 180°, accuse closes the campaign 36/36 · 468/468.

import { FORGERS, TOTAL_LIES, TOTAL_PAINTINGS } from './data.js';
import { drawPaintingContent, liePoint, rr } from './scenes.js';

export const W = 1280, H = 720;
export const LAYOUT = {
  left: { x: 18, y: 100, w: 586, h: 452 },
  right: { x: 676, y: 100, w: 586, h: 452 },
  wheel: { x: 640, y: 326, r: 88 },
};
const INK = '#2e1c0e', PAPER = '#f6e7c8', GOLD = '#c9920e', CRIMSON = '#b3232a', TEAL = '#0e5a63';

function font(ctx, size, weight = 800, family = 'Georgia, "Times New Roman", serif') {
  ctx.font = `${weight} ${size}px ${family}`;
}
function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 800) {
  font(ctx, size, weight); ctx.fillStyle = color;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function chip(ctx, x, y, w, h, fill, label, size, color = '#fff6e0') {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(46,26,10,.55)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, color, 'center', 900);
}
function paperBg(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f8ecd0'); g.addColorStop(1, '#ecd3a4');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(146,96,40,.10)';
  for (let i = 0; i < 130; i++) ctx.fillRect((i * 197) % W, (i * 131) % H, 4, 3);
}

export function buttonsFor(state) {
  if (state.mode === 'play') return [
    { id: 'hint', x: 872, y: 584, w: 118, h: 52, label: 'HINT −50' },
    { id: 'map', x: 1000, y: 584, w: 118, h: 52, label: 'GALLERY' },
    { id: 'accuse', x: 872, y: 646, w: 246, h: 52, label: 'ACCUSE THE FORGER →', gold: true },
  ];
  if (state.mode === 'accuse') return [
    { id: 'map', x: 872, y: 646, w: 246, h: 52, label: state.accused ? 'BACK TO THE GALLERY' : 'KEEP LOOKING', gold: true },
  ];
  return [];
}
function drawButtons(ctx, state) {
  for (const b of buttonsFor(state)) {
    ctx.fillStyle = b.gold ? GOLD : '#fff6e0';
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    let bs = b.gold ? 21 : 19;
    font(ctx, bs, 900);
    while (ctx.measureText(b.label).width > b.w - 18 && bs > 13) { bs -= 1; font(ctx, bs, 900); }
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, bs, b.gold ? '#fff6e0' : INK, 'center', 900);
  }
}

// Transform a normalized painting point into screen space for the twin.
export function twinPoint(rect, angleDeg, nx, ny) {
  const a = angleDeg * Math.PI / 180, scale = 1.18;
  const dx = (nx - 0.5) * rect.w * scale, dy = (ny - 0.5) * rect.h * scale;
  return {
    x: rect.x + rect.w / 2 + dx * Math.cos(a) - dy * Math.sin(a),
    y: rect.y + rect.h / 2 + dx * Math.sin(a) + dy * Math.cos(a),
  };
}
export function twinInverse(rect, angleDeg, sx, sy) {
  const a = -angleDeg * Math.PI / 180, scale = 1.18;
  const dx = sx - (rect.x + rect.w / 2), dy = sy - (rect.y + rect.h / 2);
  return {
    x: 0.5 + (dx * Math.cos(a) - dy * Math.sin(a)) / (rect.w * scale),
    y: 0.5 + (dx * Math.sin(a) + dy * Math.cos(a)) / (rect.h * scale),
  };
}

function frame(ctx, rect) {
  ctx.fillStyle = '#7a4a1e'; rr(ctx, rect.x - 8, rect.y - 8, rect.w + 16, rect.h + 16, 10); ctx.fill();
  ctx.fillStyle = GOLD; rr(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 7); ctx.fill();
}

function ring(ctx, x, y, r, n) {
  ctx.strokeStyle = CRIMSON; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,224,.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r + 4, 0, 7); ctx.stroke();
  ctx.fillStyle = CRIMSON; ctx.beginPath(); ctx.arc(x + r * .72, y - r * .72, 15, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, String(n), x + r * .72, y - r * .72 + 1, 17, '#fff6e0', 'center', 900);
}

function gravityProps(ctx, rect, angleDeg) {
  // Loose objects have slid to the twin's new "down" (screen bottom of
  // the frame) and a lamp still hangs toward true gravity while the
  // painting turns under it. This is the twist made physical.
  ctx.save();
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 4); ctx.clip();
  if (angleDeg >= 30) {
    const baseY = rect.y + rect.h - 34;
    // motion arcs
    ctx.strokeStyle = 'rgba(255,246,224,.75)'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
    for (const [ax, ay] of [[rect.x + 92, baseY - 96], [rect.x + rect.w - 96, baseY - 110], [rect.x + rect.w / 2 + 120, baseY - 80]]) {
      ctx.beginPath(); ctx.arc(ax, ay, 44, .4, 2.2); ctx.stroke();
    }
    ctx.setLineDash([]);
    // apple, bottle, key resting against the lower frame edge, kept
    // left of the gravity banner so no ring badge hides behind it
    const items = [[rect.x + 74, baseY], [rect.x + 176, baseY], [rect.x + rect.w / 2 - 44, baseY + 4]];
    // apple
    ctx.fillStyle = CRIMSON; ctx.beginPath(); ctx.arc(items[0][0], items[0][1], 21, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#2e7d4f'; ctx.beginPath(); ctx.ellipse(items[0][0] + 10, items[0][1] - 22, 12, 6, -.6, 0, 7); ctx.fill();
    // bottle on its side
    ctx.save(); ctx.translate(items[1][0], items[1][1] + 6); ctx.rotate(Math.PI / 2.25);
    ctx.fillStyle = TEAL; rr(ctx, -13, -34, 26, 56, 9); ctx.fill(); ctx.stroke();
    ctx.fillRect(-6, -52, 12, 20); ctx.strokeRect(-6, -52, 12, 20);
    ctx.restore();
    // brass key
    ctx.save(); ctx.translate(items[2][0], items[2][1]); ctx.rotate(.5);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-16, 0, 13, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(34, 0); ctx.moveTo(24, 0); ctx.lineTo(24, 12); ctx.moveTo(34, 0); ctx.lineTo(34, 14); ctx.stroke();
    ctx.restore();
    // banner sits bottom-right: bottom ring badges (left/centre) and
    // the banner text both stay fully readable
    chip(ctx, rect.x + rect.w - 292, rect.y + rect.h - 40, 278, 32, 'rgba(46,26,10,.88)', 'GRAVITY FOLLOWS THE TURN ↓', 15);
  }
  // hanging lamp: string stays vertical in screen space
  const lx = rect.x + rect.w - 64;
  ctx.strokeStyle = 'rgba(46,26,10,.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(lx, rect.y); ctx.lineTo(lx, rect.y + 58); ctx.stroke();
  ctx.fillStyle = '#e8b13a';
  ctx.beginPath(); ctx.moveTo(lx - 24, rect.y + 92); ctx.lineTo(lx + 24, rect.y + 92); ctx.lineTo(lx + 12, rect.y + 56); ctx.lineTo(lx - 12, rect.y + 56); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(lx, rect.y + 96, 10, 0, 7); ctx.fill();
  ctx.restore();
}

function drawWheel(ctx, angleDeg) {
  const { x, y, r } = LAYOUT.wheel;
  ctx.save();
  ctx.shadowColor = 'rgba(46,26,10,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  const g = ctx.createRadialGradient(x - 26, y - 30, 12, x, y, r);
  g.addColorStop(0, '#f3d98a'); g.addColorStop(.7, GOLD); g.addColorStop(1, '#8a5f08');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#6e4a06'; ctx.lineWidth = 4; ctx.stroke();
  // spokes turn with the twin
  ctx.save(); ctx.translate(x, y); ctx.rotate(angleDeg * Math.PI / 180);
  ctx.strokeStyle = 'rgba(110,74,6,.85)'; ctx.lineWidth = 9;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 30, Math.sin(a) * 30);
    ctx.lineTo(Math.cos(a) * (r - 12), Math.sin(a) * (r - 12)); ctx.stroke();
    ctx.fillStyle = '#6e4a06';
    ctx.beginPath(); ctx.arc(Math.cos(a) * (r - 14), Math.sin(a) * (r - 14), 9, 0, 7); ctx.fill();
  }
  // crimson pointer at the turned angle
  ctx.fillStyle = CRIMSON;
  ctx.beginPath(); ctx.moveTo(0, -r + 4); ctx.lineTo(13, -r + 30); ctx.lineTo(-13, -r + 30); ctx.closePath(); ctx.fill();
  ctx.restore();
  // tick ring
  ctx.strokeStyle = 'rgba(110,74,6,.7)'; ctx.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
    ctx.lineTo(x + Math.cos(a) * (r - (i % 6 === 0 ? 16 : 10)), y + Math.sin(a) * (r - (i % 6 === 0 ? 16 : 10)));
    ctx.stroke();
  }
  // hub with the huge angle
  ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.arc(x, y, 57, 0, 7); ctx.fill();
  ctx.strokeStyle = '#6e4a06'; ctx.lineWidth = 3.5; ctx.stroke();
  text(ctx, `${angleDeg}°`, x, y - 10, 43, CRIMSON, 'center', 900);
  text(ctx, 'TWIN TURNED', x, y + 27, 12, INK, 'center', 900);
  ctx.restore();
}

function drawPlay(ctx, state) {
  paperBg(ctx);
  const { painting, found, angle } = state;
  const scene = painting.scene;
  // header
  text(ctx, 'THE UPSIDE-DOWN GALLERY', 22, 30, 30, INK, 'left', 900);
  text(ctx, `Painting ${scene.index + 1} of ${TOTAL_PAINTINGS} · ${scene.name} ${scene.subtitle} · every find turns the twin 15°${scene.startAngle ? ' · started crooked' : ''}`,
    22, 64, 19, '#6e4a22', 'left', 700);
  chip(ctx, 872, 14, 386, 44, TEAL, `FOUND  ${found.size} / ${scene.lies} LIES`, 24);
  text(ctx, `SCORE ${state.score}   COMBO ×${state.combo}   ${state.message || ''}`, 872, 76, 18, '#6e4a22', 'left', 800);

  const L = LAYOUT.left, R = LAYOUT.right;
  frame(ctx, L); frame(ctx, R);
  // original, full bleed
  ctx.save(); rr(ctx, L.x, L.y, L.w, L.h, 4); ctx.clip();
  ctx.translate(L.x, L.y);
  drawPaintingContent(ctx, L.w, L.h, painting, false);
  ctx.restore();
  // twin: rotated AND scaled up so it crops boldly at the frame edges.
  // Corners the turned painting cannot reach are painted sky/floor of
  // the same place — never an empty void.
  ctx.save(); rr(ctx, R.x, R.y, R.w, R.h, 4); ctx.clip();
  const tg = ctx.createLinearGradient(0, R.y, 0, R.y + R.h);
  tg.addColorStop(0, scene.theme.sky[0]);
  tg.addColorStop(0.62, scene.theme.sky[1]);
  tg.addColorStop(1, scene.theme.floor);
  ctx.fillStyle = tg; ctx.fillRect(R.x, R.y, R.w, R.h);
  ctx.translate(R.x + R.w / 2, R.y + R.h / 2);
  ctx.rotate(angle * Math.PI / 180);
  ctx.scale(1.18, 1.18);
  ctx.translate(-R.w / 2, -R.h / 2);
  drawPaintingContent(ctx, R.w, R.h, painting, true);
  ctx.restore();

  // rings on found lies, both paintings, numbered in find order
  state.findOrder.forEach((lieId, i) => {
    const lie = painting.lies[lieId];
    const p = liePoint(painting, lie);
    const r = Math.max(30, p.r * L.h);
    ring(ctx, L.x + p.x * L.w, L.y + p.y * L.h, r, i + 1);
    const tp = twinPoint(R, angle, p.x, p.y);
    const cx = Math.max(R.x + 40, Math.min(R.x + R.w - 40, tp.x));
    const cy = Math.max(R.y + 40, Math.min(R.y + R.h - 40, tp.y));
    ring(ctx, cx, cy, r * 1.05, i + 1);
  });
  if (state.hintLie != null && !found.has(state.hintLie)) {
    const p = liePoint(painting, painting.lies[state.hintLie]);
    ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 4; ctx.setLineDash([9, 7]);
    ctx.beginPath(); ctx.arc(L.x + p.x * L.w, L.y + p.y * L.h, 52, 0, 7); ctx.stroke();
    const tp = twinPoint(R, angle, p.x, p.y);
    ctx.beginPath(); ctx.arc(tp.x, tp.y, 58, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
  }

  gravityProps(ctx, R, angle);
  // re-stamp twin ring badges over the gravity props/banner so every
  // number stays readable
  state.findOrder.forEach((lieId, i) => {
    const p = liePoint(painting, painting.lies[lieId]);
    const r = Math.max(30, p.r * L.h) * 1.05;
    const tp = twinPoint(R, angle, p.x, p.y);
    const cx = Math.max(R.x + 40, Math.min(R.x + R.w - 40, tp.x));
    const cy = Math.max(R.y + 40, Math.min(R.y + R.h - 40, tp.y));
    ctx.fillStyle = CRIMSON; ctx.beginPath(); ctx.arc(cx + r * .72, cy - r * .72, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, String(i + 1), cx + r * .72, cy - r * .72 + 1, 17, '#fff6e0', 'center', 900);
  });
  chip(ctx, L.x + 14, L.y + 12, 150, 34, 'rgba(46,26,10,.85)', 'ORIGINAL', 18);
  chip(ctx, R.x + 14, R.y + 12, 196, 34, CRIMSON, `FORGED TWIN · ${angle}°`, 18);
  drawWheel(ctx, angle);

  // case file strip
  ctx.fillStyle = '#fff6e0'; rr(ctx, 18, 568, 838, 136, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(110,74,34,.6)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `CASE FILE — ${found.size} of ${scene.lies} lies ringed`, 38, 588, 19, CRIMSON, 'left', 900);
  const names = state.findOrder.map(id => painting.lies[id].name);
  // EVERY found lie is listed, numbered to match its ring — two
  // columns, rows tighten as the file grows (11 names = 6 rows)
  const rows = Math.max(1, Math.ceil(names.length / 2));
  const rowH = rows > 4 ? 17 : 22, nameSize = rows > 4 ? 15 : 16.5;
  names.forEach((name, i) => {
    const col = Math.floor(i / rows), row = i % rows;
    text(ctx, `${i + 1}. ${name}`, 38 + col * 420, 611 + row * rowH, nameSize, INK, 'left', 700);
  });
  if (!names.length) text(ctx, 'Click a difference in either painting. The twin turns 15° for every lie you ring.', 38, 632, 18, '#6e4a22', 'left', 600);
  drawButtons(ctx, state);
}

function stamp(ctx, x, y, label, color, angle = -0.22, size = 21) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  font(ctx, size, 900);
  const w = ctx.measureText(label).width + 26;
  ctx.strokeStyle = color; ctx.lineWidth = 3.5;
  rr(ctx, -w / 2, -size * .78, w, size * 1.56, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(255,246,224,.72)'; ctx.fill();
  text(ctx, label, 0, 1, size, color, 'center', 900);
  ctx.restore();
}

function drawMap(ctx, state) {
  paperBg(ctx);
  // gallery wall wainscot
  ctx.fillStyle = '#e2c48e'; ctx.fillRect(0, 560, W, 160);
  ctx.fillStyle = '#b98a4a'; ctx.fillRect(0, 556, W, 6);
  text(ctx, 'THE UPSIDE-DOWN GALLERY', 22, 32, 34, INK, 'left', 900);
  text(ctx, `${TOTAL_PAINTINGS} paintings · ${TOTAL_LIES} lies · every find turns the twin 15° and gravity follows · accuse the forger`,
    22, 68, 20, '#6e4a22', 'left', 700);
  const closed = state.closedCount, ringed = state.ringedCount;
  chip(ctx, 846, 14, 412, 46, TEAL, `${closed} / ${TOTAL_PAINTINGS} CASES CLOSED`, 24);
  text(ctx, `${ringed} / ${TOTAL_LIES} lies ringed`, 1052, 78, 19, CRIMSON, 'center', 900);

  text(ctx, 'ON THIS WALL: PAINTINGS 19–36 · THE FINAL 18', 22, 90, 15, CRIMSON, 'left', 900);
  // wall of 18 large paintings (the last 18 of the campaign), hanging
  // at the angle their twin ended on — the wall itself is upside down.
  // Row gap leaves a clear label lane under every painting: rotated
  // corners never reach the label below or the row beneath.
  const cols = 6, pw = 192, ph = 110, gapX = 14, gapY = 38, x0 = 30, y0 = 108;
  const wallLabels = [];
  for (let i = 0; i < 18; i++) {
    const sceneIdx = 18 + i;
    const painting = state.mapPaintings[i];
    const cx = x0 + (i % cols) * (pw + gapX) + pw / 2;
    const cy = y0 + Math.floor(i / cols) * (ph + gapY) + ph / 2;
    const isClosed = sceneIdx < closed;
    const hang = isClosed ? ((sceneIdx * 37) % 5 - 2) * 1.5 : (sceneIdx === 35 ? -4.5 : 3.5);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(hang * Math.PI / 180);
    ctx.fillStyle = '#7a4a1e'; rr(ctx, -pw / 2 - 5, -ph / 2 - 5, pw + 10, ph + 10, 7); ctx.fill();
    ctx.fillStyle = GOLD; rr(ctx, -pw / 2 - 2, -ph / 2 - 2, pw + 4, ph + 4, 5); ctx.fill();
    ctx.save(); rr(ctx, -pw / 2, -ph / 2, pw, ph, 3); ctx.clip();
    ctx.translate(-pw / 2, -ph / 2);
    drawPaintingContent(ctx, pw, ph, painting, !isClosed);
    ctx.restore();
    if (isClosed) {
      stamp(ctx, 0, 6, 'CASE CLOSED', CRIMSON, -0.2, 19);
      text(ctx, '★★★', 0, ph / 2 - 16, 17, GOLD, 'center', 900);
    } else {
      ctx.strokeStyle = CRIMSON; ctx.lineWidth = 4;
      rr(ctx, -pw / 2 - 8, -ph / 2 - 8, pw + 16, ph + 16, 9); ctx.stroke();
      chip(ctx, -62, ph / 2 - 38, 124, 30, CRIMSON, sceneIdx === 35 ? 'THE VAULT →' : 'NEXT →', 16);
    }
    ctx.restore();
    const label = `${sceneIdx + 1}. ${painting.scene.name}`;
    let ls = 14; font(ctx, ls, 700);
    while (ctx.measureText(label).width > pw + 8 && ls > 11) { ls -= .5; font(ctx, ls, 700); }
    wallLabels.push({ label, cx, y: cy + ph / 2 + 17, ls });
  }
  // museum plaques drawn last, on top of every rotated corner, so
  // labels 19–36 are all fully visible
  for (const { label, cx, y, ls } of wallLabels) {
    font(ctx, ls, 700);
    const lw = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(246,231,200,.94)';
    rr(ctx, cx - lw / 2, y - 10, lw, 20, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(110,74,34,.45)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, label, cx, y + 1, ls, '#6e4a22', 'center', 700);
  }
  // progress bar
  const bx = 30, bw = 1220;
  ctx.fillStyle = '#fff6e0'; rr(ctx, bx, 600, bw, 34, 17); ctx.fill();
  ctx.strokeStyle = 'rgba(110,74,34,.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = TEAL; rr(ctx, bx + 3, 603, (bw - 6) * ringed / TOTAL_LIES, 28, 14); ctx.fill();
  text(ctx, `${ringed} / ${TOTAL_LIES} LIES RINGED — two paintings left: the Harbour at 135°, the Vault upside down`,
    W / 2, 617, 18, ringed > TOTAL_LIES / 2 ? '#fff6e0' : INK, 'center', 900);
  text(ctx, 'Paintings 19–36 hang here — click one to play it. Closed cases hang at the angle their twin ended on.', W / 2, 662, 18, '#6e4a22', 'center', 700);
  state.mapRects = [];
  for (let i = 0; i < 18; i++) {
    state.mapRects.push({
      scene: 18 + i,
      x: x0 + (i % cols) * (pw + gapX), y: y0 + Math.floor(i / cols) * (ph + gapY), w: pw, h: ph,
    });
  }
}

function portrait(ctx, x, y, w, h, forger, dimmed) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, forger.color); g.addColorStop(1, '#2e1c0e');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, 12); ctx.clip();
  const cx = x + w / 2, cy = y + h * 0.44, r = w * 0.27;
  // shoulders / coat with lapels, shirt triangle and buttons
  ctx.fillStyle = '#241408';
  ctx.beginPath(); ctx.ellipse(cx, y + h * 1.02, w * 0.42, h * 0.42, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f6e7c8';
  ctx.beginPath(); ctx.moveTo(cx - 30, y + h * .70); ctx.lineTo(cx, y + h * .98); ctx.lineTo(cx + 30, y + h * .70); ctx.closePath(); ctx.fill();
  ctx.fillStyle = forger.color;
  ctx.beginPath(); ctx.moveTo(cx - 52, y + h * .68); ctx.lineTo(cx - 8, y + h * .98); ctx.lineTo(cx - 30, y + h * .70); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 52, y + h * .68); ctx.lineTo(cx + 8, y + h * .98); ctx.lineTo(cx + 30, y + h * .70); ctx.closePath(); ctx.fill();
  ctx.fillStyle = GOLD;
  for (const bx of [-58, 58]) { ctx.beginPath(); ctx.arc(cx + bx, y + h * .86, 6, 0, 7); ctx.fill(); }
  // neck + ears, then a taller oval face (not a plain circle)
  ctx.fillStyle = forger.skin;
  ctx.fillRect(cx - r * .26, cy + r * .72, r * .52, r * .55);
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(cx + s * r * .94, cy + r * .08, r * .17, r * .26, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(46,26,10,.45)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(cx, cy, r * .92, r * 1.06, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(46,26,10,.6)'; ctx.lineWidth = 2.5; ctx.stroke();
  // cheeks
  ctx.fillStyle = 'rgba(214,110,90,.35)';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * r * .55, cy + r * .34, r * .2, r * .13, 0, 0, 7); ctx.fill(); }
  // hair / signature style
  ctx.fillStyle = forger.hair;
  if (forger.style === 'bun') {
    // Madame Teal: high bun with a teal feather, swept hair, side
    // locks, gold drop earrings, pearl necklace, teal brooch
    ctx.beginPath(); ctx.arc(cx, cy - r * 1.02, r * .44, 0, 7); ctx.fill();
    ctx.strokeStyle = '#17a2b0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + r * .3, cy - r * 1.3); ctx.quadraticCurveTo(cx + r * .95, cy - r * 1.55, cx + r * 1.05, cy - r * .95); ctx.stroke();
    ctx.lineCap = 'butt'; ctx.fillStyle = forger.hair;
    ctx.beginPath(); ctx.ellipse(cx, cy - r * .34, r * .98, r * .82, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx + s * r * .88, cy + r * .28, r * .2, r * .52, s * .12, 0, 7); ctx.fill();
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx + s * r * .94, cy + r * .42, r * .09, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + s * r * .94, cy + r * .62, r * .08, r * .16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = forger.hair;
    }
    ctx.fillStyle = '#fff6e0';
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(cx + i * r * .17, cy + r * 1.3 - Math.abs(i) * r * .05, r * .058, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#17a2b0'; ctx.beginPath(); ctx.arc(cx, y + h * .82, r * .16, 0, 7); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  } else if (forger.style === 'beard') {
    // Baron Crimson: crimson top hat, layered bushy beard + moustache,
    // bow tie and a gold medal
    for (let i = 0; i < 7; i++) {
      const a = .25 + i * (Math.PI - .5) / 6;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * .68, cy + r * .48 + Math.sin(a) * r * .5, r * .34, 0, 7); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx, cy + r * .52, r * .52, r * .3, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#2e1c0e';
    ctx.beginPath(); ctx.ellipse(cx - r * .24, cy + r * .34, r * .3, r * .13, -.35, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + r * .24, cy + r * .34, r * .3, r * .13, .35, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a141c';
    rr(ctx, cx - r * .72, cy - r * 1.62, r * 1.44, r * .78, 8); ctx.fill();
    ctx.fillStyle = '#b3232a'; ctx.fillRect(cx - r * .72, cy - r * 1.02, r * 1.44, r * .2);
    ctx.fillStyle = '#5a0f16';
    ctx.beginPath(); ctx.ellipse(cx, cy - r * .82, r * 1.18, r * .2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = GOLD; ctx.fillRect(cx - r * .14, cy - r * 1.0, r * .28, r * .17);
    ctx.fillStyle = '#b3232a';
    ctx.beginPath(); ctx.moveTo(cx, cy + r * 1.34); ctx.lineTo(cx - r * .42, cy + r * 1.16); ctx.lineTo(cx - r * .42, cy + r * 1.52); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy + r * 1.34); ctx.lineTo(cx + r * .42, cy + r * 1.16); ctx.lineTo(cx + r * .42, cy + r * 1.52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx - r * .82, y + h * .78, r * .18, 0, 7); ctx.fill();
    text(ctx, '★', cx - r * .82, y + h * .78 + 1, 18, '#7a141c', 'center', 900);
  } else if (forger.style === 'halo') {
    // Sister Gold: tight curls, gold halo, hoop earrings, white
    // collar and a gold cross pendant
    for (let i = 0; i < 11; i++) {
      const a = Math.PI + i * Math.PI / 10;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .98, r * .3, 0, 7); ctx.fill();
    }
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.arc(cx + s * r * .92, cy + r * .3, r * .3, 0, 7); ctx.fill();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx + s * r * .96, cy + r * .58, r * .15, 0, 7); ctx.stroke();
    }
    ctx.strokeStyle = GOLD; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 1.34, r * .68, r * .19, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.moveTo(cx - r * .62, cy + r * 1.08); ctx.lineTo(cx, cy + r * 1.62); ctx.lineTo(cx + r * .62, cy + r * 1.08);
    ctx.lineTo(cx + r * .4, cy + r * 1.02); ctx.lineTo(cx, cy + r * 1.42); ctx.lineTo(cx - r * .4, cy + r * 1.02); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy + r * 1.3); ctx.lineTo(cx, cy + r * 1.66);
    ctx.moveTo(cx - r * .16, cy + r * 1.44); ctx.lineTo(cx + r * .16, cy + r * 1.44); ctx.stroke();
    ctx.lineCap = 'butt';
  } else {
    // Professor Violet: bald dome with white side tufts, round
    // spectacles + monocle chain, white moustache, violet bow tie
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(cx + s * (r * .82 + i * r * .07), cy - r * .52 + i * r * .3, r * .26, 0, 7); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.ellipse(cx - r * .3, cy - r * .72, r * .34, r * .18, -.5, 0, 7); ctx.fill();
    ctx.fillStyle = forger.hair;
    ctx.beginPath(); ctx.ellipse(cx - r * .26, cy + r * .4, r * .34, r * .14, -.3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + r * .26, cy + r * .4, r * .34, r * .14, .3, 0, 7); ctx.fill();
    ctx.fillStyle = '#6b3fa0';
    ctx.beginPath(); ctx.moveTo(cx, cy + r * 1.36); ctx.lineTo(cx - r * .4, cy + r * 1.18); ctx.lineTo(cx - r * .4, cy + r * 1.54); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy + r * 1.36); ctx.lineTo(cx + r * .4, cy + r * 1.18); ctx.lineTo(cx + r * .4, cy + r * 1.54); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a2a72'; ctx.beginPath(); ctx.arc(cx, cy + r * 1.36, r * .11, 0, 7); ctx.fill();
  }
  // brows, eyes (lashes for Madame), nose, mouth / lips
  ctx.strokeStyle = forger.style === 'monocle' ? '#b8b2a4' : forger.hair;
  ctx.lineWidth = forger.style === 'beard' ? 8 : 5; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(cx + s * r * .18, cy - r * .3);
    ctx.quadraticCurveTo(cx + s * r * .38, cy - r * .4, cx + s * r * .56, cy - r * .28); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  ctx.fillStyle = '#fff6e0';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * r * .36, cy - r * .05, r * .16, r * .12, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#241408';
  ctx.beginPath(); ctx.arc(cx - r * .36, cy - r * .05, r * .075, 0, 7); ctx.arc(cx + r * .36, cy - r * .05, r * .075, 0, 7); ctx.fill();
  if (forger.style === 'bun') {
    ctx.strokeStyle = '#241408'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + s * (r * .26 + i * r * .1), cy - r * .15);
      ctx.lineTo(cx + s * (r * .24 + i * r * .12), cy - r * .26); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  ctx.strokeStyle = 'rgba(122,58,42,.8)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + r * .04, cy + r * .02);
  ctx.quadraticCurveTo(cx - r * .07, cy + r * .24, cx + r * .06, cy + r * .3); ctx.stroke();
  ctx.lineCap = 'butt';
  if (forger.style === 'bun') {
    ctx.fillStyle = '#b3232a';
    ctx.beginPath(); ctx.ellipse(cx, cy + r * .58, r * .26, r * .11, 0, 0, 7); ctx.fill();
  } else if (forger.style !== 'beard' && forger.style !== 'monocle') {
    ctx.strokeStyle = '#7a3a2a'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy + r * .42, r * .3, .3, Math.PI - .3); ctx.stroke();
  }
  if (forger.style === 'monocle') {
    // spectacles over both eyes + monocle ring and chain on the right
    ctx.strokeStyle = '#3a2a4a'; ctx.lineWidth = 4;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * r * .36, cy - r * .05, r * .27, 0, 7); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx - r * .09, cy - r * .12); ctx.lineTo(cx + r * .09, cy - r * .12); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx + r * .36, cy - r * .05, r * .34, 0, 7); ctx.stroke();
    ctx.lineWidth = 3; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(cx + r * .62, cy + r * .18);
    ctx.quadraticCurveTo(cx + r * .95, cy + r * .8, cx + r * .55, cy + r * 1.3); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (dimmed) { ctx.fillStyle = 'rgba(30,20,14,.55)'; ctx.fillRect(x, y, w, h); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(46,26,10,.7)'; ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 12); ctx.stroke();
}

function fingerprint(ctx, x, y, r, color) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = color; ctx.lineWidth = 3.2;
  for (let i = 1; i <= 6; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, r * i / 6, r * 1.22 * i / 6, 0, Math.PI * .15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAccuse(ctx, state) {
  paperBg(ctx);
  const guilty = FORGERS[state.guilty];
  const done = state.accused;
  text(ctx, done ? 'CASE CLOSED — THE FORGER IS NAMED' : 'ACCUSE THE FORGER', 22, 34, 36, done ? CRIMSON : INK, 'left', 900);
  text(ctx, done
    ? `All ${TOTAL_PAINTINGS} paintings closed · ${TOTAL_LIES} / ${TOTAL_LIES} lies ringed · the vault twin ended upside down at 180°`
    : `The ink on the twin's frame is a ${guilty.clue}. Whose hand left it?`,
    22, 70, 20, '#6e4a22', 'left', 700);
  chip(ctx, 972, 14, 286, 46, done ? CRIMSON : TEAL, done ? '+500 · GUILTY NAMED' : 'ONE ACCUSATION', 21);

  const cw = 292, ch = 372, y0 = 96;
  FORGERS.forEach((f, i) => {
    const x = 22 + i * (cw + 18);
    const isGuilty = i === state.guilty;
    portrait(ctx, x, y0, cw, ch, f, done && !isGuilty);
    text(ctx, f.name.toUpperCase(), x + cw / 2, y0 + ch - 52, 23, '#fff6e0', 'center', 900);
    chip(ctx, x + cw / 2 - 78, y0 + ch - 40, 156, 30, f.color, f.ink.toUpperCase(), 15);
    if (done && isGuilty) {
      // stamp across the top of the card, above the hair — eyes and
      // face stay fully visible
      stamp(ctx, x + cw * 0.40, y0 + 42, 'GUILTY', CRIMSON, -0.16, 42);
      // wax seal, clear of the name below
      ctx.fillStyle = CRIMSON; ctx.beginPath(); ctx.arc(x + cw - 50, y0 + ch - 128, 36, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7a141c'; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = '#f3d9a8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x + cw - 50, y0 + ch - 128, 26, 0, 7); ctx.stroke();
      text(ctx, 'F', x + cw - 50, y0 + ch - 127, 32, '#f3d9a8', 'center', 900);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 6;
      rr(ctx, x - 5, y0 - 5, cw + 10, ch + 10, 15); ctx.stroke();
    }
    if (done && !isGuilty) stamp(ctx, x + cw * 0.40, y0 + 40, 'INNOCENT', '#33543a', 0.12, 26);
  });
  state.accuseRects = FORGERS.map((f, i) => ({ x: 22 + i * (cw + 18), y: y0, w: cw, h: ch }));

  // fingerprint evidence panel — fills the bottom, payoff happening
  ctx.fillStyle = '#fff6e0'; rr(ctx, 22, 492, 832, 212, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(110,74,34,.65)'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, 'THE EVIDENCE', 46, 522, 20, CRIMSON, 'left', 900);
  fingerprint(ctx, 140, 616, 52, guilty.color);
  text(ctx, 'on the twin\u2019s frame', 140, 692, 16, INK, 'center', 700);
  text(ctx, '=', 252, 612, 44, INK, 'center', 900);
  fingerprint(ctx, 356, 616, 52, guilty.color);
  text(ctx, `${guilty.name}\u2019s hand`, 356, 692, 16, INK, 'center', 700);
  if (done) {
    stamp(ctx, 560, 580, 'INK MATCH 98%', CRIMSON, -0.1, 30);
    text(ctx, `${guilty.name} forged all ${TOTAL_PAINTINGS} twins.`, 560, 636, 20, INK, 'center', 800);
    text(ctx, 'Every lie ringed. Every twin turned.', 560, 664, 18, '#6e4a22', 'center', 700);
  } else {
    text(ctx, `A ${guilty.clue} is smudged`, 560, 592, 20, INK, 'center', 800);
    text(ctx, 'on the frame. Match the ink,', 560, 622, 20, INK, 'center', 800);
    text(ctx, 'name the hand. +500 if right.', 560, 652, 20, INK, 'center', 800);
  }
  ctx.fillStyle = TEAL; rr(ctx, 872, 492, 386, 140, 14); ctx.fill();
  text(ctx, done ? `${TOTAL_LIES} / ${TOTAL_LIES} LIES` : `${state.ringedCount} / ${TOTAL_LIES} LIES`, 1065, 540, 34, '#fff6e0', 'center', 900);
  text(ctx, done ? `${TOTAL_PAINTINGS} / ${TOTAL_PAINTINGS} paintings closed` : `${state.closedCount} / ${TOTAL_PAINTINGS} paintings closed`, 1065, 582, 19, '#fff6e0', 'center', 700);
  drawButtons(ctx, state);
}

export function draw(ctx, state) {
  if (state.mode === 'map') drawMap(ctx, state);
  else if (state.mode === 'accuse') drawAccuse(ctx, state);
  else drawPlay(ctx, state);
}
