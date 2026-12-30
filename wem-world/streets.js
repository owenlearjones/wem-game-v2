// The streets themselves: road paint, crossings, small roundabouts, parking bays, and the measured hedges, walls and fences.
// Where things are comes from survey.js; the size and spacing of the paint follows the usual British patterns.
const RPAINT = { w: '#e9e7df', y: '#d6b43c' };
const LINEG = new Grid(16), TACT = []; // measured boundaries, and bumpy paving at crossings
if (MAP2) for (let i = 0; i < LINES.length; i += 6) { const q = LINES.slice(i, i + 6).map((v, j) => j < 5 ? v / 10 : v), s = { ax: q[0], az: q[1], bx: q[2], bz: q[3], h: q[4], k: q[5] & 3, field: q[5] > 3 }; LINEG.add(Math.min(q[0], q[2]), Math.min(q[1], q[3]), Math.max(q[0], q[2]), Math.max(q[1], q[3]), s); }
const lineNear = (x, z, r) => { let h = null; LINEG.near(x, z, r, s => { if (!h && segDist(x, z, s) < r) h = s; }); return h; };

// ---------- following a road ----------
function onward(r, i, st, p, len) { // walk along a road from p towards point i, carrying on into the next piece of the same road
  const o = [p]; let left = len, a = p, guard = 0;
  for (;;) {
    if (++guard > 400) break; const b = r.p[i];
    if (!b) { const n = node(a), e = n.adj.find(e => e.r !== r && e.r.c === r.c && e.r.name === r.name); if (!e) break; const q = e.r, at0 = hyp(q.p[0][0] - a[0], q.p[0][1] - a[1]) < .2; if (!at0 && hyp(q.p[q.p.length - 1][0] - a[0], q.p[q.p.length - 1][1] - a[1]) > .2) break; r = q; st = at0 ? 1 : -1; i = at0 ? 1 : q.p.length - 2; continue; }
    const L = hyp(b[0] - a[0], b[1] - a[1]); if (L >= left) { if (L > .01) o.push([lerp(a[0], b[0], left / L), lerp(a[1], b[1], left / L)]); break; } if (L > .01) { o.push(b); left -= L; a = b; } i += st;
  } return o;
}
function crossAt(x, z, ok = r => r.c < 4) { // where a crossing sits on its road, and the line of the road each way
  const n = nearRoad(x, z, 9, ok); if (!n) return null; const s = n.s, r = n.r, i = r.segs.indexOf(s), p = [lerp(s.ax, s.bx, n.t), lerp(s.az, s.bz, n.t)], L = hyp(s.bx - s.ax, s.bz - s.az) || 1; return { p, r, hw: s.hw, d: [(s.bx - s.ax) / L, (s.bz - s.az) / L], go: (st, len) => onward(r, st > 0 ? i : i - 1, st, p, len) };
}
const shiftLine = (p, o) => offsetLine(p, o);
function bit(p, a, b) { // the part of a line between two distances along it
  const o = []; let u = 0; for (let i = 1; i < p.length; i++) { const A = p[i - 1], B = p[i], L = hyp(B[0] - A[0], B[1] - A[1]); if (L < 1e-6) continue; const s = (a - u) / L, e = (b - u) / L; if (e > 0 && s < 1) { if (!o.length) o.push([lerp(A[0], B[0], Math.max(0, s)), lerp(A[1], B[1], Math.max(0, s))]); o.push([lerp(A[0], B[0], Math.min(1, e)), lerp(A[1], B[1], Math.min(1, e))]); } u += L; } return o;
}
const lenOf = p => { let u = 0; for (let i = 1; i < p.length; i++) u += hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return u; };

