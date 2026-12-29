'use strict';
// The main menu: moving shots of the town behind it, and the settings, credits, help and exit screens. Loaded just before game.js.

// ---------- the shots behind the menu. The town, people, traffic and carnival are the real game, not a film ----------
const SHOTS = [ // from, to (x y z), looking from and to, hour, wet road, height of view in degrees
  { n: 'High Street', s: 'Late afternoon', a: [-36, 8.4, 26], b: [-24, 6, 23.2], la: [20, 5.4, 4], lb: [24, 5, 0], tod: 17.1, wet: 0, f: 46, at: [0, 12] },
  { n: 'Wem from the air', s: 'Early mist', a: [44, 50, -150], b: [2, 42, -146], la: [-24, 6, 10], lb: [-26, 6, 14], tod: 7.35, wet: 0, f: 40, at: [-10, 0] },
  { n: 'High Street', s: 'After the rain', a: [7, 2.5, 12.2], b: [-3, 3.1, 14.6], la: [-60, 5.5, 28], lb: [-66, 6, 29], tod: 19.25, wet: .9, f: 48, tx: .42, at: [-20, 20] },
  { n: 'St Peter and St Paul', s: 'Afternoon', a: [-48, 33, 122], b: [-62, 26, 112], la: [-92, 11, 52], lb: [-94, 11, 56], tod: 16.4, wet: 0, f: 42, at: [-90, 60] },
  { n: 'Wem Carnival', s: 'On the recreation ground', a: [364, 17, -174], b: [346, 11, -178], la: [318, 9, -232], lb: [312, 8, -234], tod: 18.75, wet: .2, f: 46, at: [322, -205] },
  { n: 'Town Hall', s: 'Late afternoon', a: [16, 2.2, 6.2], b: [10, 2.8, 9], la: [-60, 7.5, 26], lb: [-62, 7, 26], tod: 17, wet: 0, f: 48, tx: .3, at: [0, 12] }];
const cine = { i: 0, t: 0, len: 17, dip: .9 }, cineA = new T.Vector3(), cineB = new T.Vector3();
let menuRest = false, scr = null, scrBack = null, played = false, asked = null, listen = null;
function stepTitle(dt) {
  const hold = scr === 'set' || calm; if (!hold || cine.t < cine.dip) cine.t += dt; // the view stays put while you change settings, so you can compare
  if (!hold && cine.t > cine.len) { cine.t = 0; cine.i = (cine.i + 1) % SHOTS.length; shotName(); }
  $('cine').style.opacity = !hold && cine.t > cine.len - cine.dip ? 1 : 0;
  const s = SHOTS[cine.i], u = calm ? .5 : cine.t / cine.len, k = u * u * (3 - 2 * u) * .5 + u * .5, W = innerWidth, H = innerHeight, tall = W < H * .85; P.x = s.at[0]; P.z = s.at[1]; rain = 0; uni.uWet.value = s.wet;
  cam.fov = s.f + (tall ? 14 : 0); cam.aspect = W / H; cam.position.copy(cineA.set(...s.a).lerp(cineB.set(...s.b), k)); cam.lookAt(cineA.set(...s.la).lerp(cineB.set(...s.lb), k)); cam.setViewOffset(W, H, tall ? -W * (s.tx || 0) : -W * .1, tall ? H * .13 : 0, W, H); yaw = cam.rotation.y + Math.PI;
  light(s.tod, P.x, P.z); stepPeople(dt); stepTraffic(dt); stepTrain(dt); stepFair(dt); if (tick < 3) stepSheep(dt); hero.mesh.visible = false; if (rainL) { rainL.visible = false; if (rainL.dup) rainL.dup.visible = false; } if (dogM?.G) dogM.G.visible = false; if (safeM) safeM.visible = false;
}
function shotName() { const s = SHOTS[cine.i]; $('shot').innerHTML = '<b></b><span></span>'; $('shot').children[0].textContent = s.n; $('shot').children[1].textContent = s.s; }

// ---------- sound level, and the small taps the menus make ----------
function loud() { const v = !save.snd || state === 'pause' || menuRest ? 0 : OPT.vol / 100 * (state === 'title' ? .6 : 1); if (master && v !== loud.now) { loud.now = v; master.gain.setTargetAtTime(v, ac.currentTime, .12); } }
function tick1(f = 620, v = .05) { if (!ac || !save.snd) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * OPT.vol / 50, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .09); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .1); }

