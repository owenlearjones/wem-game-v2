// St Peter's C of E Primary & Nursery School, Shrubbery Gardens. Outline and heights measured from the Environment Agency height survey (see survey.js);
// the front is matched to photographs of the building on the school's own website. The back, the courtyard and the playground are estimated. Loaded after lowehill.js.
const SCHB = '#7b4b40', SCHB2 = '#5d3f39', SCHD = '#96584a', SCHS = '#bda98a', SCHBL = '#34507c';
const SCHPAVE = [[[-24, -5.6], [-24, .4], [23, .4], [23, -3.7]], [[-13.3, 10.4], [-13.3, 32], [12.3, 32], [12.3, 10.4]], [[-13.3, 32], [-13.3, 49], [-10, 49], [-10, 32]], [[6.5, 32], [6.5, 45.6], [12.3, 45.6], [12.3, 32]], [[-37, 45], [-37, 60], [-12, 60], [-12, 45]], [[21.3, 24], [21.3, 52], [29, 52], [29, 24]]];
if (MAP2 && !OFF) {
  const R = (s0, t0, s1, t1, w, p, H, a = 0, b = 0) => [...SCHP(s0, t0), ...SCHP(s1, t1), w, p, H, a, b], F0 = { lv: 1, st: 0, c: SCHB2, sl: 1, ch: 0, wt: 0, nosign: 1, hip: 0 };
  [null, null, null, { H: 3.1, pit: .51, rg: [R(3.7, 49.9, 20.8, 49.9, 4.3, .51, 3.1)] }, { H: 3.4, pit: .5, rg: [R(-10.5, 36.8, 6.5, 36.8, 4.75, .5, 3.4)] }, { H: 3.1, flat: 1, sl: 0 }, { H: 4.1, pit: .74, rg: [R(-11.3, 56.5, 3.7, 56.5, 7.5, .74, 4.1, 1, 1)] }, { H: 4.4, pit: .57, rg: [R(-31.2, 33.7, -31.2, 44.3, 5.75, .55, 4.4, 1, 1)] }].forEach((f, i) => { if (f) FACTS[SCHOOL + i] = { ...F0, ...f }; });
  SITES.push({ x: 272, z: -343, make: schoolFront });
  const box = SCHPAVE.map(q => q.map(p => SCHP(...p))), surf0 = surface; surface = (x, z) => x > 200 && x < 290 && z > -385 && z < -305 && (box.some(p => inPoly(p, x, z)) || inPoly(SCHAPRON, x, z)) ? 'hard' : surf0(x, z);
}
// between the railings and the kerb, where the road bends away
const SCHAPRON = [SCHP(-24, -5.6), SCHP(23, -3.7), [285.2, -330], [284.3, -337], [284.1, -340], [284.7, -343.6], [286.2, -346.4], [288.2, -348.6], [289.4, -350], [287.6, -353.6], [285.5, -357], [283.6, -360], [282, -366]];