// ---------- letters on the road ----------
const GLYPH = { B: [[[0, 0], [0, 4], [1.5, 4], [2, 3.2], [1.5, 2.1], [0, 2.1]], [[1.5, 2.1], [2, 1.1], [1.5, 0], [0, 0]]], C: [[[2, 3.4], [1.4, 4], [.6, 4], [0, 3.3], [0, .7], [.6, 0], [1.4, 0], [2, .6]]], H: [[[0, 0], [0, 4]], [[2, 0], [2, 4]], [[0, 2], [2, 2]]], L: [[[0, 4], [0, 0], [1.9, 0]]], K: [[[0, 0], [0, 4]], [[2, 4], [0, 1.7]], [[.7, 2.4], [2, 0]]], E: [[[2, 4], [0, 4], [0, 0], [2, 0]], [[0, 2.1], [1.6, 2.1]]], A: [[[0, 0], [1, 4], [2, 0]], [[.4, 1.5], [1.6, 1.5]]], R: [[[0, 0], [0, 4], [1.5, 4], [2, 3.3], [2, 2.7], [1.5, 2], [0, 2]], [[1, 2], [2, 0]]], U: [[[0, 4], [0, .6], [.6, 0], [1.4, 0], [2, .6], [2, 4]]], S: [[[2, 3.4], [1.5, 4], [.5, 4], [0, 3.4], [0, 2.6], [2, 1.5], [2, .6], [1.5, 0], [.5, 0], [0, .6]]], T: [[[0, 4], [2, 4]], [[1, 4], [1, 0]]], O: [[[.6, 0], [0, .7], [0, 3.3], [.6, 4], [1.4, 4], [2, 3.3], [2, .7], [1.4, 0], [.6, 0]]], P: [[[0, 0], [0, 4], [1.5, 4], [2, 3.3], [2, 2.6], [1.5, 1.9], [0, 1.9]]] };
function roadText(words, p, d, C, hw) { // read by someone heading along d; the first word is furthest away
  const X = [-d[1], d[0]]; words.forEach((w, j) => { const cw = Math.min(.62, hw * 1.5 / w.length), y0 = (words.length - 1 - j) * 2.5; [...w].forEach((ch, i) => { for (const l of GLYPH[ch] || []) ribbon(l.map(([a, b]) => { const u = (i - w.length / 2) * cw + a / 2 * cw * .68, v = y0 + b * .45; return [p[0] + X[0] * u + d[0] * v, p[1] + X[1] * u + d[1] * v]; }), .055, C, 0); }); });
}