// ---------- moving between screens ----------
function cut(f) { // a short dip to black around anything that changes the whole picture
  const v = $('veil'); if (calm) return f(); if (cut.on) return; cut.on = true; v.style.pointerEvents = 'auto'; v.style.opacity = 1; setTimeout(() => { try { f(); } finally { setTimeout(() => { v.style.opacity = 0; v.style.pointerEvents = ''; cut.on = false; }, 90); } }, 260);
}
function black(f) { const v = $('veil'); if (calm) return f(); v.style.transition = 'none'; v.style.opacity = 1; f(); setTimeout(() => { v.style.transition = ''; v.style.opacity = 0; }, 120); }
const under = () => $(state === 'pause' ? 'pause' : 'title');
function openScr(id) { const was = document.activeElement; if (scr && id !== 'ask') closeScr(); if (!scr) scrBack = was; else if (id === 'ask') asked = { from: scr, was }; scr = id; under().inert = true; if (asked) $(asked.from).inert = true; $(id).hidden = false; $(id).querySelector('[data-first],button')?.focus({ preventScroll: true }); document.body.classList.add('scr-on'); }
function closeScr() {
  listen = null; if (!scr) return; $(scr).hidden = true; if (scr === 'ask' && asked) { scr = asked.from; $(scr).inert = false; asked.was?.focus?.({ preventScroll: true }); asked = null; return; } if (scr === 'bye') { menuRest = false; ac?.resume(); }
  scr = null; document.body.classList.remove('scr-on'); under().inert = false; scrBack?.focus?.({ preventScroll: true }); scrBack = null;
}
function ask(title, text, yes, f, no = 'Cancel') { $('aHead').textContent = title; $('aText').textContent = text; $('aYes').textContent = yes; $('aNo').textContent = no; $('aYes').onclick = () => { closeScr(); f(); }; openScr('ask'); }
function menuNote(t) { const e = $('mNote'); e.textContent = t; e.classList.add('on'); clearTimeout(menuNote.t); menuNote.t = setTimeout(() => e.classList.remove('on'), 4200); }
function backToTitle(id, note) { for (const i of HUDBITS) $(i).classList.add('off'); cam.clearViewOffset(); menuNow(); $('title').hidden = false; $(id)?.focus({ preventScroll: true }); if (note) menuNote(note); }

// ---------- loading ----------
const STAGES = [.04, .12, .45, .52, .72, .8];
function loading(t, n) { $('lText').textContent = t; $('lBar').style.transform = `scaleX(${n ? STAGES[n - 1] || 1 : 0})`; if (!n) $('title').classList.add('sorry'); }
function menuReady() { menuWire(); $('lBar').style.transform = 'scaleX(1)'; hud(); menuNow(); shotName(); $('title').classList.add('ready'); setTimeout(() => { $('load').hidden = true; if (state === 'title' && !scr && (document.activeElement === document.body || !document.activeElement)) $('mNav').querySelector('button:not([hidden])').focus({ preventScroll: true }); }, calm ? 0 : 500); }
function menuNow() { // which buttons to show, and where you left off
  const on = !!save.pos; $('mCont').hidden = !on; $('mNew').classList.toggle('prime', !on); if (!on) return; const n = nearRoad(save.pos[0], save.pos[1], 60, r => r.name)?.r.name || 'Wem', h = save.tod || 0;
  $('mWho').textContent = `${heroName()}, ${n}, ${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h % 1 * 6) * 10).padStart(2, '0')}, ${gbp(save.cash + save.bank)}`;
}

