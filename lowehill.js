// Lowe Hill Road (south end) and Lowe Hill Gardens, matched to dated photographs (2014, 2019, 2023): grass verges by the kerb with the pavement behind,
// clipped hedges, panel fences with concrete posts, the red sandstone wall by the safehouse, the old brick wall under the trees, and the green garage doors.
// Which house has which kind of front is a sensible guess, except where a photograph shows it. Loaded after streets.js.
const verged = r => MAP2 && !!r && (r.name === 'Lowe Hill Road' || r.name === 'Lowe Hill Gardens');
const LHHARD = [[[-498.5, -47.2], [-491.4, -47.6], [-491.4, -52.1], [-498.9, -52.1]], [[-499, -54.8], [-491.3, -55], [-491.3, -56.5], [-499, -56.6]], [[-420.4, -170], [-417, -170.2], [-412.9, -143.8], [-418.4, -143.8]]], byGarages = (x, z) => x > -423 && x < -410 && z > -171.5 && z < -142.8; // the safehouse drive and path, and the garage forecourt
const VERGES = new Grid(12); // the grass strips, so blades grow on them
function vergeAt(x, z) { if (x > -400 || x < -560 || z > -20 || z < -350) return 0; let y = 0; VERGES.near(x, z, .1, v => { if (!y && segDist(x, z, v) < v.hw) y = v.y; }); return y; }
const vergeH = o => Math.max(.032, KERB * clamp(1 - (o - .9) / 1.6, 0, 1) + .015);

// the survey's rough outline of the garden wall by the safehouse gives way to the photographed one
if (MAP2 && !OFF) KEEPOUT.push([-495.5, -34, 6], [-496, -45, 5.5], [-495, -54, 5.5]);

function stations(p, step = .5) { // even steps along a line, each with its direction
  const o = []; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = hyp(b[0] - a[0], b[1] - a[1]); if (L < .05) continue; const n = Math.max(1, Math.round(L / step)); for (let j = 0; j < n; j++) o.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n), (b[0] - a[0]) / L, (b[1] - a[1]) / L]); }
  const e = o[o.length - 1], q = p[p.length - 1]; o.push([q[0], q[1], e[2], e[3]]); return o.map((s, i) => { const a = o[Math.max(0, i - 3)], b = o[Math.min(o.length - 1, i + 3)], x = a[2] + s[2] + b[2], z = a[3] + s[3] + b[3], l = hyp(x, z) || 1; return [s[0], s[1], x / l, z / l]; });
}
function stoneWall(pts, h) { // big squared blocks of red sandstone
  const q = rng(Math.floor(pts[0][0] * -31)), T0 = ['#94705f', '#876253', '#9f7b69', '#805d50', '#977463', '#8c6a5d'], R0 = Math.round(h / .31), ch = h / R0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = hyp(b[0] - a[0], b[1] - a[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]), at = u => [lerp(a[0], b[0], u / L), lerp(a[1], b[1], u / L)]; rbox(...at(L / 2), an, L / 2, .15, -.1, h - .02, '#b89f8c', SM); addSeg(solidG, a, b, { h, t: 'w', w: .18 });
    for (let r = 0; r < R0; r++) { let u = 0; while (u < L - .02) { let w = .42 + q() * .6; if (u + w > L - .25) w = L - u; rbox(...at(u + w / 2), an, w / 2 - .012, .165 + q() * .025, r * ch + .012, (r + 1) * ch - .006, T0[q() * 6 | 0], RC_); u += w; } } }
}
function panelFence(a, b, h, q) { // timber panels between concrete posts, over a concrete board
  const L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.85)), an = Math.atan2(b[1] - a[1], b[0] - a[0]), at = u => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], C = ['#7c5c49', '#776250', '#82624c', '#7b6a59'][q * 4 | 0], w = L / n / 2, d = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L];
  addSeg(solidG, a, b, { h, t: 'f', w: .06 }); for (let i = 0; i <= n; i++) rbox(...at(i / n), an, .05, .055, 0, h + .06, '#c4bfb2', SM);
  for (let i = 0; i < n; i++) { const m = at((i + .5) / n); rbox(...m, an, w - .05, .025, 0, .28, '#b3ada0', SM); rbox(...m, an, w - .05, .018, .28, h, C, NO); rbox(...m, an, w - .05, .03, h - .04, h, C, NO, RF);
    for (let j = 1; j < 12; j++) { const c = at((i + j / 12) / n); for (const s of [-1, 1]) { const x = c[0] + d[0] * .021 * s, z = c[1] + d[1] * .021 * s, e = [(b[0] - a[0]) / L * .008, (b[1] - a[1]) / L * .008]; face3(RF, [[x - e[0], .3, z - e[1]], [x + e[0], .3, z + e[1]], [x + e[0], h - .05, z + e[1]], [x - e[0], h - .05, z - e[1]]], [d[0] * s, 0, d[1] * s], [[0, 0], [1, 0], [1, 1], [0, 1]], C, NO, 99, .55); } } }
}

