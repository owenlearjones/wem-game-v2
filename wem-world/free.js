// Free play: no story and no missions. The chip shop on the corner, talking to people, hunger and food, and dropping things off.
// Loaded before build.js. The chip shop's look is from photographs; nobody in the game is a real person.
const CHIPPY = { x: .068, z: 27.783, dx: -.97377, dz: .22752 }; // the corner shop on the High Street opposite the town hall, and the direction of the road beside it
let talkQ = null, crashT = -9, eatT = 0, trayM = null, foodWarn = 0, cops = [];
const busy = () => !!job, HERO = 0, YOU = 'Danny';

// ---------- the chip shop: added to the town before it is built ----------
function chipShop() { // the corner of a building that is already there
  const n = [-CHIPPY.dz, CHIPPY.dx], e = [-n[1], n[0]], at = (u, v) => [CHIPPY.x + e[0] * u + n[0] * v, CHIPPY.z + e[1] * u + n[1] * v];
  CHIPPY.n = n; CHIPPY.e = e; CHIPPY.at = at; W.p.push(["Jay's Fish & Chips", CHIPPY.x + n[0] * 3, CHIPPY.z + n[1] * 3, 347, '347.1']); W.p.push(['Shropshire Truck & Trailer Parts', 980, 184, 482]);
}
function chipBenches() { for (const u of [1.85]) { const [x, z] = CHIPPY.at(u, 4.62); benches.push({ x, z, a: Math.atan2(CHIPPY.n[0], CHIPPY.n[1]) }); addSeg(solidG, [x - CHIPPY.e[0] * .7, z - CHIPPY.e[1] * .7], [x + CHIPPY.e[0] * .7, z + CHIPPY.e[1] * .7], { h: .8, t: 'w', w: .1 }); } }
function buildFree() {
  const neon = new T.Mesh(merge([[box(5.5, .07, .07), '#ff5c9e', [0, 3.2, 0]], [box(5.5, .05, .05), '#4fd6ff', [0, 3.33, 0]]]), new T.MeshBasicMaterial({ vertexColors: true })); const f = CHIPPY.at(0, 4.12); neon.position.set(f[0], 0, f[1]); neon.rotation.y = Math.atan2(CHIPPY.n[0], CHIPPY.n[1]); scene.add(neon); CHIPPY.neon = neon;
  const ab = new T.Mesh(merge([[box(.62, .95, .04), '#20242a', [0, .5, .12], [-.22, 0, 0]], [box(.62, .95, .04), '#20242a', [0, .5, -.12], [.22, 0, 0]], [box(.44, .12, .02), '#ffd23f', [0, .74, .1], [-.22, 0, 0]], [box(.4, .05, .02), '#ffffff', [0, .56, .14], [-.22, 0, 0]], [box(.4, .05, .02), '#ffffff', [0, .44, .165], [-.22, 0, 0]]]), stdMat('refl=.05;')); const q = CHIPPY.at(-2.75, 4.95); ab.position.set(q[0], 0, q[1]); ab.rotation.y = neon.rotation.y; ab.castShadow = true; scene.add(ab);
  trayM = new T.Mesh(merge([[box(.24, .05, .16), '#f3efe4', [0, 0, 0]], ...Array.from({ length: 13 }, (_, i) => [box(.018, .018, .1), i % 3 ? '#f2c14e' : '#e0a030', [-.09 + (i * .37 % 1) * .18, .04 + (i % 3) * .013, -.04 + (i * .61 % 1) * .08], [0, i * 1.3, 0]]), [box(.15, .035, .06), '#c98a34', [.01, .085, -.01], [0, .3, 0]]]), stdMat('refl=.05;')); trayM.visible = false; trayM.castShadow = true; scene.add(trayM);
  CHIPPY.spot = CHIPPY.at(0, 5.1); CHIPPY.road = CHIPPY.at(0, 9.5); cops = cars.filter(c => c.type === POLICE); for (const c of cops) { c.cop = true; c.col = '#f3f5f7'; c.rgb = null; }
}
function dress(i, o) { for (const k in o) { const c = col(o[k]), M = PT[k], a = M.base || M.instanceColor.array; for (let j = 0; j < NPART[k]; j++) a.set([c.r, c.g, c.b], (i * NPART[k] + j) * 3); } }

