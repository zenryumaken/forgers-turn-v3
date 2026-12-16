// Deterministic painting generation + canvas art for every place.
// A painting is a coherent scene: layered backdrop (sky, distance,
// floor, foreground) plus 16 LARGE themed props on a jittered grid.
// The twin mutates `lies` of those props; each lie gets a unique name.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PALETTE = ['#b3232a', '#0e7c86', '#e8b13a', '#2e7d4f', '#6b3fa0', '#e86a4a', '#2e5a8a', '#c95a8a', '#8a5a34', '#3a8a7a'];
const MUTATIONS = ['color', 'vanish', 'shrink', 'swap', 'stripes', 'grow', 'flip'];
const COLOR_NAMES = { '#0e7c86': 'teal', '#b3232a': 'crimson', '#e8b13a': 'gold', '#6b3fa0': 'violet', '#2e7d4f': 'green' };

export function buildPainting(scene, seed = 7) {
  const rand = rng(seed * 100003 + scene.index * 7919 + 13);
  const pool = scene.theme.props;
  const start = (scene.mood * 5 + scene.index) % pool.length;
  const chosen = [];
  for (let i = 0; i < 16; i++) chosen.push(pool[(start + i) % pool.length]);
  // Shuffle prop order deterministically so moods of a place differ.
  for (let i = chosen.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
  }
  const props = chosen.map(([label, kind], i) => {
    const col = i % 4, row = Math.floor(i / 4);
    return {
      id: i, label, kind,
      x: 0.14 + col * 0.24 + (rand() - 0.5) * 0.05,
      y: 0.20 + row * 0.215 + (rand() - 0.5) * 0.04,
      s: 0.92 + rand() * 0.35,
      color: PALETTE[Math.floor(rand() * PALETTE.length)],
      flip: kind === 'seal' ? 1 : (rand() < 0.3 ? -1 : 1),
      rot: (rand() - 0.5) * 0.08,
    };
  });
  // Pick which props lie: spread across the grid, deterministic.
  const order = props.map(p => p.id);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const unused = pool.filter(([label]) => !chosen.some(c => c[0] === label));
  const lies = order.slice(0, scene.lies).map((propId, k) => {
    const prop = props[propId];
    const type = MUTATIONS[k % MUTATIONS.length];
    const lie = { id: k, propId, type, name: '' };
    if (type === 'color') {
      const options = Object.keys(COLOR_NAMES).filter(c => c !== prop.color);
      lie.toColor = options[Math.floor(rand() * options.length)];
      lie.name = `The ${prop.label} turned ${COLOR_NAMES[lie.toColor]}`;
    } else if (type === 'vanish') lie.name = `The ${prop.label} vanished`;
    else if (type === 'shrink') lie.name = `The ${prop.label} shrank`;
    else if (type === 'grow') lie.name = `The ${prop.label} grew huge`;
    else if (type === 'flip') lie.name = `The ${prop.label} flipped over`;
    else if (type === 'stripes') lie.name = `The ${prop.label} grew stripes`;
    else {
      const swap = unused[k % unused.length];
      lie.toKind = swap[1]; lie.toLabel = swap[0];
      lie.name = `The ${prop.label} became a ${swap[0].replace(/^(the|a) /, '')}`;
    }
    return lie;
  });
  // Case-file order: reading order by position, so names list top-down.
  lies.sort((a, b) => {
    const pa = props[a.propId], pb = props[b.propId];
    return pa.y - pb.y || pa.x - pb.x;
  });
  lies.forEach((lie, i) => { lie.id = i; });
  return { scene, props, lies, seed };
}

export function twinProp(painting, prop) {
  const lie = painting.lies.find(l => l.propId === prop.id);
  if (!lie) return { ...prop, lie: null };
  const p = { ...prop, lie };
  if (lie.type === 'color') p.color = lie.toColor;
  if (lie.type === 'vanish') p.gone = true;
  if (lie.type === 'shrink') p.s *= 0.45;
  if (lie.type === 'grow') p.s *= 1.55;
  if (lie.type === 'flip') { p.flip *= -1; p.rot += Math.PI; }
  if (lie.type === 'stripes') p.stripes = true;
  if (lie.type === 'swap') p.kind = lie.toKind;
  return p;
}

// ---------- backdrop art (local coords, painting is w x h) ----------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export { rr };

