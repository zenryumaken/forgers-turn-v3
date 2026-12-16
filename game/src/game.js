// Rules + staging for THE UPSIDE-DOWN GALLERY.
// Find a lie -> the twin turns +15 degrees and gravity follows.
// Ring every lie in a painting -> accuse the forger by ink clue.

import { FORGERS, SCENES, TOTAL_LIES, TOTAL_PAINTINGS, TURN_DEG } from './data.js';
import { buildPainting, liePoint } from './scenes.js';
import { LAYOUT, buttonsFor, draw, twinInverse } from './render.js';

export function newState(seed = 7) {
  return {
    seed, mode: 'map', sceneIndex: 34, painting: null,
    found: new Set(), findOrder: [], angle: 0,
    score: 0, combo: 1, strikes: 0, hintLie: null, message: '',
    closedCount: 34, ringedCount: 444, // campaign progress for staging
    closedScenes: new Set(SCENES.slice(0, 34).map(s => s.index)),
    guilty: SCENES[35].forger, accused: false, accuseCorrect: null,
    mapPaintings: SCENES.slice(18).map(s => buildPainting(s, seed)),
    mapRects: [], accuseRects: [],
  };
}

export function startScene(state, sceneIndex) {
  state.sceneIndex = sceneIndex;
  state.painting = buildPainting(SCENES[sceneIndex], state.seed);
  state.found = new Set(); state.findOrder = [];
  state.angle = SCENES[sceneIndex].startAngle;
  state.combo = 1; state.strikes = 0; state.hintLie = null;
  state.message = ''; state.mode = 'play';
  return state;
}

export function findLie(state, lieId) {
  if (state.found.has(lieId)) return false;
  state.found.add(lieId);
  state.findOrder.push(lieId);
  state.angle += TURN_DEG;
  state.score += 100 * state.combo;
  state.combo = Math.min(4, state.combo + 1);
  if (state.hintLie === lieId) state.hintLie = null;
  state.message = state.found.size === state.painting.scene.lies
    ? 'All lies ringed — accuse the forger!' : '';
  return true;
}

export function accuse(state, forgerIndex) {
  state.accused = true;
  state.accuseCorrect = forgerIndex === state.guilty;
  if (state.accuseCorrect) state.score += 500;
  return state.accuseCorrect;
}

// Click in painting-local normalized coords; returns lie id or -1.
export function lieAt(state, nx, ny) {
  let best = -1, bestD = 1e9;
  for (const lie of state.painting.lies) {
    if (state.found.has(lie.id)) continue;
    const p = liePoint(state.painting, lie);
    const dx = (nx - p.x) * 1.3, dy = ny - p.y; // painting is wider than tall
    const d = Math.hypot(dx, dy);
    if (d < 0.115 && d < bestD) { best = lie.id; bestD = d; }
  }
  return best;
}

export function handleClick(state, x, y) {
  for (const b of buttonsFor(state)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id === 'hint' && state.mode === 'play') {
        const open = state.painting.lies.filter(l => !state.found.has(l.id));
        if (open.length) { state.hintLie = open[0].id; state.score = Math.max(0, state.score - 50); }
      } else if (b.id === 'map') state.mode = 'map';
      else if (b.id === 'accuse') {
        state.guilty = state.painting.scene.forger;
        state.accused = false; state.mode = 'accuse';
      }
      return true;
    }
  }
  if (state.mode === 'map') {
    for (const r of state.mapRects) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        startScene(state, r.scene);
        return true;
      }
    }
    return false;
  }
  if (state.mode === 'accuse') {
    if (!state.accused) {
      state.accuseRects.forEach((r, i) => {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) accuse(state, i);
      });
    }
    return true;
  }
  // play: click either painting
  const L = LAYOUT.left, R = LAYOUT.right;
  let nx = null, ny = null;
  if (x >= L.x && x <= L.x + L.w && y >= L.y && y <= L.y + L.h) {
    nx = (x - L.x) / L.w; ny = (y - L.y) / L.h;
  } else if (x >= R.x && x <= R.x + R.w && y >= R.y && y <= R.y + R.h) {
    const p = twinInverse(R, state.angle, x, y);
    nx = p.x; ny = p.y;
  }
  if (nx == null) return false;
  const lieId = lieAt(state, nx, ny);
  if (lieId >= 0) findLie(state, lieId);
  else {
    state.strikes += 1; state.combo = 1;
    state.score = Math.max(0, state.score - 25);
    state.message = 'No lie there — combo broken.';
  }
  return true;
}