// ---------- starting, and coming back ----------
const HUDBITS = ['stats', 'place', 'open', 'job', 'prompt', 'speed', 'heat', 'touch', 'speech'];
function startGame() {
  const old = !!save.pos, again = played; played = true; $('mNote').classList.remove('on'); audio(); cam.clearViewOffset(); cam.fov = 62; $('title').hidden = true; $('cine').style.opacity = 0; for (const i of HUDBITS) $(i).classList.remove('off'); for (const i of ['stats', 'place', 'open']) $(i).hidden = false; if (TOUCH) { $('touch').hidden = false; document.body.classList.add('touching'); }
  state = 'play'; tod = save.tod; rain = rainTo = uni.uWet.value = 0; weatherT = weatherMode === 'changeable' ? 90 : 0; streetName = ''; P.vx = P.vz = P.vy = P.y = 0; P.sit = P.vault = null; [P.x, P.z] = save.pos ? freeSpot(...save.pos) : freeSpot(0, 12); const s = nearRoad(P.x, P.z, 40, r => r.c < 4); if (s) { P.h = yaw = Math.atan2(s.s.bx - s.s.ax, s.s.bz - s.s.az); }
  setHouse(); startPet(); if (save.vehNew && save.veh) { const c = cars[0]; putAway(); const q = vehSpot(save.veh.t); if (q) { [c.x, c.z, c.h] = q; setVeh(save.veh.t, save.veh.c); } } delete save.vehNew;
  pitch = .16; time = 2.5; camD = 2; gfx(); hud(); hudJob(); canvas.focus(); keep(); toast(old ? 'Welcome back' : 'High Street, Wem', old ? '' : TOUCH ? 'Left thumb to move, right thumb to look. Tap Vehicle to pick something to ride. Tap the small map for the big one.' : 'W A S D to walk, mouse to look. Press V to pick something to ride, M for the map.', 7); return again;
}
function newGame() { // you, your settings and a vehicle picked on this menu carry over. Everything else starts again
  const go = () => cut(() => openLook('Start playing', () => { const v = save.vehNew ? save.veh : null; save = { ...FRESH(), snd: save.snd, help: save.help, look: save.look, veh: v, vehNew: v ? 1 : undefined }; tod = 10; if (!v) putAway(); way = path = null; if (marker) marker.visible = false; Object.assign(SAFE, { x: 0, z: 12 }); store(); black(startGame); }));
  if (save.pos) ask('Start a new game?', `This replaces ${heroName()}'s game: money, home, pet, prizes and everything found so far. Your settings stay as they are.`, 'Start again', go, 'Keep my game'); else go();
}
function toTitle() { // from the pause page
  cut(() => { goOut(true); if (P.car) leave(); if (job) { job = null; path = null; } P.sit = P.vault = null; keep(); $('pause').hidden = true; speech = null; $('speech').hidden = true; $('toast').style.opacity = 0; toastT = 0; letGo(); if (locked()) { wasLocked = false; document.exitPointerLock(); } for (const i of HUDBITS) $(i).classList.add('off'); state = 'title'; cine.t = 0; time = 1; gfx(); shotName(); backToTitle('mCont', 'Your game is saved.'); });
}
function leaveGame() { // a page may only close itself if a program opened it, so this saves, stops everything and says so if it cannot
  if (save.pos) store(); saveOpt(); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => 0); openScr('bye'); menuRest = true; loud(); setTimeout(() => ac?.suspend(), 400); setTimeout(() => window.close(), 500);
}