function drawBackdrop(ctx, w, h, scene) {
  const t = scene.theme;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, t.sky[0]); g.addColorStop(0.62, t.sky[1]); g.addColorStop(1, t.floor);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const rand = rng(scene.index * 31 + 5);
  const night = t.kind === 'night' || t.kind === 'vault' || t.kind === 'station';
  // sun / moon
  ctx.fillStyle = night ? '#f3e9c8' : '#fff3c4';
  ctx.beginPath(); ctx.arc(w * 0.82, h * 0.16, h * 0.075, 0, 7); ctx.fill();
  if (night) {
    ctx.fillStyle = t.sky[0];
    ctx.beginPath(); ctx.arc(w * 0.85, h * 0.13, h * 0.065, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,200,.9)';
    for (let i = 0; i < 46; i++) { ctx.beginPath(); ctx.arc(rand() * w, rand() * h * 0.5, 1.6, 0, 7); ctx.fill(); }
  }
  // distant layer per kind
  ctx.fillStyle = t.wall;
  ctx.globalAlpha = 0.55;
  if (t.kind === 'harbour' || t.kind === 'reef') {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(w * (0.1 + i * 0.22), h * 0.66, w * 0.16, h * 0.07, 0, Math.PI, 0);
      ctx.fill();
    }
  } else if (t.kind === 'market' || t.kind === 'carnival' || t.kind === 'station') {
    for (let i = 0; i < 6; i++) {
      const bw = w * (0.13 + rand() * 0.08), bh = h * (0.28 + rand() * 0.22);
      ctx.fillRect(i * w * 0.17, h * 0.72 - bh, bw, bh);
      ctx.beginPath();
      ctx.moveTo(i * w * 0.17 - 4, h * 0.72 - bh);
      ctx.lineTo(i * w * 0.17 + bw / 2, h * 0.72 - bh - h * 0.07);
      ctx.lineTo(i * w * 0.17 + bw + 4, h * 0.72 - bh);
      ctx.closePath(); ctx.fill();
    }
  } else {
    // interior arches / windows
    for (let i = 0; i < 3; i++) {
      const x = w * (0.08 + i * 0.33);
      rr(ctx, x, h * 0.08, w * 0.24, h * 0.58, w * 0.11); ctx.fill();
    }
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 3; i++) {
      const x = w * (0.11 + i * 0.33);
      rr(ctx, x, h * 0.11, w * 0.18, h * 0.52, w * 0.08); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // floor
  ctx.fillStyle = t.floor; ctx.fillRect(0, h * 0.74, w, h * 0.26);
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(0, h * 0.74, w, 3);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;
  for (let i = 1; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(w * i / 7, h * 0.74); ctx.lineTo(w * (i / 7 - 0.06), h); ctx.stroke();
  }
  // hanging bunting / lamps along the top — these betray the turn
  ctx.strokeStyle = 'rgba(60,36,16,.65)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, h * 0.03);
  ctx.quadraticCurveTo(w / 2, h * 0.13, w, h * 0.03); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9;
    const x = w * u, y = h * 0.03 + Math.sin(u * Math.PI) * h * 0.05;
    ctx.fillStyle = PALETTE[(i + scene.index) % PALETTE.length];
    ctx.beginPath();
    ctx.moveTo(x - w * 0.022, y); ctx.lineTo(x + w * 0.022, y); ctx.lineTo(x, y + h * 0.07);
    ctx.closePath(); ctx.fill();
  }
  // painterly speckle
  ctx.fillStyle = 'rgba(255,255,255,.10)';
  for (let i = 0; i < 90; i++) ctx.fillRect(rand() * w, rand() * h, 3, 2);
}

// ---------- prop art ----------

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f);
  return `rgb(${r|0},${g|0},${b|0})`;
}

const ARCH = {
  lighthouse:'tower', dome:'tower', column:'column', tower:'tower', pier:'box', shelf:'box',
  kettle:'vessel', teapot:'vessel', jug:'vessel', bottle:'vessel', amphora:'vessel', can:'vessel', mister:'vessel', churn:'vessel', cup:'vessel',
  loaf:'round', clock:'round', globe:'round', moon:'round', planet:'round', sphere:'round', buoy:'round', bowl:'round', pan:'round', coins:'round',
  stool:'furniture', chair:'furniture', bench:'furniture', table:'furniture', desk:'furniture', stove:'box', safe:'box', chest:'box', crate:'box', barrel:'box', suitcase:'box', booth:'box', pot:'box',
  cat:'animal', owl:'animal', gull:'animal', fish:'animal', turtle:'animal', crab:'animal', seahorse:'animal', butterfly:'animal', snail:'animal', duck:'animal', horse:'animal', teddy:'animal',
  leaf:'plant', fern:'plant', orchid:'plant', sunflower:'plant', kelp:'plant', coral:'plant', anemone:'plant', mushrooms:'plant', wheat:'plant', herbs:'plant', garland:'plant',
  lamp:'hanging', lantern:'hanging', chandelier:'hanging', candelabra:'hanging', lights:'hanging', jelly:'hanging', bubbles:'hanging',
  boat:'vehicle', sail:'vehicle', train:'vehicle', cart:'vehicle', trolley:'vehicle',
  curtain:'textile', banner:'textile', flag:'textile', awning:'textile', tent:'textile', carpet:'textile', rug:'textile', apron:'textile', sign:'textile', board:'textile',
  wheel:'wheel', ferris:'wheel', anchor:'anchor', key:'key', telescope:'telescope', ladder:'ladder',
  books:'books', scroll:'books', chart:'books', papers:'books', card:'books', canvases:'books', portrait:'books', mirror:'books', window:'books', screen:'books',
  jar:'vessel', basket:'box', sack:'box', cake:'round', scale:'scale', pin:'pin', hat:'hat', bell:'bell',
  starfish:'star', shell:'round', clam:'round', helmet:'hat', coil:'wheel', net:'net', kite:'textile',
  violin:'instrument', cello:'instrument', harp:'instrument', trumpet:'instrument', piano:'box',
  crown:'crown', necklace:'necklace', seal:'seal', magnifier:'magnifier', hourglass:'hourglass',
  fountain:'fountain', arch:'arch', cage:'cage', stones:'round', pots:'box', vase:'vessel',
  shoe:'shoe', fan:'fan', rail:'ladder', stand:'ladder', parasol:'parasol', umbrella:'parasol',
  pyramid:'pyramid', balloons:'balloons', candy:'round', peg:'pin', cannon:'cannon', steam:'steam',
  comet:'star', quill:'quill', egg:'round',
};