// ---------- conversations ----------
let relock = false;
function talk(lines, done, choices) { if (P.car) P.car.v = P.car.lv = 0; talkQ = { lines, i: 0, done, choices }; letGo(); relock = locked(); state = 'talk'; $('toast').style.opacity = 0; if (locked()) { wasLocked = false; document.exitPointerLock(); } if (engG) engG.gain.setTargetAtTime(0, ac.currentTime, .05); $('talk').hidden = false; $('prompt').hidden = true; $('prompt')._t = ''; showLine(); }
function showLine() {
  const q = talkQ, l = q.lines[q.i], last = q.i === q.lines.length - 1; $('tWho').textContent = named(l[0]); $('tWho').hidden = !l[0]; $('tSay').textContent = named(l[1]); const b = $('tBtn'); b.innerHTML = ''; const add = (t, f, sub) => { const e = document.createElement('button'); e.textContent = t; if (sub) { const s = document.createElement('small'); s.textContent = sub; e.append(s); } e.onclick = f; b.append(e); };
  if (last && q.choices) q.choices.forEach(c => add(c.t, () => endTalk(c.f), c.s)); else add('Next', nextLine); b.children[0].focus({ preventScroll: true }); if (l[0]) tone(l[0] === 'Nan' ? 260 : l[0] === YOU ? 170 : 130 + l[0].length * 9, .09, .05, 'triangle');
}
function nextLine() { const q = talkQ; if (!q) return; if (q.i < q.lines.length - 1) { q.i++; showLine(); } else if (!q.choices) endTalk(q.done); }
function endTalk(f) { talkQ = null; $('talk').hidden = true; state = 'play'; for (const k in hit) delete hit[k]; canvas.focus({ preventScroll: true }); const r = relock; if (f) f(); if (r && state === 'play') { try { const p = canvas.requestPointerLock?.(); p?.catch?.(() => 0); } catch (e) { /* a click brings it back */ } } }
addEventListener('keydown', e => { if (state !== 'talk' || !talkQ) return; e.stopImmediatePropagation(); if (e.repeat) return; const q = talkQ, last = q.i === q.lines.length - 1; if (last && q.choices) { const n = +e.key; if (n >= 1 && n <= q.choices.length) { e.preventDefault(); endTalk(q.choices[n - 1].f); } } else if (e.code === 'KeyE') { e.preventDefault(); nextLine(); } });

// ---------- places ----------
function kerb(x, z) { const n = nearRoad(x, z, 90, r => r.c < 5); if (!n) { const f = freeSpot(x, z); return { x: f[0], z: f[1], gx: f[0] + 1.2, gz: f[1] }; } const s = n.s, L = hyp(s.bx - s.ax, s.bz - s.az) || 1, px = lerp(s.ax, s.bx, n.t), pz = lerp(s.az, s.bz, n.t), nx = (s.bz - s.az) / L, nz = -(s.bx - s.ax) / L, o = s.hw + 1.1; for (const g of [1, -1]) if (!buildingAt(px + nx * o * g, pz + nz * o * g)) return { x: px, z: pz, gx: px + nx * o * g, gz: pz + nz * o * g }; return { x: px, z: pz, gx: px, gz: pz }; }
const spot = n => { const p = roadSpot(n) || [0, 12]; return kerb(p[0], p[1]); };

// ---------- food and energy ----------
const pickLine = a => a[Math.floor(Math.random() * a.length)];
function stepFree(dt) {
  save.en = Math.max(0, save.en - dt * (P.car ? .06 : hyp(P.vx, P.vz) > 4 ? .3 : .1)); if (save.en < 15 && time > foodWarn) { foodWarn = time + 120; toast('You are getting hungry', "You can't run far on empty. Any cafe, pub or takeaway will sort you out.", 6); } if (tick % 20 === 0) $('sEn').textContent = `Food ${Math.round(save.en)}%`;
  if (eatT > 0) { eatT -= dt; const p = peds[HERO]; trayM.visible = !P.car && camMode !== 2; trayM.position.set(p.x + Math.sin(p.h) * .36, 1.12 + p.y, p.z + Math.cos(p.h) * .36); trayM.rotation.y = p.h; if (Math.random() < dt * 9) puff(trayM.position.x, 1.2, trayM.position.z, { c: [.95, .95, .95], s: .07, gr: .25, l: 1.1, a: .22, sp: .15, vy: .5 }); if (Math.floor(eatT * 1.6) !== Math.floor((eatT + dt) * 1.6)) thud(.06, 2100, .05); } else trayM.visible = false;
}