// ---------- settings ----------
const applyGfx = tex => { DETR = viewD().det; const n = SHADOW[OPT.sh]; if (sun.shadow.mapSize.x !== n) { sun.shadow.mapSize.set(n, n); sun.shadow.map?.dispose(); sun.shadow.map = null; } renderer.shadowMap.needsUpdate = true; gfx(); if (tex) loadSurfaces(true).then(() => { shown = 0; }); };
function setGfx(k, v) {
  const tex = OPT.tex; if (k === 'pre') Object.assign(OPT, PRESETS[v], { pre: v }); else { OPT[k] = v; OPT.pre = Object.keys(PRESETS).find(p => Object.entries(PRESETS[p]).every(([a, b]) => OPT[a] === b)) || 'custom'; }
  saveOpt(); applyGfx(tex !== OPT.tex);
}
const FULL = document.fullscreenEnabled || document.webkitFullscreenEnabled, isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const goFull = () => { const d = document, e = d.documentElement; try { const p = isFull() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (e.requestFullscreen || e.webkitRequestFullscreen).call(e); p?.catch?.(() => 0); } catch (x) { /* not allowed here */ } };
const pick4 = ['Low', 'Medium', 'High', 'Ultra'];
const SETTABS = [
  ['Graphics', () => [
    { n: 'Quality', s: () => OPT.pre === 'custom' ? 'Your own mix' : { low: 'Fastest. No shadows, grass or glow', medium: 'A good balance for phones and laptops', high: 'Sharper surfaces and shadows', ultra: 'For powerful computers. May run slowly' }[OPT.pre], seg: ['low', 'medium', 'high', 'ultra'].map((v, i) => [v, pick4[i]]), get: () => OPT.pre, set: v => setGfx('pre', v), all: 1 },
    { n: 'Resolution', s: 'Lower runs faster, higher looks sharper', range: [50, 150, 5], unit: '%', get: () => OPT.res, set: v => setGfx('res', v), late: 1 },
    { n: 'Shadows', seg: [[0, 'Off'], [1, 'Low'], [2, 'Medium'], [3, 'High']], get: () => OPT.sh, set: v => setGfx('sh', v) },
    { n: 'Textures', s: 'Brick, slate, stone and road surfaces. High and Ultra use more memory', seg: pick4.map((n, i) => [i, n]), get: () => OPT.tex, set: v => setGfx('tex', v) },
    { n: 'View distance', s: 'How far away full detail reaches', seg: [[0, 'Near'], [1, 'Medium'], [2, 'Far'], [3, 'Very far']], get: () => OPT.view, set: v => setGfx('view', v) },
    { n: 'Smooth edges', seg: [[0, 'Off'], [1, 'Fast'], [2, 'Best']], get: () => OPT.aa, set: v => setGfx('aa', v) },
    { n: 'Glow and sun rays', sw: 1, get: () => OPT.glow, set: v => setGfx('glow', v) }, { n: 'Grass', sw: 1, get: () => OPT.grass, set: v => setGfx('grass', v) },
    { n: 'Keep it running smoothly', s: 'Eases detail down when the game slows, then back up', sw: 1, get: () => OPT.auto, set: v => { OPT.auto = v; saveOpt(); gfx(); } },
    FULL && { n: 'Full screen', sw: 1, get: isFull, set: goFull }]],
  ['Sound', () => [{ n: 'Sound', sw: 1, get: () => save.snd ? 1 : 0, set: v => { save.snd = !!v; store(); audio(); tick1(); } }, { n: 'Volume', range: [0, 100, 5], unit: '%', get: () => OPT.vol, set: v => { OPT.vol = v; saveOpt(); audio(); tick1(); } }]],
  ['Controls', () => [{ n: 'Mouse speed', s: 'How fast the view turns with the mouse', range: [25, 250, 5], unit: '%', get: () => OPT.ms, set: v => { OPT.ms = v; saveOpt(); } }, { n: 'Camera speed', s: 'When you look around by touch or by dragging', range: [25, 250, 5], unit: '%', get: () => OPT.cs, set: v => { OPT.cs = v; saveOpt(); } }, { n: 'Flip up and down', sw: 1, get: () => OPT.inv, set: v => { OPT.inv = v; saveOpt(); } }, { head: 'Keys', s: 'Choose one, then press the key you want. Arrow keys always move you, and Esc always pauses.' }, ...BINDS.map(([k, n]) => ({ n, key: k })), { n: 'Put the keys back', act: 'Reset keys', f: () => { OPT.keys = {}; saveOpt(); keysNow(); drawSet(); } }]],
  ['Game', () => [{ n: 'Assisted driving', s: 'Keeps you in lane and slows you for bends', sw: 1, get: () => helping() ? 1 : 0, set: v => { save.help = !!v; store(); } }, { n: 'Weather', seg: [['changeable', 'Changeable'], ['dry', 'Dry'], ['raining', 'Raining']], get: () => weatherMode, set: v => { weatherMode = v; weatherT = 0; } }, { n: 'Reset every setting', s: 'Your saved game is not touched', act: 'Reset settings', f: () => ask('Reset every setting?', 'Graphics, sound, controls and keys go back to how they started. Your saved game is not touched.', 'Reset', () => { const t = OPT.tex; Object.assign(OPT, OPTFRESH({})); OPT.keys = {}; delete save.help; save.snd = true; weatherMode = 'changeable'; weatherT = 0; store(); saveOpt(); applyGfx(t !== OPT.tex); keysNow(); drawSet(); }) }]]];