function schoolFront() {
  const P = SCHP, H = 7.4, C = SCHB, RD = SCHD, S = SCHS, W = '#eceae4', RG0 = (s0, t0, s1, t1, w, p, h, a = 0, b = 0) => [...P(s0, t0), ...P(s1, t1), w, p, h, a, b], base = { st: 0, sl: 1, nosign: 1, c: SCHB2 };
  SEC[SCHOOL] = { F: { ...base, lv: 2, H, pit: .65, hip: 1, rg: [RG0(-15.4, 5.2, 14.2, 5.2, 5.2, .65, H, 1, 1)] }, C: SCHB2, s: BR };
  SEC[SCHOOL + 1] = { F: { ...base, lv: 1, H: 3.6, pit: .72, rg: [RG0(-17.8, .85, -17.8, 43.6, 4.5, .72, 3.6)] }, C: SCHB2, s: BR };
  SEC[SCHOOL + 2] = { F: { ...base, lv: 1, H: 3.6, pit: .72, rg: [RG0(16.8, .85, 16.8, 45.6, 4.5, .72, 3.6)] }, C: SCHB2, s: BR };
  // the long two-storey front: eleven pairs of tall white windows, red brick edging, buff stone bands and an arched doorway at each end
  const f = new Fac(P(14.2, 0), P(-15.4, 0), H, { C, s: BR, rv: RD }), L = f.L, st = (L - 2.7) / 10, K = { l: 'n', s: 0, st: 'sash', px: 2, py: 2, c: W, dep: .1 };
  const pair = (F, u, y, h, w = .72) => { for (const s of [-1, 1]) { F.win(u + s * (w / 2 + .05), y, w, h, K); F.box(u + s * (w + .06) - (s < 0 ? .2 : 0), u + s * (w + .06) + (s < 0 ? 0 : .2), y, y + h, 0, .018, RD, PB); } F.box(u - .05, u + .05, y, y + h, -.02, .03, W, NO); };
  for (let i = 0; i < 11; i++) {
    const u = 1.35 + i * st; pair(f, u, 4.62, 1.95); if (i && i < 10) { pair(f, u, 1.05, 2.15); continue; }
    f.hole(f.outline(u, -.1, 1.5, 2.3, .75), 1, RD, PB); f.ring(u, 2.2, 1.5, .75, .34, .06, RD, PB); f.quad(u - .8, u + .8, -.1, 3, -1, '#5f3b33', BR); for (const s of [-1, 1]) f.box(u + s * .93 - .18, u + s * .93 + .18, 2.06, 2.26, 0, .09, S, ST);
    f.box(u - .5, u + .5, .1, 2.12, -1, -.93, '#24425f', NO); for (const s of [-1, 1]) for (const [y0, y1] of [[.25, .85], [1, 1.95]]) f.box(u + s * .24 - .17, u + s * .24 + .17, y0, y1, -.93, -.91, '#1c354e', NO, RF); f.quad(u - .5, u + .5, 2.12, 2.75, -.97, W, NO); f.glass([[u - .44, 2.2], [u + .44, 2.2], [u + .44, 2.7], [u - .44, 2.7]], -.95, 0, .9, 2.2); f.box(u + .32, u + .36, 1.0, 1.16, -.91, -.86, '#c9ccce', NO, RF);
    f.quad(u - .75, u + .75, .08, .1, -.5, '#8f897c', SM); f.box(u - 1.05, u + 1.05, 0, .1, 0, .5, '#9c9588', SM);
  }
  for (const [y0, y1, o] of [[3.32, 3.5, .05], [4.42, 4.6, .08], [6.6, 6.78, .05]]) f.box(0, L, y0, y1, 0, o, S, ST);
  { const m = L / 2; f.box(m - 1.15, m + 1.15, 3.5, 4.42, 0, .07, '#8f8470', ST); f.box(m - 1, m + 1, 3.6, 4.32, .07, .1, '#7c725f', ST, RF); } // the carved stone over the middle window
  f.low = [.55, '#5f3d36', BR]; f.wall(); f.eaves({ c: '#dfddd5' }); for (const u of [2.75, L - 2.75]) f.pipe(u, H, .1, '#23262a');
  // a gabled wing at each end, set back a little
  for (const [l, r, a] of [[P(21.3, .4), P(14.2, .4), 4.5], [P(-15.4, .4), P(-22.3, .4), 2.4]]) {
    const g = new Fac(l, r, 3.6, { C, s: BR, rv: RD }), G = g.L, y = u => 3.72 + (4.5 - Math.abs(u - a)) * .72, T0 = y(a - .5), top = [[G, y(G)], [a + .5, T0], [a + .5, T0 + .55], [a - .5, T0 + .55], [a - .5, T0], [0, y(0)]];
    for (const s of [-1, 1]) { pair(g, a + s * .95, 1.05, 1.5, .62); pair(g, a + s * .95, 3.85, 1.15, .62); } g.box(0, G, 2.68, 2.86, 0, .05, S, ST); g.box(0, G, 3.62, 3.8, 0, .06, S, ST); g.box(Math.max(0, a - 2.9), Math.min(G, a + 2.9), 5.06, 5.2, 0, .05, S, ST);
    g.wall({ top, sh: 9 }); for (const [p, q] of [[[0, y(0)], [a - .5, T0]], [[a + .5, T0], [G, y(G)]]]) g.prism([p, q, [q[0], q[1] + .14], [p[0], p[1] + .14]], -.55, .08, S, ST); g.box(a > 3 ? 0 : G - .1, a > 3 ? .1 : G, -.3, 3.72, -.5, -.01, C, BR); g.box(a - .5, a + .5, T0 - .3, T0 + .55, -.3, .02, C, BR); g.box(a - .6, a + .6, T0 + .55, T0 + .7, -.36, .1, S, ST);
    if (a > 3) { g.box(.35, 1.35, 1.35, 2.15, 0, .07, SCHBL, NO, RF); g.quad(.42, 1.28, 1.42, 2.08, .075, '#dfe6ea', NO, RF); }
  }
  // tarmac in front and behind
  for (const q of SCHPAVE) ground4(q.map(p => P(...p)), '#535457', AS, .03); flatRoof(SCHAPRON, .034, '#5b5b5d');
  const line = (a, b, w = .05, c = '#e6e4da') => { const A = P(...a), B = P(...b), k = hyp(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / k * w / 2, (B[0] - A[0]) / k * w / 2]; ground4([[A[0] + n[0], A[1] + n[1]], [B[0] + n[0], B[1] + n[1]], [B[0] - n[0], B[1] - n[1]], [A[0] - n[0], A[1] - n[1]]], c, NO, .042); };
  for (const [a, b] of [[[-35, 46.5], [-14, 46.5]], [[-14, 46.5], [-14, 58.5]], [[-14, 58.5], [-35, 58.5]], [[-35, 58.5], [-35, 46.5]], [[-28, 46.5], [-28, 58.5]], [[-21, 46.5], [-21, 58.5]]]) line(a, b);
  ['#d8b33a', '#c8553d', '#3f7fb5', '#5c9a4f', '#d8b33a', '#c8553d'].forEach((c, i) => ground4([[23, 30 + i * .9], [23.8, 30 + i * .9], [23.8, 30.8 + i * .9], [23, 30.8 + i * .9]].map(p => P(...p)), c, NO, .042)); // hopscotch
  // blue bow-topped railings on a low wall, with a way in opposite each door
  const ra = P(-24, -5.6), rb = P(23, -3.7), RL = hyp(rb[0] - ra[0], rb[1] - ra[1]), rd = [(rb[0] - ra[0]) / RL, (rb[1] - ra[1]) / RL], at = v => [ra[0] + rd[0] * v, ra[1] + rd[1] * v], ga = 24 - 14.05, gb = 24 + 12.85, an = Math.atan2(rd[1], rd[0]), seg = (a, b) => {
    const p = at(a), q = at(b); rbox((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, an, (b - a) / 2, .15, -.1, .26, '#8b7f70', ST); addSeg(solidG, p, q, { h: 1.45, t: 'w', w: .14 });
    for (const y of [.4, 1.22]) rcyl([p[0], y, p[1]], [q[0], y, q[1]], .016, .016, SCHBL, 4); const n = Math.round((b - a) / .24), d = (b - a) / n;
    for (let i = 0; i < n; i++) { const A = at(a + i * d + .03), B = at(a + i * d + .15), m = at(a + i * d + .09); for (const e of [A, B]) rcyl([e[0], .26, e[1]], [e[0], 1.36, e[1]], .009, .009, SCHBL, 3); rcyl([A[0], 1.36, A[1]], [m[0], 1.44, m[1]], .009, .009, SCHBL, 3); rcyl([m[0], 1.44, m[1]], [B[0], 1.36, B[1]], .009, .009, SCHBL, 3); }
    for (let v = a; v <= b + .01; v += (b - a) / Math.max(1, Math.round((b - a) / 2.7))) rbox(...at(v), an, .035, .035, 0, 1.5, SCHBL, NO); };
  seg(0, ga - 1); seg(ga + 1, gb - 1.1); seg(gb + 1.1, RL);
  // the arched sign over the main way in
  { const s = new Fac(at(gb + 1.1), at(gb - 1.1), 3, {}), Z = s.L; FRONTL.pop(); for (const u of [0, Z]) s.box(u - .045, u + .045, 0, 2.75, -.045, .045, SCHBL, NO); const y = u => 2.62 + .3 * (1 - (2 * u / Z - 1) ** 2), n = 12, bow = (o0, o1, c, m, t = 0) => { for (let i = 0; i < n; i++) { const a = i / n * Z, b = (i + 1) / n * Z; s.prism([[a, y(a) + m], [b, y(b) + m], [b, y(b) + .62 - m + t], [a, y(a) + .62 - m + t]], o0, o1, c, NO); } };
    bow(-.03, .03, SCHBL, 0); bow(-.04, .04, '#eef2f4', .035); s.text("St Peter's CE Primary & Nursery School", Z / 2, 3.24, .15, .045, '#1f3f78', SERIF, Z - .35); s.text('Main Entrance', Z / 2, 3.02, .17, .045, '#1f3f78', SERIF, Z - .9); }
  // the metal guard rail at the kerb
  { const g = [[284.9, -343.9], [286.5, -346.7], [288.1, -348.6], [288.9, -350.1], [287.4, -352.9], [285.7, -355.6]], c = '#a9aeb0'; for (let i = 1; i < g.length; i++) { const p = g[i - 1], q = g[i], k = hyp(q[0] - p[0], q[1] - p[1]), m = Math.round(k / .12); for (const y of [.12, 1.02]) rcyl([p[0], y, p[1]], [q[0], y, q[1]], .022, .022, c, 4); for (let j = 0; j <= m; j++) { const x = lerp(p[0], q[0], j / m), z = lerp(p[1], q[1], j / m); rcyl([x, j ? .12 : 0, z], [x, 1.02, z], j ? .007 : .024, j ? .007 : .024, c, j ? 3 : 5); } addSeg(solidG, p, q, { h: 1, t: 'w', w: .06 }); } }
}