// ---------- everything painted on the ground ----------
const CROSS = []; // crossings and roundabouts, worked out once
function streetPlan() {
  if (!GIVE.length) planGiveWays();
  for (const [x, z, k] of ROADX.x) {
    if (k === 't' || k === 'b' || inside(x, z, -2) || x < BX0 || x > BX1 || z < BZ0 || z > BZ1) continue; const s = crossAt(x, z); if (!s) continue; CROSS.push({ k, ...s, x: s.p[0], z: s.p[1] });
  }
  for (const c of CROSS) if (c.k === 'm') { // every way in gives way to the right
    for (let i = GIVE.length; i--;) if (hyp(GIVE[i].x - c.x, GIVE[i].z - c.z) < 11) GIVE.splice(i, 1);
    const n = closestNode(c.x, c.z, e => e.r.c < 4), seen = []; for (const e of n.adj) if (e.r.c < 4) { const L = e.L || 1, d = [(e.to.x - n.x) / L, (e.to.z - n.z) / L]; if (seen.some(q => q[0] * d[0] + q[1] * d[1] > .9)) continue; seen.push(d); const i = e.r.p.findIndex(p => hyp(p[0] - n.x, p[1] - n.z) < .15), j = e.r.p.findIndex(p => hyp(p[0] - e.to.x, p[1] - e.to.z) < .15), P = onward(e.r, j, Math.sign(j - i) || 1, [n.x, n.z], 5.2), a = P[P.length - 1], b = P[P.length - 2] || [n.x, n.z], l = hyp(a[0] - b[0], a[1] - b[1]) || 1, D = [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; GIVE.push({ x: a[0], z: a[1], dx: D[0], dz: D[1], sx: -D[1], sz: D[0], w: e.hw, r: e.r, mini: 1 }); }
    c.x = n.x; c.z = n.z; c.arms = seen;
  }
  for (const c of CROSS) if (c.k === 's') { let b = -1, bd = 14; GIVE.forEach((g, i) => { const d = hyp(g.x - c.x, g.z - c.z); if (d < bd) { bd = d; b = i; } }); if (b >= 0) c.g = GIVE.splice(b, 1)[0]; }
  for (const c of CROSS) if (c.k === 'z' || c.k === 'p' || c.k === 'u') for (const s of [1, -1]) { const n = [c.d[1] * s, -c.d[0] * s]; TACT.push({ x: c.x + n[0] * (c.hw + .75), z: c.z + n[1] * (c.hw + .75), d: c.d, n, k: c.k === 'u' ? 7 : 6 }); DROPS.add(c.x + n[0] * c.hw - 3, c.z + n[1] * c.hw - 3, c.x + n[0] * c.hw + 3, c.z + n[1] * c.hw + 3, { x: c.x + n[0] * (c.hw + .4), z: c.z + n[1] * (c.hw + .4) }); }
}
function streetPaint() {
  streetPlan(); const W1 = col(RPAINT.w), Y1 = col(RPAINT.y), dash = (p, w = .05, C = W1) => { if (p.length > 1) ribbon(p, w, C, 0); };
  const J = new Grid(32); for (const n of nodes) { const o = n.adj.filter(e => e.r.c < 4); if (o.length > 2 && new Set(o.map(e => e.r.name)).size > 1) J.add(n.x, n.z, n.x, n.z, n); }
  const other = (r, x, z) => { let h = false; roadG.near(x, z, 6, s => { if (!h && s.r !== r && s.r.c < 4 && s.r.name !== r.name && s.r.c <= r.c && segDist(x, z, s) < s.hw + .7) h = true; }); return h; };
  // centre lines: short marks on the open road, long ones near junctions and crossings
  const none = new Set(ROADX.nm); for (const r of roads) if (r.c < 2 && !none.has(r.i) && !/^(Chapel|Crown|Market|Leek) Street$/.test(r.name) && !(r.one)) {
    const T = lenOf(r.p); if (T < 5) continue; for (let u = 1; u < T - 2;) { const m = bit(r.p, u, u + 1)[0]; if (!m) break; let warn = false; J.near(m[0], m[1], 26, n => { if (hyp(n.x - m[0], n.z - m[1]) < 26) warn = true; }); const len = warn ? 4 : 2, q = bit(r.p, u, Math.min(T, u + len)), e = q[q.length - 1]; let ok = !other(r, m[0], m[1]) && !other(r, e[0], e[1]);
      for (const c of CROSS) { const D = Math.min(hyp(c.x - m[0], c.z - m[1]), hyp(c.x - e[0], c.z - e[1])); if (D < (c.k === 'm' ? 5.4 : c.k === 'z' || c.k === 'p' ? 19.5 : c.k === 'u' ? 2 : 0)) ok = false; } if (ok) dash(q); u += 6; } }
  // the last few metres of a side road
  for (const g of GIVE) { const r = g.r; if (!r || r.c < 2 || r.one || none.has(r.i) || g.mini || g.w < 2.3) continue; const n = nearRoad(g.x, g.z, 2, q => q === r); if (!n) continue; const i = r.segs.indexOf(n.s), f = (n.s.bx - n.s.ax) * g.dx + (n.s.bz - n.s.az) * g.dz > 0, P = onward(r, f ? i : i - 1, f ? 1 : -1, [g.x, g.z], 13); if (lenOf(P) > 12) { dash(bit(P, .5, 4.5)); dash(bit(P, 6.5, 10.5)); } }
  // cycle lanes
  for (const i of ROADX.cy) { const r = roads[i], T = lenOf(r.p); for (const s of [1, -1]) { const P = shiftLine(r.p, s * ((r.w ? Math.min(...r.w) : HW[r.c]) - 1.15)); for (let u = 1; u < T - 4; u += 6) { const q = bit(P, u, u + 4), m = q[0]; if (m && !other(r, m[0], m[1]) && !CROSS.some(c => hyp(c.x - m[0], c.z - m[1]) < 21)) dash(q); } } }
  for (const c of CROSS) {
    const N = [c.d[1], -c.d[0]], at = (u, o) => [c.x + c.d[0] * u + N[0] * o, c.z + c.d[1] * u + N[1] * o], w = c.hw;
    if (c.k === 'z') { for (let o = -w + .3; o < w - .25; o += 1.1) ribbon([at(-1.3, o + .27), at(1.3, o + .27)], .275, W1, 0); for (const s of [1, -1]) for (let o = -w + .15; o < w - .4; o += .8) dash([at(s * 2.5, o), at(s * 2.5, o + .5)], .1); }
    if (c.k === 'p') { for (const s of [1, -1]) { for (let o = -w + .2; o < w; o += .55) dash([at(s * 1.45, o), at(s * 1.45, o + .12)], .06); dash([at(s * 3.2, -s * -.1), at(s * 3.2, s * (w - .1))], .1); } }
    if (c.k === 'z' || c.k === 'p') for (const s of [1, -1]) { const P = c.go(s, 19), T = lenOf(P), s0 = c.k === 'z' ? 3 : 3.8; for (const o of [w - .4, 0, -w + .4]) for (let j = 0; j < 8; j++) { const a = s0 + j * 1.95, b = a + 1.85; if (b > T) break; const k = j % 2 ? 1 : -1, A = bit(P, a, a + .1), B = bit(P, b - .1, b), oo = o + (o ? 0 : 0); if (A.length < 2 || B.length < 2) continue; const na = shiftLine(A, oo + k * .15)[0], nb = shiftLine(B, oo - k * .15)[1]; if (!other(c.r, na[0], na[1])) dash([na, nb]); } }
    if (c.k === 'm') { ribbon([[c.x - .05, c.z], [c.x + .05, c.z]], 1.05, W1, 0, 1); for (let i = 0; i < 3; i++) { const a0 = i * 2.094 + .5, R1 = 2.05, P = []; for (let j = 0; j <= 7; j++) { const a = a0 + j * .13; P.push([c.x + Math.cos(a) * R1, c.z + Math.sin(a) * R1]); } dash(P, .07); const e = P[7], a = a0 + .91, t = [-Math.sin(a), Math.cos(a)], o = [Math.cos(a), Math.sin(a)]; gTri([e[0] + t[0] * .6, e[1] + t[1] * .6], [e[0] + o[0] * .28, e[1] + o[1] * .28], [e[0] - o[0] * .28, e[1] - o[1] * .28], W1, 0); } }
    if (c.k === 's' && c.g) { const g = c.g; dash([[g.x + g.sx * .1, g.z + g.sz * .1], [g.x + g.sx * (g.w - .15), g.z + g.sz * (g.w - .15)]], .1); roadText(['STOP'], [g.x + g.sx * g.w * .5 + g.dx * 3.6, g.z + g.sz * g.w * .5 + g.dz * 3.6], [-g.dx, -g.dz], W1, g.w * .5); }
  }
  { const s = crossAt(-132, 36, r => r.name === 'High Street'); if (s && !inside(...s.p, -8)) { const d = s.d[0] > 0 ? s.d : s.d.map(v => -v), l = [d[1], -d[0]]; roadText(['BUS', 'STOP'], [s.p[0] + l[0] * s.hw * .52, s.p[1] + l[1] * s.hw * .52], d, Y1, s.hw * .5); } } // as photographed
  { const r = roads.find(q => q.name === 'Lowe Hill Road' && q.p.some(p => hyp(p[0] + 550.9, p[1] + 379.5) < 1) && q.p.some(p => p[1] < -420)); // "SCHOOL KEEP CLEAR" beside the school entrance, as photographed
    if (r) { let q = r.p; if (q[0][1] < q[q.length - 1][1]) q = q.slice().reverse(); const E = offsetLine(q, 1), side = E[1][0] > q[1][0] ? 1 : -1, hw = r.w ? Math.min(...r.w) : HW[r.c]; let u = 31; for (const w of ['SCHOOL', 'KEEP', 'CLEAR']) { for (const ch of w) { const at = (a, b) => { const m = bit(offsetLine(q, side * (hw - 1.35 + b * .23)), u - a * .34, u - a * .34 + .05)[0]; return m || q[0]; }; for (const l of GLYPH[ch]) dash(l.map(p => at(p[0], p[1])), .06, Y1); u -= .98; } u -= .25; dash(bit(offsetLine(q, side * (hw - .9)), u - 1.5, u), .11, Y1); u -= 2.1; } } }
  const BAY = col('#ffffff'); BAY.setRGB(1.25, 1.49, 1.8);
  // bays in the car parks, matching where the cars are left
  for (const a of areas) if (a.k === 'parking') { let b = null, bl = 0; for (let i = 0; i < a.r.length; i++) { const p = a.r[i], q = a.r[(i + 1) % a.r.length], L = hyp(q[0] - p[0], q[1] - p[1]); if (L > bl) { bl = L; b = [p, q]; } } if (bl < 6) continue; const dx = (b[1][0] - b[0][0]) / bl, dz = (b[1][1] - b[0][1]) / bl, s = inPoly(a.r, (b[0][0] + b[1][0]) / 2 + dz, (b[0][1] + b[1][1]) / 2 - dx) ? 1 : -1, at = (u, v) => [b[0][0] + dx * u + dz * v * s, b[0][1] + dz * u - dx * v * s], free = p => inPoly(a.r, ...p) && !onRoad(p[0], p[1], .7) && !buildingAt(...p);
    for (let v = 2.8; v < 70; v += 8.5) for (let u = .45; u < bl; u += 2.7) { const p = at(u, v - 2.35), q = at(u, v + 2.35); if (free(p) && free(q) && free(at(u, v))) ribbon([p, q], .05, BAY, 8); } }
}

// ---------- posts and lights at crossings ----------
function crossingPosts() {
  for (const c of CROSS) { if (c.k !== 'z' && c.k !== 'p') continue; for (const s of [1, -1]) { const x = c.x + c.d[1] * s * (c.hw + .42) + c.d[0] * 1.75 * s, z = c.z - c.d[0] * s * (c.hw + .42) + c.d[1] * 1.75 * s; if (buildingAt(x, z)) continue; addSeg(solidG, [x, z], [x + .01, z], { h: 3, t: 't', w: .07 });
    if (c.k === 'z') { for (let i = 0; i < 7; i++) turned(x, z, [[.055, i * .38], [.055, i * .38 + .38]], i % 2 ? '#e9e8e2' : '#161718', 9, RB); turned(x, z, [[.06, 2.65], [.15, 2.72], [.17, 2.85], [.13, 2.97], [.03, 3.02]], '#e38a12', 12, RB); BEAC.push([x, 2.85, z]); }
    else { turned(x, z, [[.057, 0], [.057, 3.25]], '#55585a', 9, RB); const D = [c.d[0] * s, c.d[1] * s], a = Math.atan2(D[1], D[0]); rbox(x + D[0] * .16, z + D[1] * .16, a, .1, .17, 2.3, 3.2, '#141516', NO); [['#4a1210', 3.02], ['#4a3410', 2.75], ['#25d07a', 2.48]].forEach(([C, y]) => rbox(x + D[0] * .27, z + D[1] * .27, a, .012, .1, y - .1, y + .1, C, NO)); rbox(x, z, a, .11, .13, 1.0, 1.32, '#d8b21c', NO); } } }
}

// ---------- hedges, walls and fences where the survey found them ----------
function realBarriers(old) {
  const keep = (x, z) => KEEPOUT.some(k => hyp(k[0] - x, k[1] - z) < k[2]) || W.p.some(p => hyp(p[1] - x, p[2] - z) < 4.5) || DOORS.some(d => Math.abs(d.x - x) < 2.4 && Math.abs(d.z - z) < 2.4); let n = 0;
  const gate = (x, z) => { let h = false; PLOTS.near(x, z, .5, t => { if (h) return; const a = t.at(0, 0), X = x - a[0], Z = z - a[1], u = X * t.d[0] + Z * t.d[1], o = X * t.n[0] + Z * t.n[1]; if (o > -.2 && o < t.reach + .8 && Math.abs(u - t.du) < .75) h = true; if (t.drive && o > -.2 && o < t.drive[1] + .8 && Math.abs(u - t.drive[0]) < 1.6) h = true; }); return h; };
  for (let i = 0; i < LINES.length; i += 6) {
    const a = [LINES[i] / 10, LINES[i + 1] / 10], b = [LINES[i + 2] / 10, LINES[i + 3] / 10], h = LINES[i + 4] / 10, k = LINES[i + 5] & 3, field = LINES[i + 5] > 3, L = hyp(b[0] - a[0], b[1] - a[1]); if (Math.max(a[0], b[0]) < BX0 - 40 || Math.min(a[0], b[0]) > BX1 + 40 || Math.max(a[1], b[1]) < BZ0 - 40 || Math.min(a[1], b[1]) > BZ1 + 40) continue;
    const m = Math.max(1, Math.ceil(L / .8)); let from = null; const flush = t => { if (from !== null && (t - from) * L > 1) for (const [p, q] of clearPath([lerp(a[0], b[0], from), lerp(a[1], b[1], from)], [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], k ? .14 : .5)) { put1(k, p, q, h, field); n++; } from = null; };
    for (let j = 0; j < m; j++) { const t = (j + .5) / m, x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t); if (inside(x, z, -1) || keep(x, z) || (!field && gate(x, z)) || buildingAt(x, z) || onRoad(x, z, k ? .5 : .4) || wetAt(x, z, k ? 0 : .5) || dropH(x, z) < -.1 || inPark(x, z, .5)) flush(j / m); else if (from === null) from = j / m; } flush(1);
  }
  function gaps(a, b) { // leave the way open wherever a path or a doorway comes through
    const L = hyp(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(L / .4)), pt = k => [lerp(a[0], b[0], k / m), lerp(a[1], b[1], k / m)], o = []; let from = null;
    for (let i = 0; i <= m; i++) { let ok = i < m; if (ok) { const [x, z] = pt(i + .5); ok = !onRoad(x, z, .25) && !keep(x, z); } if (ok && from === null) from = i; if (!ok && from !== null) { if ((i - from) * L / m > .7) o.push([pt(from), pt(i)]); from = null; } } return o;
  }
  function put1(k, a, b, h, field) { for (const [p, q] of gaps(a, b)) put2(k, p, q, h, field); }
  function put2(k, p, q, h, field) { const e = R(), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
    if (openSide(p, q)) return roughGrass(p, q);
    if (k > 0 && mx > -530 && mx < -452 && mz > -62 && mz < 22) { if (h > 1.45) { const L = hyp(q[0] - p[0], q[1] - p[1]) || 1, s = Math.sign((q[1] - p[1]) * (-490 - mx) - (q[0] - p[0]) * (-60 - mz)) || 1, ox = (q[1] - p[1]) / L * .42 * s, oz = -(q[0] - p[0]) / L * .42 * s; hedge([p[0] + ox, p[1] + oz], [q[0] + ox, q[1] + oz], h, .28); h = 1.05; } M.strip(p, q, .17, 0, h - .08, col('#86604f'), 0, .3, 3); M.strip(p, q, .2, h - .08, h, col('#8f6b5a'), 7, .3, 0); addSeg(solidG, p, q, { h, t: 'w', w: .18 }); return; } // the red sandstone walls at the High Street corner
    if (k === 0) hedge(p, q, h, field ? .6 : .38); else if (k === 1) { M.strip(p, q, .12, 0, h - .07, BRICK[Math.floor(e * BRICK.length)], 0, .3, 0); M.strip(p, q, .16, h - .07, h, col('#a8a195'), 7, .3, 0); addSeg(solidG, p, q, { h, t: 'w', w: .14 }); } else { M.strip(p, q, .035, 0, h, col(['#8a7a66', '#77695a', '#94785a'][Math.floor(e * 3)]), 7, .3, 1); addSeg(solidG, p, q, { h, t: 'f', w: .05 }); } }
  // anything on the map that the survey was too coarse to see (iron railings, low walls)
  for (const [k, p] of W.h) if (k !== 'tree_row') { const q = dec(p); for (let i = 1; i < q.length; i++) { const L = hyp(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]), m = Math.max(1, Math.ceil(L / 6)); for (let j = 0; j < m; j++) { const a = [lerp(q[i - 1][0], q[i][0], j / m), lerp(q[i - 1][1], q[i][1], j / m)], b = [lerp(q[i - 1][0], q[i][0], (j + 1) / m), lerp(q[i - 1][1], q[i][1], (j + 1) / m)]; if (!lineNear((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2.2)) for (const [c, d] of clearPath(a, b, k === 'hedge' ? .65 : .14)) for (const [e, f] of gaps(c, d)) if (openSide(e, f)) roughGrass(e, f); else old(k, e, f); } } }
  gardenFences(put1, keep); return n;
}
const openSide = (a, b) => { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; if (z > -334 || z < -730 || x > -495 || x < -575) return false; const n = nearRoad(x, z, 14, r => r.name === 'Lowe Hill Road'); return !!n && x < lerp(n.s.ax, n.s.bx, n.t); }; // the field side of Lowe Hill Road is long grass and cow parsley in the photographs, not a hedge
function roughGrass(a, b) { hedgeCards(a, b, .62, .8, '#66742f', '#c3c27c'); leafM.strip(a, b, .7, 0, .5, col('#77853a'), 7, 0, 0); }
function schoolGate() { // the entrance sign and white rail beside the school drive
  const x = -541.5, z = -388.5, n = [-.55, .835], a = Math.atan2(-n[0], n[1]), t = [n[1], -n[0]]; if (buildingAt(x, z) || onRoad(x, z, .3)) return; M.at(x, z);
  for (const s of [-.8, .8]) M.box(x + t[0] * s, z + t[1] * s, 0, .045, .045, 0, 2.5, col('#6b7075'), 7, 0, 1); M.box(x + n[0] * .08, z + n[1] * .08, Math.atan2(t[1], t[0]), 1.15, .025, 1.15, 2.5, col('#dfe9f2'), 7, 0, 1);
  const B = sign('School entrance', '#1c3f73', '#dfe9f2'), C = sign('Sports centre', '#1c3f73', '#dfe9f2'); board(B, x + n[0] * .12, 2.1, z + n[1] * .12, n[0], n[1], 2.1, .36); board(C, x + n[0] * .12, 1.55, z + n[1] * .12, n[0], n[1], 2.1, .36);
  for (let i = -3; i < 3; i++) { const p = [x + t[0] * i * 1.6 - n[0] * .5, z + t[1] * i * 1.6 - n[1] * .5], q = [p[0] + t[0] * 1.6, p[1] + t[1] * 1.6]; if (onRoad(...p, .2) || onRoad(...q, .2)) continue; for (const y of [.45, .85]) M.strip(p, q, .025, y, y + .06, col('#eceae4'), 7, 0, 1); M.box(p[0], p[1], 0, .04, .04, 0, 1, col('#eceae4'), 7, 0, 1); }
}
function gardenFences(put1, keep) { // panel fences are thinner than the survey can see, so back gardens without a measured edge get the usual one, halfway to next door
  const all = []; const seen = new Set(); for (const l of PLOTS.m.values()) for (const t of l) if (!seen.has(t)) { seen.add(t); all.push(t); }
  for (const t of all) {
    const home = buildingAt(...t.at(t.L / 2, -.6)); if (!home || inside(...t.at(0, 0), -4)) continue; const hit = (u, o) => { const [x, z] = t.at(u, o); return buildingAt(x, z); };
    let D = 1; while (D < 22 && hit(t.L / 2, -D) === home) D += .5; if (D >= 22) continue; let G = 0, far = null; while (G < 30) { const [x, z] = t.at(t.L / 2, -D - G - .5); far = buildingAt(x, z); if (far && far.k !== 5) break; if (onRoad(x, z, 1) || inWater(x, z)) { far = null; break; } far = null; G += .5; } const B = far ? G / 2 : Math.min(G - .6, 11); if (B < 3.5) continue;
    const e = []; for (const s of [-1, 1]) { const u0 = s < 0 ? 0 : t.L; let g = 0; while (g < 9) { const q = hit(u0 + s * (g + .3), -D / 2); if (q && q !== home && q.k !== 5) break; g += .4; } e.push(u0 + s * (g >= 9 ? 1.3 : g / 2)); }
    const run = (a, b) => { // look at the whole length first, then put up each clear stretch as one fence
      const p = t.at(...a), q = t.at(...b), L = hyp(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / 1.2)), pt = k => [lerp(p[0], q[0], k / m), lerp(p[1], q[1], k / m)], out = []; let from = null;
      for (let i = 0; i <= m; i++) { let ok = i < m; if (ok) { const [x, z] = pt(i + .5); ok = !buildingAt(x, z) && !onRoad(x, z, 1) && !keep(x, z); if (ok) solidG.near(x, z, 2, s => { if (ok && s.t !== 'b' && segDist(x, z, s) < 1.3 && Math.abs((s.bx - s.ax) * (q[0] - p[0]) + (s.bz - s.az) * (q[1] - p[1])) > .6 * hyp(s.bx - s.ax, s.bz - s.az) * L) ok = false; }); } if (ok && from === null) from = i; if (!ok && from !== null) { if (i - from > 1) out.push([pt(from), pt(i)]); from = null; } }
      for (const [P, Q] of out) put1(2, P, Q, t.hb > .5 ? 1.7 : 1.45, false); };
    run([e[0], -D], [e[0], -D - B]); run([e[1], -D], [e[1], -D - B]); run([e[0], -D - B], [e[1], -D - B]);
  }
}
