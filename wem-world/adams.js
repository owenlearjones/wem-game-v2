// The Thomas Adams School, both sites. Loaded after school.js.
// Lowe Hill (Years 7 to 11): outline from OpenStreetMap, heights and roof shapes from the Environment Agency height survey; the entrance side is matched to photographs on the school's own website.
//   The north, east and courtyard sides could not be seen in any photograph, so their windows are estimated in the same style.
// Noble Street (Adams House and the sixth form): the old grammar school front, its forecourt wall and the music centre are matched to photographs on Geograph and the school's website.
const ADBR = '#b47a62', ADBL = '#2b86c6', ADNV = '#1f4f97', ADW = '#e9e8e2', ADCR = '#d8d5c8', ADDK = '#35373a', ADFELT = '#73767a', ADTAR = '#57585b';
const ADST = '#bfae90', ADOB = '#96503c';
// height of each part's roof at any point: straight runs between the measured levels
const adRun = pts => v => { if (v <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (v <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (v - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };
const ADM = [{ k: 'low', H: 3.45 }, { k: 'hall', ax: 0, p: [[12.3, 7], [18.6, 7.55], [37.3, 5.85]] }, { k: 'low', H: 3.4 }, { k: 'tower', ax: 1, p: [[24.5, 9.3], [29.5, 11.5], [39.8, 9.1]] }, { k: 'tall', ax: 1, p: [[21.2, 9.4], [29.8, 9.4], [34.5, 11], [39.7, 9.6]] },
  { k: 'sport', ax: 0, p: [[12, 7.05], [21, 7.6], [29.9, 6.95]] }, { k: 'shop', ax: 0, p: [[44.4, 3.1], [54.5, 5.5]] }, { k: 'shop', ax: 1, p: [[-3.1, 3.4], [6.3, 7.6], [18.5, 3.6], [21.2, 3.4]] }, { k: 'low', H: 3.45 }, { k: 'tall', H: 8.6 }, { k: 'tall', H: 9.3 }, { k: 'low', H: 3.3 }];
const ADPAVE = [[[-34, 21.2], [-34, 24.6], [-9, 25], [-3, 27], [-1, 31], [-1, 40.5], [5.6, 40.5], [5.4, 21.6], [-1.6, 21.6], [-8, 21.5]]]; // the drive and the apron by the entrance
const ADCOURT = [[-358.5, -287.1], [-343.7, -251.3], [-423.7, -218.9], [-431.5, -256.6]];
const ADFORE = [[-320.5, 34], [-319.3, 32.1], [-316.4, 27.6], [-317.4, 27], [-309.9, 15.2], [-309.3, 15.5], [-306.3, 10.9], [-303.6, 8.4]];

if (MAP2) { ADM.forEach((m, i) => { FACTS[ADAMS + i] = { lv: m.k === 'tall' || m.k === 'tower' ? 3 : 1, flat: 1, st: 0, ch: 0, nosign: 1, wt: 5, H: m.H || Math.min(...m.p.map(q => q[1])) }; }); }
if (MAP2 && !OFF) {
  SITES.push({ x: -372, z: -362, far: 900, make: adamsLoweHill }, { x: -385, z: -253, far: 420, make: adamsCourts }, { x: -311, z: 20, far: 700, make: adamsNoble }, { x: -203, z: -60, far: 420, make: adamsMusic });
  KEEPOUT.push([-309.5, 36, 5], [-303, 35, 5], [-301, 28, 5], [-298, 21, 5], [-295, 16, 5], [-421, -372, 6], [-431, -386, 6], [-436, -381, 5]); 
  const pave = ADPAVE.map(q => q.map(p => ADP(...p))), surf0 = surface; surface = (x, z) => x < -290 && x > -470 && ((z > -400 && z < -350 && pave.some(p => inPoly(p, x, z))) || (z > -290 && z < -215 && inPoly(ADCOURT, x, z)) || (z > 5 && z < 45 && inPoly(adFore(), x, z))) || x > -215 && x < -185 && z > -70 && z < -36 && inPoly(ADYARD, x, z) ? 'hard' : surf0(x, z);
  const land0 = landmarks; landmarks = () => { const e = EDGES[409]; delete EDGES[409]; try { land0(); } finally { if (e) EDGES[409] = e; } }; // the plain stand-in for this front is no longer needed
  const kerb0 = kerbCars; kerbCars = () => { const [x, z] = ADP(1.6, 34.5); return [...kerb0(), { x, z, h: Math.atan2(.0872, -.9962), t: 2, c: '#1f5fae' }]; }; // the school's blue minibus, by the entrance as photographed
}

// a run of classroom windows: coloured panels below, glass above, white frames
function adGlaze(f, u0, u1, o = {}) {
  const { y0 = .1, sill = .95, y1 = 2.72, w = 1.25, tr = 1.95, C = ADBL, fr = ADW } = o, n = Math.max(1, Math.round((u1 - u0) / w)), d = (u1 - u0) / n;
  if (sill > y0) f.box(u0, u1, y0, sill, 0, .05, C, NO); for (let i = 0; i < n; i += 2) { const a = u0 + i * d, b = Math.min(u1, a + 2 * d); f.glass([[a, sill], [b, sill], [b, y1], [a, y1]], .035, 0, Math.abs(Math.sin(a * 12.9 + y0 * 7 + f.l[1])), sill); }
  f.box(u0, u1, sill - .04, sill + .05, 0, .1, fr, NO); f.box(u0, u1, y1 - .04, y1 + .06, 0, .1, fr, NO); if (tr > sill && tr < y1) f.box(u0, u1, tr - .03, tr + .03, .02, .085, fr, NO, RF);
  for (let i = 0; i <= n; i++) f.box(u0 + i * d - .04, u0 + i * d + .04, y0, y1, 0, .095, fr, NO);
}
// the wall of one part: brick to the measured roof line, dressed according to what stands there
function adWall(m, a, b, base, side) {
  const l = ADP(...a), r = ADP(...b), f = new Fac(l, r, m.top(...a), { C: ADBR, s: PB }); FRONTL.pop(); const L = f.L, at = u => [lerp(a[0], b[0], u / L), lerp(a[1], b[1], u / L)], cut = [0, L];
  if (m.p) for (const q of m.p) { const i = m.ax, d = b[i] - a[i]; if (Math.abs(d) > .5) { const u = (q[0] - a[i]) / d * L; if (u > .1 && u < L - .1) cut.push(u); } } cut.sort((p, q) => p - q);
  const top = cut.map(u => [u, m.top(...at(u))]), lo = Math.min(...top.map(p => p[1])), y0 = base > .1 ? base - .1 : -.9; f.y = u => m.top(...at(u)); f.lo = lo; f.a = a; f.b = b;
  f.poly([[0, y0], [L, y0], ...top.slice().reverse()], 0, ADBR, PB, [], RB, 14); const E = m.k === 'low' ? [.36, side === 'W' && a[1] < 21 || side === 'N' ? ADCR : ADDK, .16] : m.k === 'tall' ? [.3, ADW, .12] : [.2, ADDK, .12];
  for (let i = 1; i < top.length; i++) { const [p, q] = [top[i - 1], top[i]]; f.prism([[p[0], p[1] - E[0]], [q[0], q[1] - E[0]], [q[0], q[1] + .06], [p[0], p[1] + .06]], -.12, E[2], E[1], NO); }
  return f;
}
function adDress(m, f, side, base) {
  const L = f.L, [s0, t0] = f.a, W = side === 'W', bays = (w, g, fn) => { const n = Math.max(1, Math.floor((L - .5) / (w + g))), d = L / n; for (let i = 0; i < n; i++) fn(i * d + d / 2, i); };
  if (m.k === 'low') {
    if (base > .1 || L < 2.4) return; if (W && Math.abs(s0 - 5.4) < .3) return adEntrance(f);
    if (W && s0 < 1) { adGlaze(f, .25, L - 1.45, { y1: 2.95 }); return; } // the long blue-panelled classrooms left of the entrance
    if (side === 'N' || m === ADM[8]) return bays(6.6, .7, u => adGlaze(f, u - Math.min(3.3, L / 2 - .3), u + Math.min(3.3, L / 2 - .3), { y1: 2.9 })); return bays(2.6, 2.2, u => adGlaze(f, u - Math.min(1.3, L / 2 - .3), u + Math.min(1.3, L / 2 - .3), { sill: 1, y0: 1, y1: 2.5 }));
  }
  if (m.k === 'tall') { if (L < 2.6) return; for (const y of [.95, 4.15, 7.3]) if (y > base + .3 && y + 1.55 < f.lo - .2) bays(3, .8, u => { const w = Math.min(1.5, L / 2 - .4); adGlaze(f, u - w, u + w, { y0: y - (y < 7 ? .85 : 0), sill: y, y1: y + 1.55, w: 1, tr: y + 1.08 }); }); return; }
  if (m.k === 'hall') { if (W) { f.box(.3, L - .3, 5.35, f.lo - .22, 0, .07, ADBL, NO); adGlaze(f, .3, L - .3, { y0: 4.2, sill: 4.2, y1: 5.35, tr: 0, w: 1.4 }); } else if (side === 'E') adGlaze(f, .8, L - .8, { y0: 4, sill: 4, y1: 5.3, tr: 0, w: 1.4 }); return; }
  if (m.k === 'shop') { if (base < .1 && (side === 'N' || side === 'S')) bays(3, 1.2, u => adGlaze(f, u - 1.4, u + 1.4, { sill: 1.05, y0: 1.05, y1: 2.6 })); return; }
  if (m.k === 'sport') { if (side === 'S') { f.box(L / 2 - 1.1, L / 2 + 1.1, 0, 2.3, 0, .08, ADNV, NO); f.box(L / 2 - .02, L / 2 + .02, .05, 2.25, .08, .1, '#12305f', NO, RF); } if (side === 'E' && base < .1) bays(5, 1.4, u => adGlaze(f, u - 1.9, u + 1.9, { y0: 4.7, sill: 4.7, y1: 5.7, tr: 0 })); return; }
  if (m.k === 'tower' && W) { // over the entrance: a brick pier, a tall strip of blue panels and white windows up to the roof, then plain brick
    const a = 2.1, b = 5.3, y = u => f.y(u) - .22; f.prism([[a, base], [b, base], [b, y(b)], [5, y(5)], [a, y(a)]], 0, .07, ADNV, NO); for (const [v, h] of [[4.15, 1.6], [7.2, 1.5]]) { f.glass([[a + .5, v], [b - .1, v], [b - .1, v + h], [a + .5, v + h]], .09, 0, .5, v); for (const q of [v, v + h]) f.box(a + .45, b - .05, q - .04, q + .05, .07, .15, ADW, NO); for (const q of [a + .5, (a + b) / 2 + .2, b - .1]) f.box(q - .045, q + .045, v, v + h, .07, .15, ADW, NO); } }
}
// the way in, in the corner by the classrooms: a white canopy, blue doors behind it, then a long low brick wall
function adEntrance(f) {
  const L = f.L, D = 1.5, W = 5.2; f.box(-.05, W, 2.72, 3.12, 0, .55, ADW, NO); f.box(-.05, W, 3.12, 3.3, 0, .62, ADDK, NO); f.box(0, .5, 0, 2.72, 0, .5, ADBR, PB); f.box(W - .35, W, 0, 2.72, 0, .5, ADBR, PB);
  f.quad(.5, W - .35, 0, 2.72, .02, '#24282d', NO); f.box(.5, W - .35, 2.12, 2.72, .02, .08, ADNV, NO); f.text('Welcome to', 2.65, 2.57, .13, .09, '#f3f4f2', SANS, 3); f.text('The Thomas Adams School', 2.65, 2.36, .19, .09, '#f3f4f2', SANS, 3.7);
  for (const [a, b, d] of [[.5, 1.45, 0], [1.45, 2.65, 1], [2.65, 3.85, 1], [3.85, W - .35, 0]]) { f.box(a + .03, b - .03, .06, 2.1, .02, .07, d ? '#2a63ae' : ADW, NO, RF); f.glass([[a + .16, d ? .85 : .75], [b - .16, d ? .85 : .75], [b - .16, 1.98], [a + .16, 1.98]], .085, 1.4, .5, 0); if (d) f.box(a < 2 ? b - .13 : a + .09, a < 2 ? b - .09 : a + .13, .9, 1.35, .09, .14, '#c9ccce', NO, RF); }
  f.box(5.75, 6.75, 0, 2.2, 0, .06, ADW, NO); f.glass([[5.9, .3], [6.6, .3], [6.6, 2.05], [5.9, 2.05]], .07, 1.4, .5, 0); f.box(5.86, 6.64, 1.02, 1.1, .07, .1, ADW, NO, RF);
  adGlaze(f, 7.4, 9.1, { y0: 1, sill: 1, y1: 2.3, w: 1.7, tr: 0, fr: '#2a63ae' }); f.box(5.15, 5.5, 1.35, 1.75, 0, .04, '#e7e9ea', NO, RF);
  f.box(17.2, 19.2, 0, 2.2, 0, .05, '#6d4a36', NO); f.box(18.18, 18.22, .05, 2.15, .05, .07, '#3e2a1e', NO, RF);
  for (const [a, b] of [[25.2, 31], [32, 37.8], [38.8, 44.6]]) if (b < L) adGlaze(f, a, b); // the same blue panels further along
  const p = f.pt(5.15, 0, .04); f.pipe(L - .4, 3.1, .1, ADDK);
}
function adRoofs(m, r) {
  if (!m.p) return flatRoof(r.map(p => ADP(...p)), m.H, ADFELT); const i = m.ax, bits = m === ADM[4] ? [[33.8, 53.5, 21.2, 30], [30.5, 66.7, 30, 39.7]] : [[Math.min(...r.map(p => p[0])), Math.max(...r.map(p => p[0])), Math.min(...r.map(p => p[1])), Math.max(...r.map(p => p[1]))]];
  for (const [s0, s1, t0, t1] of bits) { const lo = i ? t0 : s0, hi = i ? t1 : s1, v = [lo, ...m.p.map(q => q[0]).filter(q => q > lo + .1 && q < hi - .1), hi]; for (let k = 1; k < v.length; k++) { const a = v[k - 1], b = v[k], c = i ? [[s0, a], [s1, a], [s1, b], [s0, b]] : [[a, t0], [b, t0], [b, t1], [a, t1]], sl = (m.top(...c[2]) - m.top(...c[0])) / (b - a), n = Math.hypot(1, sl), d = i ? [-.0872, .9962] : [.9962, .0872]; face3(RB, c.map(q => { const g = ADP(...q); return [g[0], m.top(...q), g[1]]; }), [-d[0] * sl / n, 1 / n, -d[1] * sl / n], c, m.k === 'sport' ? '#8b9094' : ADFELT, AS); } }
}
function adamsLoweHill() {
  const lv0 = LV; ADM.forEach(m => { const g = m.p && adRun(m.p); m.top = g ? (s, t) => g(m.ax ? t : s) : () => m.H; }); if (HILLS) LV = levelOf(buildings[ADAMS + 2]);
  const over = (s, t, j) => { for (let i = 0; i < ADR.length; i++) if (i !== j && inPoly(ADR[i], s, t)) return i; return -1; };
  ADR.forEach((r, j) => { const m = ADM[j]; SEC[ADAMS + j] = { F: FACTS[ADAMS + j], mute: 1, C: ADBR, s: PB }; adRoofs(m, r);
    for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], L = hyp(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = [d[1], -d[0]], side = Math.abs(o[0]) > Math.abs(o[1]) ? o[0] > 0 ? 'E' : 'W' : o[1] > 0 ? 'S' : 'N', n = Math.max(1, Math.round(L / .5)), q = u => [a[0] + d[0] * u, a[1] + d[1] * u];
      let from = 0, was = null, low = 99; for (let k = 0; k <= n; k++) { const u = (k + .5) * L / n, p = q(u), x = p[0] + o[0] * .7, y = p[1] + o[1] * .7, w = k < n ? over(x, y, j) : -2; if (was !== null && w !== was) { const z = k * L / n, base = was < 0 ? 0 : low, tall = Math.max(...Array.from({ length: 9 }, (_, i) => m.top(...q(lerp(from, z, i / 8))))); if (tall > base + .15) adDress(m, adWall(m, q(z), q(from), base, side), side, base); from = z; low = 99; } if (w >= 0) low = Math.min(low, ADM[w].top(x, y)); was = w; } } });
  // grey vents and a flue on the flat roofs
  for (const [s, t, h, w] of [[8, 6, 3.45, .5], [8, 14, 3.45, .5], [14, 33, 3.4, .6], [14, 47, 3.4, .6], [40, 26, 9.4, .9], [48, 25, 9.4, .7], [54, 58, 9.3, .9], [85, 12, 3.45, .6], [92, 25, 3.45, .6], [81, 46, 3.45, .6]]) { const p = ADP(s, t); rbox(p[0], p[1], .087, w, w * .7, h, h + .55, '#a9adaf', NO); }
  LV = null; for (const q of ADPAVE) flatRoof(q.map(p => ADP(...p)), .05, ADTAR);
  // the welcome sign beside the path, facing visitors as they walk up
  { const a = ADP(-13, 28.4), b = ADP(-13, 31), f = new Fac(a, b, 3, {}), L = f.L; FRONTL.pop(); for (const u of [.25, L - .25]) f.box(u - .05, u + .05, 0, 2.7, -.05, .05, '#8b9197', NO); f.box(0, L, 1.05, 2.7, .05, .1, '#e8eef3', NO); f.quad(.04, L - .04, 1.09, 1.45, .103, '#a9c8e2', NO, RF); const m = L / 2, N = '#1d2f55';
    f.text('Welcome to', m, 2.52, .14, .11, N, SANS, 2); f.text('The Thomas Adams School', m, 2.32, .19, .11, N, SANS, 2.35); adArms(f, m, 1.98, .15, .105); f.text('↑  Main Entrance and Reception', m, 1.62, .14, .11, N, SANS, 2.35); f.text('Sports Centre Entrance  →', m, 1.28, .14, .11, N, SANS, 2.35); addSeg(solidG, a, b, { h: 2.7, t: 'w', w: .08 }); }
  for (const [s, t] of [[-4, 41.5], [-1, 42.5], [2, 42], [-3.4, 44], [.6, 45], [3.4, 44.6]]) { const p = ADP(s, t); turned(p[0], p[1], [[.62, 0], [.95, .35], [.9, .75], [.55, 1.1], [.05, 1.2]], '#4d6b33', 9, RB); } // clipped shrubs by the wall
  LV = lv0;
}
function adArms(f, u, y, r, o, C = '#1f4f97', G = '#e8c860') { f.prism([[u - r, y + r], [u - r, y - r * .2], [u, y - r * 1.2], [u + r, y - r * .2], [u + r, y + r]], o, o + .02, C, NO, RF); for (const v of [.55, 0]) for (const s of [-.45, .35]) f.box(u + r * s, u + r * (s + .35), y + r * v, y + r * (v + .28), o + .02, o + .03, G, NO, RF); }
function adamsCourts() { // hard courts beside the field: tarmac and markings; the exact lines are estimated
  const lv0 = LV; LV = null; const [A, B, C, D] = ADCOURT, P = (u, v) => [0, 1].map(i => lerp(lerp(A[i], D[i], u), lerp(B[i], C[i], u), v)), U = 78, V = 38.6, line = (u0, v0, u1, v1, c = '#e8e6dc', w = .05) => { const dx = Math.abs(u1 - u0) > Math.abs(v1 - v0), q = dx ? [[u0, v0 - w], [u1, v0 - w], [u1, v0 + w], [u0, v0 + w]] : [[u0 - w, v0], [u0 + w, v0], [u0 + w, v1], [u0 - w, v1]]; ground4(q.map(([a, b]) => P(a / U, b / V)), c, NO, .085); };
  for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) ground4([P(i / 12, j / 6), P((i + 1) / 12, j / 6), P((i + 1) / 12, (j + 1) / 6), P(i / 12, (j + 1) / 6)], '#5d6264', AS, .05);
  for (let k = 0; k < 4; k++) { const u = 5.5 + k * 18.2, a = u, b = u + 10.97, c = 7.4, d = c + 23.77; line(a, c, b, c); line(a, d, b, d); line(a, c, a, d); line(b, c, b, d); line(a + 1.37, c, a + 1.37, d); line(b - 1.37, c, b - 1.37, d); line(a + 1.37, c + 5.5, b - 1.37, c + 5.5); line(a + 1.37, d - 5.5, b - 1.37, d - 5.5); line((a + b) / 2, c + 5.5, (a + b) / 2, d - 5.5);
    for (const [v, g] of [[4.6, 1], [34, -1]]) { const p = P(((a + b) / 2) / U, v / V), q = P(((a + b) / 2) / U, (v + g * 1.1) / V), h = Math.atan2(q[1] - p[1], q[0] - p[0]); rcyl([p[0], 0, p[1]], [p[0], 3.1, p[1]], .06, .06, '#5a5f63', 6, RB); rcyl([p[0], 3, p[1]], [q[0], 3.1, q[1]], .045, .045, '#5a5f63', 5); rbox(q[0], q[1], h, .025, .9, 2.85, 3.9, '#eef0f0', NO, RF); addSeg(solidG, p, [p[0] + .01, p[1]], { h: 3, t: 't', w: .1 }); const m = P(((a + b) / 2) / U, (v + g * 1.4) / V); for (let i = 0; i < 10; i++) { const w = i * .6283, z = w + .6283; rcyl([m[0] + Math.cos(w) * .23, 3.05, m[1] + Math.sin(w) * .23], [m[0] + Math.cos(z) * .23, 3.05, m[1] + Math.sin(z) * .23], .014, .014, '#d2602c', 4); } } }
  LV = lv0;
}

// ---------- Noble Street ----------
let adForeQ = null;
function adKerb(x, z, o = .3) { const n = nearRoad(x, z, 30, s => s.name === 'Noble Street'); if (!n) return [x, z]; const cx = lerp(n.s.ax, n.s.bx, n.t), cz = lerp(n.s.az, n.s.bz, n.t), L = hyp(x - cx, z - cz) || 1, D = n.s.hw + (n.r.pv ? 1.95 : .3) + o; return [cx + (x - cx) / L * D, cz + (z - cz) / L * D]; } // a point just behind the pavement
const ADLINE = [[-298, 12.6], [-300, 15.5], [-303, 20], [-305, 24], [-307, 29.5], [-309, 35], [-310, 40]];
function adFore() { return adForeQ ||= [...ADFORE, ...ADLINE.map(p => adKerb(...p))]; }
function adamsNoble() {
  const l = [-319.3, 32.1], D = [.5227, -.8525], N = [.8525, .5227], G = (u, b) => [l[0] + D[0] * u - N[0] * b, l[1] + D[1] * u - N[1] * b], S = ADST, C = ADOB, RT0 = '#4d443d', W = '#efede6', RG0 = (u0, b0, u1, b1, w, p, H) => [...G(u0, b0), ...G(u1, b1), w, p, H, 0, 0];
  SEC[409] = { F: { lv: 2, st: 0, sl: 0, wt: 1, nosign: 1, hip: 0, H: 6.9, pit: .87, rg: [RG0(0, 5.5, 24.9, 5.5, 4.85, .87, 6.9), RG0(2.7, 0, 2.7, 5.5, 2.72, .93, 7), RG0(22.1, 0, 22.1, 5.5, 2.75, .93, 7), RG0(2, 13, 19.5, 13, 3.3, .66, 8.1)] }, C, s: BR, rc: RT0, rs: TI };
  const K = { l: 'n', s: 1, sc: S, sl: ST, st: 'sash', px: 3, py: 2, c: W, dep: .12 }, KL = { ...K, l: 'w', lc: '#a8573b', ll: PB, lh: .3 }, tri = (f, u, y, w, h, k) => { f.win(u, y, w, h, { ...k, px: 6 }); for (const s of [-1, 1]) f.box(u + s * w / 6 - .035, u + s * w / 6 + .035, y, y + h, -.13, -.07, W, NO, RF); };
  // a gabled bay at each end, with a tall arched window between two plain ones
  for (const [a, b] of [[l, [-316.4, 27.6]], [[-309.3, 15.5], [-306.3, 10.9]]]) {
    const f = new Fac(a, b, 7, { C, s: BR }), L = f.L, m = L / 2, rise = m * .95, y = u => 7 + (m - Math.abs(u - m)) * .95;
    for (const s of [-1, 1]) { f.win(m + s * 1.72, 1.2, .74, 1.75, { ...KL, px: 2 }); f.win(m + s * 1.72, 4.02, .78, 1.9, { ...K, px: 2 }); } tri(f, m, 1.2, 1.42, 1.75, KL); f.win(m, 4.02, 1.5, 1.85, { ...K, px: 4, py: 3, r: .75 });
    f.box(0, L, .98, 1.16, 0, .05, S, ST); for (const [u0, u1] of [[0, m - .95], [m + .95, L]]) f.box(u0, u1, 5.92, 6.16, 0, .06, S, ST); f.ring(m, 5.87, 1.5, .75, .2, .07, S, ST, 1);
    f.wall({ top: [[L, 7], [m, 7 + rise], [0, 7]], sh: 11 }); for (const [p, q] of [[[-.22, y(0) - .2], [m, y(m)]], [[m, y(m)], [L + .22, y(L) - .2]]]) { f.prism([p, q, [q[0], q[1] + .26], [p[0], p[1] + .26]], -.4, .2, '#8f8570', ST); f.prism([[p[0], p[1] - .12], [q[0], q[1] - .12], q, p], 0, .1, S, ST); }
    for (const u of [0, L]) f.box(u ? L - .45 : -.22, u ? L + .22 : .45, 6.6, 6.86, 0, .22, S, ST);
  }
  // the middle
  const f = new Fac([-317.4, 27], [-309.9, 15.2], 6.9, { C, s: BR }), L = f.L, m = L / 2; for (const s of [-1, 1]) { tri(f, m + s * 5.4, 4.02, 1.9, 1.9, K); f.win(m + s * 2.75, 4.02, .98, 1.9, K); f.win(m + s * 5.4, 1.2, .98, 1.75, KL); f.win(m + s * 2.75, 1.2, .98, 1.75, KL); }
  f.box(0, m - 1.75, .98, 1.16, 0, .05, S, ST); f.box(m + 1.75, L, .98, 1.16, 0, .05, S, ST); f.box(0, L, 5.94, 6.16, 0, .06, S, ST); f.box(0, L, 6.5, 6.72, 0, .22, '#8f8570', ST); f.box(0, L, 6.72, 6.9, 0, .36, '#6f6758', ST);
  f.hole(f.outline(m, -.1, 1.3, 2.75), .5, S, ST); const wallLater = () => { f.wall(); }; f.eaves({ c: '#2c2d2f', y: 6.94, d: .42 }); f.pipe(.25, 6.8, .1, '#5d6b75'); f.pipe(L - .25, 6.8, .1, '#5d6b75');
  // stone doorcase: pilasters, narrow side windows, the founder's inscription, his arms and a pediment
  for (const s of [-1, 1]) { const at = (a, b, y0, y1, o, c = S) => f.box(s < 0 ? m - b : m + a, s < 0 ? m - a : m + b, y0, y1, 0, o, c, ST); at(.65, 1.72, 0, 1.1, .2); at(.65, .95, 1.1, 2.7, .28); at(1.45, 1.72, 1.1, 2.7, .28); at(.95, 1.45, 2.6, 2.7, .2); at(.9, 1.5, 1.1, 1.18, .32, '#a4977c'); f.win(m + s * 1.2, 1.18, .5, 1.42, { ...K, px: 2, py: 2, s: 0, dep: .1 }); }
  f.box(m - 1.82, m + 1.82, 2.7, 2.98, 0, .36, S, ST); f.box(m - 1.9, m + 1.9, 2.98, 3.08, 0, .44, '#8f8570', ST); f.prism([[m - 1.68, 3.08], [m + 1.68, 3.08], [m + 1.68, 3.8], [m, 4.78], [m - 1.68, 3.8]], 0, .26, S, ST);
  for (const s of [-1, 1]) { f.prism([[m + s * 2.12, 3.6], [m, 4.8], [m, 5], [m + s * 2.12, 3.8]], 0, .62, '#8f8570', ST); f.box(m + s * 1.85 - .27, m + s * 1.85 + .27, 3.42, 3.62, 0, .55, '#8f8570', ST); }
  ['This School was founded by', 'Sir THOMAS ADAMS Knight', 'and Baronet in A.D. 1650 and was', 'rebuilt in A.D. 1776 and enlarged', 'in A.D. 1930'].forEach((t, i) => f.text(t, m, 3.72 - i * .125, .1, .272, '#6e614b', SERIF, 1.9)); f.box(m - 1.02, m + 1.02, 3.13, 3.82, .26, .266, '#c8b899', NO, RF); adArms(f, m, 4.2, .27, .27, '#a2926f', '#d9c9a6');
  wallLater();
  // clock
  f.box(m - .78, m + .78, 4.6, 6.3, 0, .16, S, ST); for (const s of [-1, 1]) f.prism([[m + s * .78, 4.75], [m + s * 1.12, 4.75], [m + s * 1, 5.15], [m + s * .92, 5.7], [m + s * .78, 5.95]], 0, .14, S, ST);
  { const y = 5.55, R = .52, ring = (r0, r1, o, c) => { for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, b = (i + 1) / 28 * 6.2832; f.poly([[m + Math.cos(a) * r0, y + Math.sin(a) * r0], [m + Math.cos(a) * r1, y + Math.sin(a) * r1], [m + Math.cos(b) * r1, y + Math.sin(b) * r1], [m + Math.cos(b) * r0, y + Math.sin(b) * r0]], o, c, NO, [], RF); } }, GO = '#d2ab3c'; ring(.02, R, .165, '#9c8d70'); ring(R - .04, R, .175, GO); ring(.29, .32, .175, GO);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, c = Math.cos(a), s = Math.sin(a), w = i % 3 ? .02 : .034; f.poly([[m + c * .34 - s * w, y + s * .34 + c * w], [m + c * .47 - s * w, y + s * .47 + c * w], [m + c * .47 + s * w, y + s * .47 - c * w], [m + c * .34 + s * w, y + s * .34 - c * w]], .176, GO, NO, [], RF); }
    for (const [r, a] of [[.42, 2.7], [.28, .85]]) { const c = Math.cos(a), s = Math.sin(a), w = .02; f.poly([[m - s * w, y + c * w], [m + c * r, y + s * r], [m + s * w, y - c * w]], .182, GO, NO, [], RF); } }
  // blue double doors with round lights over, steps and black handrails
  f.quad(m - .65, m + .65, 0, 2.65, -.45, W, NO); for (const s of [-1, 1]) { const c = m + s * .3; f.box(c - .28, c + .28, .22, 2, -.45, -.38, '#234a96', NO); for (const [y0, y1] of [[.35, .95], [1.1, 1.85]]) f.box(c - .19, c + .19, y0, y1, -.38, -.355, '#1b3c7e', NO, RF); f.quad(c - .28, c + .28, 2.06, 2.6, -.42, '#234a96', NO, RF); const q = []; for (let i = 0; i < 16; i++) q.push([c + Math.cos(i * .3927) * .22, 2.33 + Math.sin(i * .3927) * .22]); f.glass(q, -.41, 1.4, .5, 0); f.box(c - .012, c + .012, 2.12, 2.54, -.41, -.39, W, NO, RF); f.box(c - .21, c + .21, 2.32, 2.345, -.41, -.39, W, NO, RF);
    const a = f.pt(m + s * .85, 0, .35), b = f.pt(m + s * .85, 0, 1.35); rcyl([a[0], 0, a[2]], [a[0], 1.15, a[2]], .02, .02, '#17181a', 5); rcyl([b[0], 0, b[2]], [b[0], .95, b[2]], .02, .02, '#17181a', 5); rcyl([a[0], 1.15, a[2]], [b[0], .95, b[2]], .025, .025, '#17181a', 5); }
  f.box(m - .24, m - .1, 1.0, 1.05, -.38, -.35, '#c9a24a', NO, RF); f.box(m - .65, m + .65, 0, .2, -.45, 0, '#a59a86', ST); f.box(m - 1, m + 1, 0, .13, 0, .75, '#a59a86', ST);
  // forecourt: tarmac behind a brick wall with a dark coping, an iron gate under a lantern, and the way in for cars beyond it
  const lv0 = LV; LV = null; flatRoof([...ADFORE, ...ADLINE.map(p => adKerb(...p, -.35))], .045, ADTAR); const E = ADLINE.map(p => adKerb(...p)), A = [E[0]]; for (let i = 1; i < E.length; i++) { const k = Math.ceil(hyp(E[i][0] - E[i - 1][0], E[i][1] - E[i - 1][1]) / 1.2); for (let j = 1; j <= k; j++) A.push([lerp(E[i - 1][0], E[i][0], j / k), lerp(E[i - 1][1], E[i][1], j / k)]); }
  const run = d => { let s = 0; for (let i = 1; i < A.length; i++) { const g = hyp(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]); if (s + g >= d) return [lerp(A[i - 1][0], A[i][0], (d - s) / g), lerp(A[i - 1][1], A[i][1], (d - s) / g)]; s += g; } return A[A.length - 1]; }, T0 = A.reduce((s, p, i) => i ? s + hyp(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) : 0, 0);
  const wallRun = (a, b) => { const q = [run(a)]; for (let d = a + 1.6; d < b - .5; d += 1.6) q.push(run(d)); q.push(run(b)); lowWall(q, 1.5, '#8d4b39', BR, '#4a474a', SM); }, pier = (d, h = 1.75, w = .3) => { const p = run(d), q = run(d + .2), a = Math.atan2(q[1] - p[1], q[0] - p[0]); rbox(p[0], p[1], a, w, w, -.1, h, '#8d4b39', BR); rbox(p[0], p[1], a, w + .05, w + .05, h, h + .12, S, ST); addSeg(solidG, [p[0] - .05, p[1]], [p[0] + .05, p[1]], { h, t: 'w', w }); return p; };
  const g0 = 8.2, g1 = 10; pier(0); wallRun(.3, g0 - .3); const a = pier(g0, 2.05, .34), b = pier(g1, 2.05, .34); wallRun(g1 + .3, T0 - .2); pier(T0);
  { const h = Math.atan2(b[1] - a[1], b[0] - a[0]), q = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], BK = '#17181b', w = hyp(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < 12; i++) { const t = i / 12, v = (i + 1) / 12, y = s => 2.1 + Math.sin(s * Math.PI) * .75; rcyl([q(t)[0], y(t), q(t)[1]], [q(v)[0], y(v), q(v)[1]], .025, .025, BK, 5); }
    const c = q(.5); rcyl([c[0], 2.85, c[1]], [c[0], 3.05, c[1]], .02, .02, BK, 4); turned(c[0], c[1], [[.09, 3.05, BK], [.15, 3.35, '#e8e2c4'], [.17, 3.37, BK], [.03, 3.52, BK]], BK, 4, RB); for (let u = .36; u < w - .34; u += .11) { const p = q(u / w), t = 1.55 + Math.sin((u - .34) / (w - .68) * Math.PI) * .35; rcyl([p[0], .1, p[1]], [p[0], t, p[1]], .011, .011, BK, 4); } for (const y of [.2, 1.1, 1.5]) { const p = q(.34 / w), r = q(1 - .34 / w); rcyl([p[0], y, p[1]], [r[0], y, r[1]], .016, .016, BK, 4); } addSeg(solidG, a, b, { h: 1.7, t: 'w', w: .05 }); }
  // the blue and white notice behind the wall
  { const p = run(4.6), q = run(1.9), f2 = new Fac([p[0] - N[0] * 1.1, p[1] - N[1] * 1.1], [q[0] - N[0] * 1.1, q[1] - N[1] * 1.1], 3, {}), Z = f2.L, n = Z / 2; FRONTL.pop(); for (const u of [.3, Z - .3]) f2.box(u - .045, u + .045, 0, 2.9, -.05, .03, '#3a3d40', NO); f2.box(0, Z, 1.55, 3, .03, .07, '#dfe9f3', NO); f2.quad(.03, Z - .03, 1.58, 1.95, .073, '#8dbbe0', NO, RF); f2.quad(.03, Z - .03, 1.95, 2.3, .073, '#b9d3ea', NO, RF); const c = '#15356f'; f2.text('The Thomas Adams School', n, 2.83, .19, .08, c, SANS, Z - .2); f2.text('Adams House', n, 2.6, .18, .08, c, SANS, Z - .6); adArms(f2, n, 2.3, .13, .075); f2.text('All Visitors Please', n, 1.95, .16, .08, c, SANS, Z - .5); f2.text('Report To Reception', n, 1.74, .16, .08, c, SANS, Z - .4); }
  LV = lv0;
}
const adMus = (u, b) => [-207.5 + .87 * u - .494 * b, -57.1 - .494 * u - .87 * b], ADYARD = [adMus(-4, .1), adMus(12, 0), adMus(16.5, 0), adMus(16.5, -13), adMus(-4, -13)];
function adamsMusic() { // the old St Peter's school, now the music centre: its gable from a photograph, the ridges behind it from the height survey
  const C = '#9c5540', S = '#a99673', G = adMus, RG0 = (u0, b0, u1, b1, w, p, H) => [...G(u0, b0), ...G(u1, b1), w, p, H, 0, 0], E = 11.96, c0 = 4.2, m = (E - c0) / 2, W = '#eceae4', n1 = '#15356f';
  SEC[395] = { F: { lv: 1, st: 0, sl: 1, wt: 1, nosign: 1, hip: 0, H: 4.4, pit: .7, rg: [RG0(8.1, 0, 8.1, 32.7, 4.1, .68, 4.5), RG0(-.2, 4, 8.1, 4, 3.95, .68, 4.3), RG0(-1.9, 25.9, 8.1, 25.9, 4.2, .58, 4), RG0(-1.9, 18.5, 5, 18.5, 2.9, .3, 3)] }, C, s: BR };
  const g = new Fac(G(0, 0), G(c0, 0), 4.3, { C, s: BR }), f = new Fac(G(c0, 0), G(E, 0), 4.5, { C, s: BR }), y = u => 4.6 + (m - Math.abs(u - m)) * .68; g.wall(); g.eaves({ c: '#2a2b2d', br: .45, bc: '#e8e6de' }); g.pipe(.3, 4.2, .1, '#1d1e20');
  f.win(m, 1.3, 1.65, 3.15, { l: 'f', lc: S, ll: ST, lh: .42, sc: '#8f6f58', sl: ST, st: 'case', px: 2, py: 3, c: W }); f.quad(m - .77, m + .77, 1.37, 3.4, -.14, '#2f62ad', NO, RF); f.quad(m - .77, m - .02, 3.4, 4.4, -.14, '#2a589c', NO, RF); f.box(-.02, E - c0 + .02, 0, 1.15, 0, .05, '#8f4d3a', BR);
  f.wall({ top: [[E - c0, y(E - c0)], [m, y(m)], [0, y(0)]], sh: 9 }); for (const [p, q] of [[[-.15, y(0) - .08], [m, y(m)]], [[m, y(m)], [E - c0 + .15, y(0) - .08]]]) f.prism([p, q, [q[0], q[1] + .2], [p[0], p[1] + .2]], -.35, .12, '#7d6f5c', ST); for (const u of [.1, E - c0 - .1]) f.box(u - .3, u + .3, 4.25, 4.6, 0, .16, S, ST);
  { const v = 6.2, q = r => Array.from({ length: 18 }, (_, i) => [m + Math.cos(i * .349) * r, v + Math.sin(i * .349) * r]); f.poly(q(.42), .05, '#5d4a3d', NO); f.poly(q(.32), .07, '#a08d70', NO, [], RF); for (const [r, a] of [[.24, 1.4], [.17, 2.6]]) f.poly([[m - Math.sin(a) * .015, v + Math.cos(a) * .015], [m + Math.cos(a) * r, v + Math.sin(a) * r], [m + Math.sin(a) * .015, v - Math.cos(a) * .015]], .08, '#2a2522', NO, [], RF); }
  f.box(.45, 2.35, 2.55, 3.7, .0, .05, '#dfe9f3', NO); f.quad(.48, 2.32, 2.58, 2.95, .053, '#8dbbe0', NO, RF); f.text('The Thomas Adams School', 1.4, 3.53, .15, .06, n1, SANS, 1.75); f.text("St Peter's Annexe", 1.4, 3.33, .13, .06, n1, SANS, 1.35); adArms(f, 1.4, 3.12, .09, .055); f.text('Music Centre', 1.4, 2.76, .19, .06, n1, SANS, 1.5);
  // tarmac in front, with black railings either side
  const lv0 = LV; LV = null; flatRoof(ADYARD, .045, ADTAR); for (const [a, b] of [[-3.6, -.2], [12.2, 16.2]]) { const p = G(a, .1), q = G(b, .1), k = Math.round((b - a) / .14); for (const v of [.25, 1.65]) rcyl([p[0], v, p[1]], [q[0], v, q[1]], .02, .02, '#17181b', 4); for (let i = 0; i <= k; i++) { const x = lerp(p[0], q[0], i / k), z = lerp(p[1], q[1], i / k); rcyl([x, .05, z], [x, 1.95, z], i % 12 ? .012 : .035, i % 12 ? .012 : .035, '#17181b', 4); } addSeg(solidG, p, q, { h: 1.9, t: 'w', w: .05 }); }
  LV = lv0;
}