// Screenshot staging: one consistent campaign timeline.
// cover = painting 35 (Harbour III), 9/12 found, twin at 135°
// map   = 34/36 closed, 444/468 ringed, harbour + vault still open
// late  = painting 36 (Vault III), 11/12 found, twin upside down 180°
// accuse= guilty named, campaign closed 36/36, 468/468
export function stageShot(state, shot) {
  if (shot === 'map') { state.mode = 'map'; return state; }
  if (shot === 'cover') {
    startScene(state, 34);
    for (let i = 0; i < 9; i++) findLie(state, i);
    state.score = 2840; state.combo = 4;
    return state;
  }
  if (shot === 'late') {
    startScene(state, 35);
    for (let i = 0; i < 11; i++) findLie(state, i);
    state.score = 3960; state.combo = 4;
    return state;
  }
  if (shot === 'accuse') {
    startScene(state, 35);
    for (let i = 0; i < 12; i++) findLie(state, i);
    state.guilty = SCENES[35].forger;
    state.mode = 'accuse';
    accuse(state, state.guilty);
    state.score = 4460;
    return state;
  }
  return state;
}

export function autotest() {
  const results = [];
  const check = (name, ok) => results.push({ name, ok: !!ok });
  check('36 paintings', TOTAL_PAINTINGS === 36 && SCENES.length === 36);
  check('468 lies total', TOTAL_LIES === 468);
  check('18 paintings x12 + 18 x14', SCENES.filter(s => s.lies === 12).length === 18
    && SCENES.filter(s => s.lies === 14).length === 18);
  check('first 34 paintings hold 444 lies', SCENES.slice(0, 34).reduce((a, s) => a + s.lies, 0) === 444);
  check('paintings 35+36 hold 12 each', SCENES[34].lies === 12 && SCENES[35].lies === 12);
  let unique = true, counts = true, propsOk = true;
  for (const scene of SCENES) {
    const p = buildPainting(scene, 7);
    if (p.lies.length !== scene.lies) counts = false;
    if (new Set(p.lies.map(l => l.name)).size !== p.lies.length) unique = false;
    if (new Set(p.lies.map(l => l.propId)).size !== p.lies.length) propsOk = false;
    if (p.props.length !== 16) propsOk = false;
  }
  check('every painting builds its lie count', counts);
  check('lie names unique within every painting', unique);
  check('one lie per prop, 16 props per painting', propsOk);
  // determinism
  const a = JSON.stringify(buildPainting(SCENES[34], 7).lies.map(l => l.name));
  const b = JSON.stringify(buildPainting(SCENES[34], 7).lies.map(l => l.name));
  check('deterministic generation', a === b);
  // rotation: 9 finds = 135, vault 15 start + 11 finds = 180
  const s1 = stageShot(newState(7), 'cover');
  check('cover staging 9/12 at 135°', s1.found.size === 9 && s1.angle === 135);
  const s2 = stageShot(newState(7), 'late');
  check('late staging 11/12 at 180°', s2.found.size === 11 && s2.angle === 180);
  const s3 = stageShot(newState(7), 'map');
  check('map staging 34/36 closed 444/468', s3.closedCount === 34 && s3.ringedCount === 444);
  // accuse logic
  const s4 = newState(7); s4.guilty = 2;
  check('accuse wrong forger fails', accuse(s4, 0) === false);
  const s5 = newState(7); s5.guilty = 2;
  check('accuse right forger pays +500', accuse(s5, 2) === true && s5.score === 500);
  check('four forgers with distinct inks', FORGERS.length === 4
    && new Set(FORGERS.map(f => f.ink)).size === 4);
  // click transform roundtrip at 135°
  const s6 = stageShot(newState(7), 'cover');
  const p0 = liePoint(s6.painting, s6.painting.lies[10]);
  check('unfound lie is clickable in local coords', lieAt(s6, p0.x, p0.y) === 10);
  // findLie turns exactly 15 and refuses duplicates
  const s7 = startScene(newState(7), 0);
  const before = s7.angle;
  check('find turns twin +15° once', findLie(s7, 0) && s7.angle === before + 15 && !findLie(s7, 0));
  return results;
}

export function boot(canvas, statusEl) {
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed') || 7);
  const state = newState(seed);
  const shot = params.get('shot');
  if (shot) stageShot(state, shot);
  else startScene(state, 34);
  const render = () => {
    draw(ctx, state);
    if (statusEl) {
      statusEl.textContent = state.mode === 'play'
        ? `Painting ${state.sceneIndex + 1} of ${TOTAL_PAINTINGS}: ${state.found.size} of ${state.painting.scene.lies} lies found, twin turned ${state.angle} degrees.`
        : state.mode === 'map' ? 'Gallery wall. Choose a painting.'
        : 'Accuse the forger.';
    }
  };
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * 1280 / rect.width;
    const y = (e.clientY - rect.top) * 720 / rect.height;
    handleClick(state, x, y);
    render();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') state.mode = 'map';
    if (e.key === 'h' || e.key === 'H') handleClick(state, 900, 610);
    render();
  });
  if (params.get('autotest')) {
    const results = autotest();
    const passed = results.filter(r => r.ok).length;
    document.title = `AUTOTEST ${passed}/${results.length}`;
    if (statusEl) statusEl.textContent = results.map(r => `${r.ok ? 'PASS' : 'FAIL'} ${r.name}`).join('\n');
    window.__autotest = results;
  }
  render();
  return state;
}