function loweFronts() {
  const all = [RB, RF, RG, RT], keep = all.map(s => s.b), CH = {}, use = (x, z) => { const k = Math.round(x / 70) + ',' + Math.round(z / 70); const c = CH[k] ||= { x: Math.round(x / 70) * 70, z: Math.round(z / 70) * 70, far: 330, b: all.map(() => ({})) }; all.forEach((o, i) => { o.b = c.b[i]; }); };
  const lv0 = LV; if (HILLS) LV = 'near'; const GR = '#59673d', TAR = '#5c5b5a', fronts = [];
  const strip = (a, b, na, nb, o0, o1, C, l) => { const cut = [o0[0], ...[.9, 2.5].filter(v => v > Math.max(o0[0], o0[1]) + .05 && v < Math.min(o1[0], o1[1]) - .05), o1[0]], m = cut.length - 1, P = (p, n, o) => [p[0] + n[0] * o, vergeH(o), p[1] + n[1] * o]; for (let i = 0; i < m; i++) { const A0 = cut[i], A1 = cut[i + 1], B0 = i ? A0 : o0[1], B1 = i === m - 1 ? o1[1] : A1; face3(RB, [P(a, na, A0), P(b, nb, B0), P(b, nb, B1), P(a, na, A1)], [0, 1, 0], [[a[0], a[1]], [b[0], b[1]], [b[0] + 1, b[1]], [a[0] + 1, a[1]]], C, l); } };
  const other = (x, z, r, m) => { let h = false; roadG.near(x, z, 8, s => { if (!h && s.r !== r && s.r.c < 6 && segDist(x, z, s) < s.hw + m) h = true; }); return h; }, dropAt = (x, z, w) => { let h = false; DROPS.near(x, z, w, d => { if (hyp(d.x - x, d.z - z) < w) h = true; }); return h; };
  const gate = (x, z) => { let h = false; PLOTS.near(x, z, 1, t => { if (h) return; const a = t.at(0, 0), X = x - a[0], Z = z - a[1], u = X * t.d[0] + Z * t.d[1], o = X * t.n[0] + Z * t.n[1]; if (o > -.2 && o < t.reach + 1.6 && Math.abs(u - t.du) < .72 || t.drive && o > -.2 && o < t.drive[1] + 1.6 && Math.abs(u - t.drive[0]) < 1.6) h = true; }); return h; };
  const owner = (x, z) => { let b = null, d = 17; buildG.near(x, z, 17, q => { if (q.k === 5) return; const D = hyp(q.x - x, q.z - z); if (D < d) { d = D; b = q; } }); return b; };

  const lay = (r, g) => { // one side of one road
    const lhr = r.name === 'Lowe Hill Road', hw = r.w ? Math.min(...r.w) : HW[r.c], S = stations(r.p), east = lhr && g < 0; let foot = null; if (east) foot = roads.find(q => q.c === 6 && q.p.some(p => hyp(p[0] + 504.9, p[1] + 131.6) < .3));
    const X = S.map(s => { const n = [s[3] * g, -s[2] * g]; let c = lhr ? 2.6 : 1.85, w = lhr ? .9 : .9; if (foot) { let d = 99; for (let o = .8; o < 14; o += .1) { const e = segsDist(foot.p, s[0] + n[0] * (hw + o), s[1] + n[1] * (hw + o)); if (e < d - 1e-6) { d = e; c = o; } } if (d > .8) c = 2.5; } const at = o => [s[0] + n[0] * (hw + o), s[1] + n[1] * (hw + o)], q = at(1.4);
      const bend = o => { const p = at(o); let h = false; roadG.near(p[0], p[1], 8, k => { if (k.r === r && segDist(p[0], p[1], k) < k.hw + o - .35) h = true; }); return h; };
      return { at, n, c, w, z: s[1], x: s[0], off: s[1] < -338 || lhr && s[1] > -36 || other(...at(.6), r, .9) || other(...q, r, 1) || bend(.6), gap: dropAt(...at(2.1), 2.1) || lhr && !east && other(...at(3), r, .6) || byGarages(...at(3)) }; });
    const wS = lhr && !east; // the west side of Lowe Hill Road has no pavement, only a broad verge under the trees
    for (let i = 0; i + 1 < X.length; i++) { const a = X[i], b = X[i + 1]; if (a.off || b.off) continue; use(a.x, a.z); const A = a.at(0), B = b.at(0), e0 = wS ? 2.55 : a.c - a.w, e1 = wS ? 2.55 : b.c - b.w, gap = a.gap || b.gap;
      strip(A, B, a.n, b.n, [.14, .14], [e0, e1], gap ? TAR : GR, gap ? AS : NO); if (!wS) strip(A, B, a.n, b.n, [e0, e1], [a.c + a.w, b.c + b.w], TAR, AS);
      if (!gap) { const m0 = a.at((.14 + e0) / 2), m1 = b.at((.14 + e1) / 2); VERGES.add(Math.min(m0[0], m1[0]) - 2, Math.min(m0[1], m1[1]) - 2, Math.max(m0[0], m1[0]) + 2, Math.max(m0[1], m1[1]) + 2, { ax: m0[0], az: m0[1], bx: m1[0], bz: m1[1], hw: (e0 - .14) / 2 - .05, y: vergeH((.14 + e0) / 2) - .01 }); } }
    // what stands along the front of each garden
    let run = null; const close = () => { if (run && run.p.length > 2) fronts.push(run); run = null; };
    for (const s of X) { const o = wS ? 2.95 : s.c + s.w + .18, p = s.at(o); if (s.off || lhr && s.z > (wS ? -46 : -61.5) || wS && s.z < -207 || buildingAt(...p) || buildingAt(...s.at(o + .5)) || other(...p, r, .5) || byGarages(...p) || !wS && gate(...p)) { close(); continue; } const b = wS ? null : owner(...s.at(o + 6)), k = wS ? 'wall' : b ? b.i : 'none'; if (run && run.k !== k) { run.p.push(p); close(); } run ||= { k, b, lhr, wS, n: s.n, p: [] }; run.p.push(p); } close();
  };
  const segsDist = (p, x, z) => { let d = 1e9; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; if (Math.min(a[1], b[1]) - 12 > z || Math.max(a[1], b[1]) + 12 < z) continue; d = Math.min(d, segDist(x, z, { ax: a[0], az: a[1], bx: b[0], bz: b[1] })); } return d; };
  for (const r of roads) if (verged(r) && r.p.some(p => p[1] > -336)) { lay(r, 1); lay(r, -1); }

  // the survey's own version of the same front walls and hedges steps aside
  const near = new Grid(12); for (const f of fronts) for (const p of f.p) near.add(p[0], p[1], p[0], p[1], { x: p[0], z: p[1], n: f.n }); for (let i = LINES.length - 6; i >= 0; i -= 6) { const ax = LINES[i] / 10, az = LINES[i + 1] / 10, bx = LINES[i + 2] / 10, bz = LINES[i + 3] / 10, x = (ax + bx) / 2, z = (az + bz) / 2; if (x > -400 || x < -560 || z > -20 || z < -345) continue; const L = hyp(bx - ax, bz - az) || 1; let hit = false; near.near(x, z, 2.6, q => { if (!hit && hyp(q.x - x, q.z - z) < 2.6 && Math.abs(q.n[0] * (bx - ax) + q.n[1] * (bz - az)) / L < .5) hit = true; }); if (hit) LINES.splice(i, 6); }

  const thin = p => { const o = [p[0]]; for (let i = 6; i < p.length - 3; i += 6) o.push(p[i]); o.push(p[p.length - 1]); return o; }, push = (p, n, d) => p.map(q => [q[0] + n[0] * d, q[1] + n[1] * d]);
  for (const f of fronts) {
    const p = thin(f.p), h = f.b ? f.b.hs * 7.31 % 1 : .5, each = fn => { for (let i = 1; i < p.length; i++) { use(...p[i]); fn(p[i - 1], p[i], i); } };
    if (f.wS) { each((a, b, i) => { lowWall([a, b], 1.6, i % 3 ? '#8a5142' : '#93594a', BR, '#8b7a68', SM); if (a[1] < -95 && i % 5 < 3) hedgeCards(a, b, 1.62, .24, '#2f4a20', '#5f7f38'); }); continue; }
    const hedgeH = f.lhr ? h < .45 ? 1.15 : 0 : h < .4 ? 1.55 : h > .74 && h < .87 ? 1.1 : 0; if (f.k === 'none') { if (!f.lhr) { const q = push(p, f.n, .4); for (let i = 1; i < q.length; i++) hedge(q[i - 1], q[i], 1.35, .4); } continue; } // open fields behind
    if (hedgeH) { const w = f.lhr ? .32 : .42, q = push(p, f.n, w); for (let i = 1; i < q.length; i++) hedge(q[i - 1], q[i], hedgeH, w); }
    else if (f.lhr ? h < .62 : h < .74) each((a, b) => panelFence(a, b, 1.2, h * 13 % 1));
    else if (f.lhr && h < .84) each((a, b) => lowWall([a, b], .72, '#8f5141', BR, '#a39a8c', SM));
  }

  // the safehouse, first on the right: sandstone wall with a clipped hedge above it, a brick-paved drive and a flagged path
  use(-496, -48); const wa = [[-489.9, -20.6], [-492.8, -26.3], [-495.2, -31], [-496.7, -39.3], [-497.6, -46.8]], wb = [[-498.4, -52.3], [-498.35, -54.6]], wc = [[-498.35, -56.8], [-498.8, -60.3]];
  for (const w of [wa, wb, wc]) { const r = []; let c = [w[0]]; for (let i = 1; i < w.length; i++) for (let j = 1; j <= 8; j++) { const q = [lerp(w[i - 1][0], w[i][0], j / 8), lerp(w[i - 1][1], w[i][1], j / 8)]; if (w === wa && (other(...q, null, .3) || buildingAt(...q))) { if (c.length > 1) r.push(c); c = []; } else if (!c.length || j === 8 || j === 1) c.push(q); } if (c.length > 1) r.push(c); for (const q of r) { stoneWall(q, .95); for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], L = hyp(b[0] - a[0], b[1] - a[1]); if (L < .6) continue; const n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], g = n[0] > 0 ? 1 : -1; hedge([a[0] + n[0] * g * .5, a[1] + n[1] * g * .5], [b[0] + n[0] * g * .5, b[1] + n[1] * g * .5], 1.5, .27); } } }
  ground4(LHHARD[0], '#8c6f63', PV, .034); ground4(LHHARD[1], '#98938a', PV, .036);

  // the old wall turning the corner on the other side of the junction, and the red panels with white posts across the main road
  use(-515, -42); { const w = [[-526, -39.7], [-517.4, -39.4], [-513.2, -41.6], [-511.4, -46.2]].filter(p => !buildingAt(...p)); lowWall(w, 1.6, '#8a5142', BR, '#8b7a68', SM); }
  { const a = [-518.4, -27.6], b = [-508.7, -26], n = 5, an = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i <= n; i++) rbox(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), an, .06, .06, 0, 1.75, '#e2dfd6', SM); for (let i = 0; i < n; i++) rbox(lerp(a[0], b[0], (i + .5) / n), lerp(a[1], b[1], (i + .5) / n), an, .92, .025, .05, 1.65, '#7a4840', NO); addSeg(solidG, a, b, { h: 1.7, t: 'f', w: .06 }); }

  // ten green garage doors at the end of Lowe Hill Gardens
  use(-415, -157); ground4(LHHARD[2], TAR, AS, .03); { const f = new Fac([-417.3, -169.9], [-413.2, -144], 2.2, {}); FRONTL.pop(); const n = 10, d = f.L / n; for (let i = 0; i < n; i++) { const u = i * d + .22, v = (i + 1) * d - .22; f.box(u - .07, v + .07, 0, 2.08, 0, .11, '#d9d7cf', NO); f.box(u, v, .03, 2.02, .1, .15, '#40675f', NO); for (let x = u + .16; x < v - .05; x += .16) f.quad(x, x + .025, .06, 1.99, .152, '#33524c', NO, RF); f.box((u + v) / 2 - .06, (u + v) / 2 + .06, .95, 1, .15, .19, '#c9ccce', NO, RF); } }

  LV = lv0; all.forEach((o, i) => { o.b = keep[i]; }); for (const k in CH) SITES.push(CH[k]);
}
if (MAP2 && !OFF) { const bar0 = realBarriers; realBarriers = old => { loweFronts(); return bar0(old); }; const surf0 = surface; surface = (x, z) => x < -400 && x > -560 && z < -20 && z > -350 && vergeAt(x, z) ? 'grass' : x < -400 && x > -500 && z < -40 && z > -172 && LHHARD.some(p => inPoly(p, x, z)) ? 'hard' : surf0(x, z); }