let setTab = 0;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
function openSet(i = setTab) { setTab = i; $('sNote').textContent = ''; drawSet(); openScr('set'); }
function drawSet() {
  const T1 = $('sTabs'), B = $('sBody'); listen = null; T1.innerHTML = B.innerHTML = ''; SETTABS.forEach(([n], i) => { const b = el('button', '', n); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === setTab); if (i === setTab) b.dataset.first = ''; b.onclick = () => { setTab = i; tick1(520); $('sNote').textContent = ''; drawSet(); T1.children[i].focus({ preventScroll: true }); }; T1.append(b); });
  const rows = []; for (const o of SETTABS[setTab][1]()) { if (!o) continue; if (o.head) { const h = el('div', 'shead'); h.append(el('h3', '', o.head), el('p', '', o.s)); B.append(h); continue; }
    const r = el('div', 'srow'), l = el('div', 'slab'), sub = el('small'), say = () => { const t = typeof o.s === 'function' ? o.s() : o.s; sub.textContent = t || ''; sub.hidden = !t; }; l.append(el('b', '', o.n), sub); r.append(l); say(); let now = () => 0;
    if (o.seg) { const g = el('div', 'seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', o.n); for (const [v, n] of o.seg) { const b = el('button', '', n); b.onclick = () => { o.set(v); tick1(); for (const q of o.all ? rows : [now]) q(); if (!o.all) rows[0](); }; g.append(b); } now = () => { const v = o.get(); o.seg.forEach(([w], i) => g.children[i].setAttribute('aria-pressed', v === w)); say(); }; r.append(g); }
    else if (o.range) { const g = el('div', 'rng'), i = el('input'), v = el('output'); i.type = 'range'; [i.min, i.max, i.step] = o.range; i.setAttribute('aria-label', o.n); const show = () => { v.textContent = i.value + o.unit; i.style.setProperty('--f', (i.value - i.min) / (i.max - i.min) * 100 + '%'); }; i.oninput = () => { show(); if (o.late) { clearTimeout(i.w); i.w = setTimeout(i.onchange, 220); } else o.set(+i.value); }; i.onchange = () => { clearTimeout(i.w); if (o.get() !== +i.value) { o.set(+i.value); rows[0](); } }; now = () => { i.value = o.get(); show(); }; g.append(i, v); r.append(g); }
    else if (o.sw) { const b = el('button', 'sw1'); b.setAttribute('role', 'switch'); b.setAttribute('aria-label', o.n); b.append(el('i')); b.onclick = () => { o.set(o.get() ? 0 : 1); tick1(); now(); if (o.get !== isFull) rows[0](); }; now = () => { b.setAttribute('aria-checked', !!o.get()); }; if (o.get === isFull) drawSet.full = now; r.append(b); }
    else if (o.key) { const b = el('button', 'kbtn'); r.classList.add('skey'); b.setAttribute('aria-label', `${o.n}: ${keyName(o.key)}. Change`); b.textContent = keyName(o.key); b.onclick = () => { if (listen) listen.b.textContent = keyName(listen.k); listen = { k: o.key, b, n: o.n }; b.textContent = 'Press a key'; b.classList.add('on'); }; r.append(b); }
    else if (o.act) { const b = el('button', 'plain', o.act); b.onclick = o.f; r.append(b); }
    now(); rows.push(now); B.append(r); }
  B.scrollTop = 0;
}
for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { if (scr === 'set') drawSet.full?.(); });
function keysNow() { for (const e of document.querySelectorAll('kbd[data-k]')) e.textContent = e.dataset.k === 'move' ? moveKeys() : keyName(e.dataset.k); const p = $('prompt'); p._t = null; }

// ---------- keyboard in the menus. This runs before the game's own keys, so nothing leaks through to the game ----------
addEventListener('keydown', e => {
  if (!scr && state !== 'title') return; if (e.ctrlKey || e.metaKey) return; const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (listen) { stop(); if (e.repeat) return; const { k, b } = listen; if (e.code === 'Escape') { listen = null; b.textContent = keyName(k); b.classList.remove('on'); return; } if (!canBind(e.code)) { b.textContent = 'Not that one'; return; } const other = bindKey(k, e.code); keysNow(); const y = $('sBody').scrollTop, i = [...$('sBody').querySelectorAll('.kbtn')].indexOf(b); drawSet(); $('sBody').scrollTop = y; $('sBody').querySelectorAll('.kbtn')[i].focus({ preventScroll: true }); tick1(760); $('sNote').textContent = other ? `${other[1]} is now ${keyName(other[0])}.` : ''; return; }
  if (e.code === 'Escape') { if (scr) { stop(); closeScr(); tick1(420); } return; }
  const a = document.activeElement, range = a?.type === 'range';
  if (/^Arrow(Up|Down)$/.test(e.code) && !range) { stop(); const box = scr ? $(scr) : $('mNav'), l = [...box.querySelectorAll('button,input,a[href]')].filter(x => x.offsetParent), i = l.indexOf(a), n = l[(i + (e.code === 'ArrowDown' ? 1 : -1) + l.length) % l.length] || l[0]; n?.focus(); return; }
  if (/^Arrow(Left|Right)$/.test(e.code) && a?.parentElement?.matches('.seg,#sTabs')) { stop(); (e.code === 'ArrowRight' ? a.nextElementSibling : a.previousElementSibling)?.focus(); return; }
  if (e.code !== 'F8') e.stopImmediatePropagation();
}, true);