function drawProp(ctx, p, w, h) {
  const x = p.x * w, y = p.y * h, u = h * 0.105 * p.s; // half-size unit
  ctx.save();
  ctx.translate(x, y); ctx.rotate(p.rot); ctx.scale(p.flip, 1);
  // ground shadow
  ctx.fillStyle = 'rgba(40,20,8,.28)';
  ctx.beginPath(); ctx.ellipse(0, u * 0.95, u * 0.85, u * 0.2, 0, 0, 7); ctx.fill();
  const c = p.color, d = shade(c, 0.62), l = shade(c, 1.35);
  ctx.lineWidth = Math.max(2, u * 0.07); ctx.strokeStyle = 'rgba(46,26,10,.8)';
  const kind = ARCH[p.kind] || 'round';
  const fill = (col) => { ctx.fillStyle = col; ctx.fill(); ctx.stroke(); };

  if (kind === 'tower') {
    ctx.beginPath(); ctx.moveTo(-u * .55, u); ctx.lineTo(-u * .34, -u); ctx.lineTo(u * .34, -u); ctx.lineTo(u * .55, u); ctx.closePath(); fill(c);
    ctx.fillStyle = '#fff6e0'; ctx.fillRect(-u * .44, -u * .25, u * .88, u * .34);
    ctx.beginPath(); ctx.moveTo(-u * .5, -u); ctx.lineTo(0, -u * 1.45); ctx.lineTo(u * .5, -u); ctx.closePath(); fill(d);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(0, -u * .72, u * .2, 0, 7); ctx.fill(); ctx.stroke();
  } else if (kind === 'column') {
    // fluted marble column with capital and base — not a lighthouse
    ctx.fillStyle = '#e8ddc8'; rr(ctx, -u * .42, -u * .95, u * .84, u * 1.9, u * .08); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,96,64,.65)'; ctx.lineWidth = u * .05;
    for (const fx of [-.24, 0, .24]) {
      ctx.beginPath(); ctx.moveTo(fx * u, -u * .8); ctx.lineTo(fx * u, u * .8); ctx.stroke();
    }
    ctx.fillStyle = c;
    ctx.fillRect(-u * .62, -u * 1.12, u * 1.24, u * .24); ctx.strokeRect(-u * .62, -u * 1.12, u * 1.24, u * .24);
    ctx.fillRect(-u * .62, u * .88, u * 1.24, u * .24); ctx.strokeRect(-u * .62, u * .88, u * 1.24, u * .24);
  } else if (kind === 'vessel') {
    ctx.beginPath(); ctx.moveTo(-u * .62, u * .85); ctx.quadraticCurveTo(-u * .8, -u * .2, -u * .3, -u * .55);
    ctx.lineTo(u * .3, -u * .55); ctx.quadraticCurveTo(u * .8, -u * .2, u * .62, u * .85); ctx.closePath(); fill(c);
    ctx.fillStyle = d; ctx.fillRect(-u * .34, -u * .85, u * .68, u * .32); ctx.strokeRect(-u * .34, -u * .85, u * .68, u * .32);
    ctx.beginPath(); ctx.arc(u * .72, 0, u * .34, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-u * .28, -u * .05, u * .14, u * .42, .25, 0, 7); ctx.fill();
  } else if (kind === 'round') {
    ctx.beginPath(); ctx.arc(0, 0, u * .82, 0, 7); fill(c);
    ctx.beginPath(); ctx.arc(0, 0, u * .58, 0, 7); ctx.fillStyle = l; ctx.fill(); ctx.stroke();
    ctx.fillStyle = d; ctx.beginPath(); ctx.arc(0, 0, u * .18, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(46,26,10,.85)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(u * .4, -u * .3); ctx.moveTo(0, 0); ctx.lineTo(-u * .15, -u * .48); ctx.stroke();
  } else if (kind === 'box') {
    rr(ctx, -u * .85, -u * .62, u * 1.7, u * 1.45, u * .12); fill(c);
    ctx.fillStyle = d; ctx.fillRect(-u * .85, -u * .62, u * 1.7, u * .34);
    ctx.strokeRect(-u * .85, -u * .62, u * 1.7, u * .34);
    ctx.fillStyle = '#e8b13a'; rr(ctx, -u * .17, -u * .42, u * .34, u * .42, u * .08); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.moveTo(-u * .6, u * .1); ctx.lineTo(u * .6, u * .1); ctx.stroke();
  } else if (kind === 'furniture') {
    rr(ctx, -u * .8, -u * .95, u * 1.6, u * .95, u * .14); fill(c);
    ctx.fillStyle = l; rr(ctx, -u * .62, -u * .78, u * 1.24, u * .6, u * .1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = d;
    ctx.fillRect(-u * .72, 0, u * .2, u); ctx.fillRect(u * .52, 0, u * .2, u);
    ctx.fillRect(-u * .85, -u * .08, u * 1.7, u * .22);
  } else if (kind === 'animal') {
    ctx.beginPath(); ctx.ellipse(0, u * .25, u * .85, u * .58, 0, 0, 7); fill(c);
    ctx.beginPath(); ctx.arc(u * .62, -u * .42, u * .42, 0, 7); fill(l);
    ctx.beginPath(); ctx.moveTo(u * .38, -u * .74); ctx.lineTo(u * .5, -u * 1.12); ctx.lineTo(u * .68, -u * .8); ctx.closePath(); fill(c);
    ctx.beginPath(); ctx.moveTo(u * .72, -u * .78); ctx.lineTo(u * .92, -u * 1.1); ctx.lineTo(u * .98, -u * .66); ctx.closePath(); fill(c);
    ctx.fillStyle = '#241408'; ctx.beginPath(); ctx.arc(u * .74, -u * .46, u * .08, 0, 7); ctx.fill();
    ctx.strokeStyle = d; ctx.lineWidth = u * .16;
    ctx.beginPath(); ctx.moveTo(-u * .8, u * .2); ctx.quadraticCurveTo(-u * 1.25, -u * .3, -u * .95, -u * .8); ctx.stroke();
    ctx.fillStyle = d; ctx.fillRect(-u * .55, u * .72, u * .22, u * .3); ctx.fillRect(u * .35, u * .72, u * .22, u * .3);
  } else if (kind === 'plant') {
    ctx.beginPath(); ctx.moveTo(-u * .45, u); ctx.lineTo(u * .45, u); ctx.lineTo(u * .32, u * .35); ctx.lineTo(-u * .32, u * .35); ctx.closePath(); fill('#a85a34');
    for (let i = -2; i <= 2; i++) {
      ctx.save(); ctx.rotate(i * .38);
      ctx.beginPath(); ctx.ellipse(0, -u * .55, u * .26, u * .72, 0, 0, 7); fill(i % 2 ? c : l);
      ctx.restore();
    }
    ctx.fillStyle = '#e86a8a'; ctx.beginPath(); ctx.arc(0, -u * .62, u * .2, 0, 7); ctx.fill(); ctx.stroke();
  } else if (kind === 'hanging') {
    ctx.strokeStyle = 'rgba(46,26,10,.9)'; ctx.lineWidth = u * .07;
    ctx.beginPath(); ctx.moveTo(0, -u * 1.5); ctx.lineTo(0, -u * .55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-u * .55, -u * .55); ctx.lineTo(u * .55, -u * .55); ctx.lineTo(u * .4, u * .55); ctx.lineTo(-u * .4, u * .55); ctx.closePath(); fill(c);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(0, 0, u * .34, 0, 7); ctx.fill(); ctx.stroke();
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(i * u * .55, u * .78, u * .13, 0, 7); ctx.fill(); ctx.stroke();
    }
  } else if (kind === 'vehicle') {
    ctx.beginPath(); ctx.moveTo(-u * 1.05, u * .35); ctx.lineTo(u * 1.05, u * .35); ctx.lineTo(u * .7, u * .95); ctx.lineTo(-u * .7, u * .95); ctx.closePath(); fill(c);
    ctx.strokeStyle = 'rgba(46,26,10,.9)'; ctx.lineWidth = u * .09;
    ctx.beginPath(); ctx.moveTo(0, u * .35); ctx.lineTo(0, -u * 1.25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -u * 1.25); ctx.lineTo(u * .78, u * .3); ctx.lineTo(0, u * .3); ctx.closePath(); fill('#fff6e0');
    ctx.beginPath(); ctx.moveTo(0, -u * 1.05); ctx.lineTo(-u * .62, u * .3); ctx.lineTo(0, u * .3); ctx.closePath(); fill(l);
    ctx.beginPath(); ctx.moveTo(0, -u * 1.25); ctx.lineTo(u * .42, -u * 1.08); ctx.lineTo(0, -u * .92); ctx.closePath(); fill('#b3232a');
  } else if (kind === 'textile') {
    rr(ctx, -u * .8, -u * 1.05, u * 1.6, u * 2.0, u * .08); fill(c);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.4)' : 'rgba(0,0,0,.16)';
      ctx.fillRect(-u * .8 + i * u * .4, -u * 1.05, u * .2, u * 2.0);
    }
    ctx.fillStyle = '#e8b13a'; ctx.fillRect(-u * .92, -u * 1.18, u * 1.84, u * .16);
  } else if (kind === 'wheel') {
    ctx.beginPath(); ctx.arc(0, 0, u * .92, 0, 7); ctx.lineWidth = u * .16; ctx.strokeStyle = c; ctx.stroke();
    ctx.lineWidth = u * .08; ctx.strokeStyle = d;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * u * .9, Math.sin(a) * u * .9); ctx.stroke();
    }
    ctx.fillStyle = '#e8b13a'; ctx.beginPath(); ctx.arc(0, 0, u * .24, 0, 7); ctx.fill(); ctx.stroke();
  } else if (kind === 'books') {
    rr(ctx, -u * .72, -u * 1.0, u * 1.44, u * 1.95, u * .08); fill(c);
    rr(ctx, -u * .55, -u * .82, u * 1.1, u * 1.6, u * .05); ctx.fillStyle = '#fff6e0'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,58,34,.7)'; ctx.lineWidth = u * .05;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-u * .4, -u * .55 + i * u * .28); ctx.lineTo(u * .4, -u * .55 + i * u * .28); ctx.stroke(); }
    ctx.fillStyle = '#e8b13a'; ctx.beginPath(); ctx.arc(0, u * .62, u * .16, 0, 7); ctx.fill();
  } else if (kind === 'hat') {
    ctx.beginPath(); ctx.ellipse(0, u * .45, u * 1.0, u * .26, 0, 0, 7); fill(c);
    ctx.beginPath(); ctx.moveTo(-u * .55, u * .45); ctx.quadraticCurveTo(-u * .5, -u * .75, 0, -u * .8);
    ctx.quadraticCurveTo(u * .5, -u * .75, u * .55, u * .45); ctx.closePath(); fill(l);
    ctx.fillStyle = d; ctx.fillRect(-u * .55, u * .18, u * 1.1, u * .22);
  } else if (kind === 'bell') {
    ctx.beginPath(); ctx.moveTo(-u * .7, u * .6); ctx.quadraticCurveTo(-u * .7, -u * .7, 0, -u * .85);
    ctx.quadraticCurveTo(u * .7, -u * .7, u * .7, u * .6); ctx.closePath(); fill('#e8b13a');
    ctx.fillStyle = '#8a5a10'; ctx.fillRect(-u * .82, u * .6, u * 1.64, u * .2);
    ctx.beginPath(); ctx.arc(0, u * .95, u * .2, 0, 7); fill(c);
  } else if (kind === 'scale') {
    ctx.fillStyle = d; ctx.fillRect(-u * .08, -u * 1.0, u * .16, u * 1.8);
    ctx.fillRect(-u * .95, -u * 1.05, u * 1.9, u * .13);
    for (const sx of [-0.8, 0.8]) {
      ctx.strokeStyle = 'rgba(46,26,10,.85)'; ctx.lineWidth = u * .05;
      ctx.beginPath(); ctx.moveTo(sx * u, -u * .95); ctx.lineTo((sx - .32) * u, -u * .25);
      ctx.moveTo(sx * u, -u * .95); ctx.lineTo((sx + .32) * u, -u * .25); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx * u, -u * .28, u * .36, 0, Math.PI); fill(c);
    }
    ctx.fillStyle = d; ctx.fillRect(-u * .5, u * .8, u, u * .2);
  } else if (kind === 'key') {
    ctx.beginPath(); ctx.arc(-u * .45, -u * .3, u * .48, 0, 7); ctx.lineWidth = u * .2; ctx.strokeStyle = '#e8b13a'; ctx.stroke();
    ctx.strokeStyle = '#c9920e'; ctx.lineWidth = u * .18;
    ctx.beginPath(); ctx.moveTo(-u * .12, 0); ctx.lineTo(u * .85, u * .75); ctx.stroke();
    ctx.lineWidth = u * .14;
    ctx.beginPath(); ctx.moveTo(u * .55, u * .5); ctx.lineTo(u * .85, u * .3);
    ctx.moveTo(u * .78, u * .68); ctx.lineTo(u * 1.05, u * .48); ctx.stroke();
  } else if (kind === 'telescope') {
    ctx.save(); ctx.rotate(-.55);
    rr(ctx, -u * 1.05, -u * .24, u * 2.1, u * .48, u * .2); fill('#c9920e');
    ctx.fillStyle = c; ctx.fillRect(u * .45, -u * .3, u * .3, u * .6);
    ctx.restore();
    ctx.strokeStyle = d; ctx.lineWidth = u * .11;
    ctx.beginPath(); ctx.moveTo(0, u * .1); ctx.lineTo(-u * .6, u); ctx.moveTo(0, u * .1); ctx.lineTo(u * .6, u); ctx.moveTo(0, u * .1); ctx.lineTo(0, u); ctx.stroke();
  } else if (kind === 'ladder') {
    ctx.strokeStyle = c; ctx.lineWidth = u * .14;
    ctx.beginPath(); ctx.moveTo(-u * .45, -u * 1.1); ctx.lineTo(-u * .45, u * 1.05);
    ctx.moveTo(u * .45, -u * 1.1); ctx.lineTo(u * .45, u * 1.05); ctx.stroke();
    ctx.lineWidth = u * .1; ctx.strokeStyle = d;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-u * .45, -u * .8 + i * u * .42); ctx.lineTo(u * .45, -u * .8 + i * u * .42); ctx.stroke(); }
  } else if (kind === 'instrument') {
    ctx.beginPath(); ctx.ellipse(-u * .15, u * .35, u * .62, u * .75, .4, 0, 7); fill(c);
    ctx.beginPath(); ctx.ellipse(u * .28, -u * .18, u * .42, u * .5, .4, 0, 7); fill(l);
    ctx.strokeStyle = d; ctx.lineWidth = u * .13;
    ctx.beginPath(); ctx.moveTo(u * .45, -u * .45); ctx.lineTo(u * .95, -u * 1.05); ctx.stroke();
    ctx.fillStyle = '#241408'; ctx.beginPath(); ctx.arc(0, u * .15, u * .17, 0, 7); ctx.fill();
  } else if (kind === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? u * .45 : u * .95;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); fill('#e8b13a');
    ctx.fillStyle = '#241408';
    ctx.beginPath(); ctx.arc(-u * .16, -u * .08, u * .07, 0, 7); ctx.arc(u * .16, -u * .08, u * .07, 0, 7); ctx.fill();
  } else if (kind === 'anchor') {
    ctx.strokeStyle = c; ctx.lineWidth = u * .17;
    ctx.beginPath(); ctx.arc(0, -u * .78, u * .26, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -u * .52); ctx.lineTo(0, u * .8);
    ctx.moveTo(-u * .55, -u * .25); ctx.lineTo(u * .55, -u * .25); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, u * .05, u * .78, .25, Math.PI - .25); ctx.stroke();
  } else if (kind === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-u * .85, u * .55); ctx.lineTo(-u * .85, -u * .45); ctx.lineTo(-u * .4, u * .05);
    ctx.lineTo(0, -u * .75); ctx.lineTo(u * .4, u * .05); ctx.lineTo(u * .85, -u * .45); ctx.lineTo(u * .85, u * .55);
    ctx.closePath(); fill('#e8b13a');
    for (const [jx, jc] of [[-.45, '#b3232a'], [0, '#0e7c86'], [.45, '#6b3fa0']]) {
      ctx.fillStyle = jc; ctx.beginPath(); ctx.arc(jx * u, u * .3, u * .15, 0, 7); ctx.fill(); ctx.stroke();
    }
  } else if (kind === 'parasol') {
    ctx.beginPath(); ctx.arc(0, u * .25, u * 1.05, Math.PI, 0); ctx.closePath(); fill(c);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.45)' : 'rgba(0,0,0,.14)';
      ctx.beginPath(); ctx.moveTo(0, u * .25);
      ctx.arc(0, u * .25, u * 1.05, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = d; ctx.lineWidth = u * .09;
    ctx.beginPath(); ctx.moveTo(0, u * .25); ctx.lineTo(0, u * 1.05); ctx.quadraticCurveTo(0, u * 1.3, u * .3, u * 1.22); ctx.stroke();
  } else if (kind === 'balloons') {
    for (const [bx, by, bc] of [[-.45, -.5, c], [.1, -.85, '#e8b13a'], [.55, -.4, '#0e7c86']]) {
      ctx.beginPath(); ctx.ellipse(bx * u, by * u, u * .42, u * .52, 0, 0, 7); fill(bc);
      ctx.strokeStyle = 'rgba(46,26,10,.7)'; ctx.lineWidth = u * .04;
      ctx.beginPath(); ctx.moveTo(bx * u, (by + .52) * u); ctx.quadraticCurveTo(bx * u * .5, u * .4, 0, u); ctx.stroke();
    }
  } else if (kind === 'hourglass') {
    ctx.fillStyle = d; ctx.fillRect(-u * .55, -u * 1.05, u * 1.1, u * .18); ctx.fillRect(-u * .55, u * .87, u * 1.1, u * .18);
    ctx.beginPath(); ctx.moveTo(-u * .45, -u * .87); ctx.lineTo(u * .45, -u * .87); ctx.lineTo(u * .1, 0);
    ctx.lineTo(u * .45, u * .87); ctx.lineTo(-u * .45, u * .87); ctx.lineTo(-u * .1, 0); ctx.closePath();
    ctx.fillStyle = 'rgba(210,235,240,.75)'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-u * .3, u * .87); ctx.lineTo(0, u * .3); ctx.lineTo(u * .3, u * .87); ctx.closePath(); fill('#e8b13a');
  } else if (kind === 'magnifier') {
    ctx.beginPath(); ctx.arc(-u * .2, -u * .25, u * .62, 0, 7);
    ctx.fillStyle = 'rgba(200,235,245,.65)'; ctx.fill();
    ctx.lineWidth = u * .14; ctx.strokeStyle = '#c9920e'; ctx.stroke();
    ctx.lineWidth = u * .2; ctx.strokeStyle = d;
    ctx.beginPath(); ctx.moveTo(u * .25, u * .2); ctx.lineTo(u * .85, u * .85); ctx.stroke();
  } else if (kind === 'seal') {
    ctx.beginPath(); ctx.arc(0, u * .25, u * .68, 0, 7); fill('#b3232a');
    ctx.beginPath(); ctx.arc(0, u * .25, u * .48, 0, 7); ctx.strokeStyle = '#f3d9a8'; ctx.lineWidth = u * .07; ctx.stroke();
    ctx.fillStyle = '#f3d9a8'; ctx.font = `900 ${u * .62}px Georgia,serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('F', 0, u * .28);
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(-u * .16, -u * 1.0, u * .32, u * .6);
  } else if (kind === 'necklace') {
    ctx.strokeStyle = '#e8b13a'; ctx.lineWidth = u * .07;
    ctx.beginPath(); ctx.arc(0, -u * .35, u * .72, .3, Math.PI - .3); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = .45 + i * (Math.PI - .9) / 6;
      ctx.fillStyle = '#fff6e0'; ctx.beginPath();
      ctx.arc(Math.cos(a) * u * .72, -u * .35 + Math.sin(a) * u * .72, u * .13, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#b3232a'; ctx.beginPath(); ctx.arc(0, u * .55, u * .2, 0, 7); ctx.fill(); ctx.stroke();
  } else if (kind === 'fountain') {
    ctx.beginPath(); ctx.ellipse(0, u * .65, u * .95, u * .3, 0, 0, 7); fill('#7fb3b0');
    ctx.fillStyle = d; ctx.fillRect(-u * .14, -u * .5, u * .28, u * 1.1);
    ctx.beginPath(); ctx.ellipse(0, -u * .45, u * .5, u * .16, 0, 0, 7); fill('#a8d4d0');
    ctx.strokeStyle = 'rgba(140,210,225,.95)'; ctx.lineWidth = u * .07;
    for (const sx of [-1, 0, 1]) {
      ctx.beginPath(); ctx.moveTo(0, -u * .95);
      ctx.quadraticCurveTo(sx * u * .55, -u * .8, sx * u * .75, u * .55); ctx.stroke();
    }
  } else if (kind === 'arch' || kind === 'cage') {
    ctx.beginPath(); ctx.arc(0, u * .95, u * .85, Math.PI, 0); ctx.lineTo(u * .85, u * .95);
    ctx.lineTo(u * .55, u * .95); ctx.arc(0, u * .95, u * .55, 0, Math.PI, true); ctx.closePath(); fill(c);
    if (kind === 'cage') {
      ctx.strokeStyle = d; ctx.lineWidth = u * .05;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * u * .3, -u * .6); ctx.lineTo(i * u * .3, u * .95); ctx.stroke(); }
    }
  } else if (kind === 'pyramid') {
    ctx.beginPath(); ctx.moveTo(0, -u * .95); ctx.lineTo(u * .95, u * .85); ctx.lineTo(-u * .95, u * .85); ctx.closePath(); fill(c);
    ctx.beginPath(); ctx.moveTo(0, -u * .95); ctx.lineTo(u * .95, u * .85); ctx.lineTo(0, u * .85); ctx.closePath();
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fill();
  } else if (kind === 'shoe') {
    ctx.beginPath(); ctx.moveTo(-u * .9, u * .55); ctx.quadraticCurveTo(-u * .2, u * .1, u * .35, -u * .15);
    ctx.quadraticCurveTo(u * .95, u * .05, u * .95, u * .55); ctx.closePath(); fill(c);
    ctx.fillStyle = d; ctx.fillRect(-u * .9, u * .55, u * 1.85, u * .2); ctx.fillRect(-u * .85, u * .75, u * .25, u * .35);
  } else if (kind === 'fan') {
    for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.rotate(-.8 + i * .4);
      ctx.beginPath(); ctx.moveTo(0, u * .7); ctx.lineTo(-u * .22, -u * .85); ctx.lineTo(u * .22, -u * .85); ctx.closePath();
      fill(i % 2 ? l : c); ctx.restore();
    }
  } else if (kind === 'steam') {
    ctx.fillStyle = 'rgba(245,245,250,.92)';
    for (const [sx, sy, sr] of [[-.5, .2, .5], [0, -.25, .68], [.55, .15, .52], [.1, .45, .6]]) {
      ctx.beginPath(); ctx.arc(sx * u, sy * u, sr * u, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(120,120,150,.5)'; ctx.lineWidth = u * .05;
    ctx.beginPath(); ctx.arc(0, -u * .25, u * .68, .4, 2.4); ctx.stroke();
  } else if (kind === 'net') {
    ctx.strokeStyle = 'rgba(70,50,30,.85)'; ctx.lineWidth = u * .045;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(i * u * .28, -u * .95); ctx.lineTo(i * u * .28, u * .95); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-u * .95, i * u * .28); ctx.lineTo(u * .95, i * u * .28); ctx.stroke();
    }
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(u * .2, u * .25, u * .42, u * .24, -.4, 0, 7); ctx.fill(); ctx.stroke();
  } else if (kind === 'cannon') {
    ctx.save(); ctx.rotate(-.35);
    rr(ctx, -u * .2, -u * .3, u * 1.35, u * .6, u * .25); fill('#3a3a44');
    ctx.restore();
    ctx.beginPath(); ctx.arc(-u * .35, u * .55, u * .42, 0, 7); fill('#8a5a34');
    ctx.beginPath(); ctx.arc(u * .45, u * .62, u * .34, 0, 7); fill('#8a5a34');
  } else if (kind === 'quill') {
    ctx.save(); ctx.rotate(.6);
    ctx.beginPath(); ctx.ellipse(0, -u * .3, u * .34, u * .85, 0, 0, 7); fill('#fff6e0');
    ctx.strokeStyle = d; ctx.lineWidth = u * .06;
    ctx.beginPath(); ctx.moveTo(0, -u * 1.1); ctx.lineTo(0, u * .95); ctx.stroke();
    ctx.restore();
  } else if (kind === 'pin') {
    ctx.save(); ctx.rotate(.5);
    rr(ctx, -u * 1.05, -u * .26, u * 2.1, u * .52, u * .26); fill('#d9a868');
    ctx.fillStyle = d; ctx.fillRect(-u * 1.05, -u * .12, u * .3, u * .24); ctx.fillRect(u * .75, -u * .12, u * .3, u * .24);
    ctx.restore();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, u * .8, 0, 7); fill(c);
    ctx.fillStyle = l; ctx.beginPath(); ctx.arc(-u * .25, -u * .25, u * .3, 0, 7); ctx.fill();
  }

  if (p.stripes) {
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, u * .95, 0, 7); ctx.clip();
    ctx.fillStyle = 'rgba(255,246,224,.85)';
    for (let i = -2; i < 3; i++) ctx.fillRect(-u, i * u * .42, u * 2, u * .2);
    ctx.restore();
  }
  ctx.restore();
}

// Draw one painting's contents in local coords (0..w, 0..h).
// twin=true applies the lies. found = Set of lie ids already ringed.
export function drawPaintingContent(ctx, w, h, painting, twin) {
  drawBackdrop(ctx, w, h, painting.scene);
  const sorted = [...painting.props].sort((a, b) => a.y - b.y);
  for (const prop of sorted) {
    const p = twin ? twinProp(painting, prop) : prop;
    if (p.gone) {
      // a pale ghost outline where the prop vanished
      ctx.save();
      ctx.strokeStyle = 'rgba(255,250,230,.75)'; ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.arc(prop.x * w, prop.y * h, h * 0.085 * prop.s, 0, 7); ctx.stroke();
      ctx.restore();
      continue;
    }
    drawProp(ctx, p, w, h);
  }
  // warm vignette so it reads as a painting, not a diagram
  const v = ctx.createRadialGradient(w / 2, h / 2, h * .35, w / 2, h / 2, w * .72);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(43,22,6,.30)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
}

export function liePoint(painting, lie) {
  const prop = painting.props[lie.propId];
  return { x: prop.x, y: prop.y, r: 0.105 * prop.s };
}