// ---------- a closer look on the character, pet and vehicle screens: wheel, pinch, drag up and down, or the buttons ----------
function closer(id, get, lo, hi) {
  const L = $(id), pts = new Map(); let gap = 0; const zoom = k => { const o = get(); if (!o) return; o.z = clamp((o.z || 1) * k, lo, hi); pan(0); }, pan = d => { const o = get(); if (!o) return; const m = clamp((1 - (o.z || 1)) * .85, 0, .5); o.py = clamp((o.py || 0) + d, -m, m); };
  L.addEventListener('wheel', e => { if (e.target !== L) return; e.preventDefault(); zoom(Math.exp(clamp(e.deltaY, -120, 120) * .0016)); }, { passive: false });
  L.addEventListener('pointerdown', e => { if (e.target === L) { pts.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; } });
  L.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (pts.size === 2) { const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(gap / Math.max(20, g)); gap = g; } else pan(dy / innerHeight * (get()?.z || 1) * 1.3); });
  for (const t of ['pointerup', 'pointercancel']) L.addEventListener(t, e => { pts.delete(e.pointerId); gap = 0; });
  const bar = el('div', 'zoom'); for (const [n, x, f] of [['Turn left', '↺', () => { get().spin = -3.2; }], ['Zoom out', '−', () => zoom(1.25)], ['Zoom in', '+', () => zoom(.8)], ['Turn right', '↻', () => { get().spin = 3.2; }]]) { const b = el('button', '', x); b.type = 'button'; b.setAttribute('aria-label', n); b.title = n; b.onclick = f; bar.append(b); } L.append(bar);
}

// ---------- phones: the page itself must never zoom, because the game blocks the pinch that would undo it ----------
for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => { if (!e.target.closest?.('input')) e.preventDefault(); }, { passive: false }); // two quick taps on a button are just two taps
function unzoom() { // if a phone zooms it anyway, put it back once the fingers are off
  if ((window.visualViewport?.scale || 1) < 1.02) return false; const v = document.querySelector('meta[name=viewport]'), c = v.content; v.content = c.replace('initial-scale=1,', 'initial-scale=1.0001,'); setTimeout(() => { v.content = c; scrollTo(0, 0); }, 60); return true;
}
if (matchMedia('(pointer:coarse)').matches) { addEventListener('touchend', e => { if (!e.touches.length) setTimeout(unzoom, 120); }, { passive: true }); addEventListener('pageshow', () => setTimeout(unzoom, 300)); }

// ---------- wiring ----------
function menuWire() {
  closer('look', () => lk, .3, 1.25); closer('petPick', () => vehUI || petUI, .4, 1.5);
  const on = (id, f) => { $(id).onclick = () => { if (cut.on) return; audio(); tick1(); f(); }; }, info = (h, id) => { $('iHead').textContent = h; for (const c of $('iBody').children) c.hidden = c.id !== id; openScr('info'); $('iBody').scrollTop = 0; };
  on('mCont', () => cut(startGame)); on('mNew', newGame); on('mLook', () => cut(() => openLook('Save', () => { menuNow(); menuNote('Your character is saved.'); }))); on('mVeh', () => cut(openVeh)); on('mSet', () => openSet()); on('mHelp', () => info('How to play', 'help')); on('mCred', () => info('Credits', 'credit')); on('mExit', leaveGame);
  on('bSet', () => openSet()); on('bHow', () => info('How to play', 'help')); on('bMain', toTitle); on('oCred', () => info('Credits', 'credit'));
  for (const b of document.querySelectorAll('.shut')) b.onclick = () => { tick1(420); closeScr(); };
  for (const b of $('mNav').querySelectorAll('button')) b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !scr && state === 'title') b.focus({ preventScroll: true }); });
  for (const id of ['set', 'info', 'ask']) $(id).addEventListener('pointerdown', e => { if (e.target === $(id)) closeScr(); }); keysNow();
}
