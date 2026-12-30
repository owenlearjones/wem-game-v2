'use strict';
// Real hills (trial). Only on when ?hills is in the address; without it nothing here changes the game.
// The game itself still runs on a flat map. Every point is raised to the surveyed ground height at the last moment, as it is drawn.
// Heights: Environment Agency bare-ground LiDAR, 2 m grid, metres above or below the ground at the map's centre. Buildings are kept level, each on its own plinth.
const HILLS = /[?&]hills\b/.test(location.search), HM = { x: -1380, z: -1270, s: 2, w: 1414, h: 1282, far: 900, a: null, tex: null, base: 0 };
let LV = null; // what the shapes now being built stand on: null = the ground, a number = a level floor, 'near' = the closest building, if there is one
function gndH(x, z) { // ground height, matching the graphics chip's own sum in HGL
  const A = HM.a; if (!A) return 0; const u = (x - HM.x) / HM.s, v = (z - HM.z) / HM.s, a = Math.min(HM.w - 1, Math.max(0, u)), b = Math.min(HM.h - 1, Math.max(0, v)), i = Math.min(HM.w - 2, a | 0), j = Math.min(HM.h - 2, b | 0), s = a - i, t = b - j, k = j * HM.w + i;
  let h = (A[k] * (1 - s) + A[k + 1] * s) * (1 - t) + (A[k + HM.w] * (1 - s) + A[k + HM.w + 1] * s) * t; if (a !== u || b !== v) { const d = Math.min(1, Math.hypot(u - a, v - b) * HM.s / HM.far); h *= 1 - d * d * (3 - 2 * d); } return h; // beyond the map the land eases down to level
}
const HGL = HILLS ? `uniform highp sampler2D uHM;float HG(vec2 p){vec2 lo=vec2(${HM.x}.,${HM.z}.),q=clamp((p-lo)/${HM.s}.,vec2(0.),vec2(${HM.w - 1}.,${HM.h - 1}.));float d=length((p-lo)/${HM.s}.-q)*${HM.s}.;return textureLod(uHM,(q+.5)/vec2(${HM.w}.,${HM.h}.),0.).r*(1.-smoothstep(0.,${HM.far}.,d));}vec4 HW(vec4 w){w.y+=HG(w.xz);return w;}
//DECKS
#ifdef DECK
#define HY HD
#else
#define HY HG
#endif
` : 'vec4 HW(vec4 w){return w;}\n', HU = {};
if (HILLS) {
  const C = THREE.ShaderChunk; C.common += '\n' + HGL;
  C.project_vertex += '\n{vec4 hw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nhw=instanceMatrix*hw;\n#endif\nhw=modelMatrix*hw;mvPosition+=viewMatrix[1]*HY(hw.xz);gl_Position=projectionMatrix*mvPosition;}\n';
  const w = 'worldPosition = modelMatrix * worldPosition;'; if (!C.worldpos_vertex.includes(w)) console.warn('Hills: shadow step not matched'); C.worldpos_vertex = C.worldpos_vertex.replace(w, w + 'worldPosition.y+=HY(worldPosition.xz);');
  const sp = new THREE.Sphere(); THREE.Frustum.prototype.intersectsObject = function (o) { // is it in view, once raised?
    let s; if (o.boundingSphere !== undefined) { if (o.boundingSphere === null) o.computeBoundingSphere(); s = o.boundingSphere; } else { if (o.geometry.boundingSphere === null) o.geometry.computeBoundingSphere(); s = o.geometry.boundingSphere; }
    sp.copy(s).applyMatrix4(o.matrixWorld); const c = sp.center, r = sp.radius; if (!(r < 2000)) return true; let k = o.userData.hk; if (!k || Math.abs(k[0] - c.x) + Math.abs(k[1] - c.z) > .5 || Math.abs(k[2] - r) > .5) { const m = gndH(c.x, c.z); let e = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) e = Math.max(e, Math.abs(gndH(c.x + i * r / 2, c.z + j * r / 2) - m)); k = o.userData.hk = [c.x, c.z, r, m, e + .5]; }
    c.y += k[3]; sp.radius += k[4]; return this.intersectsSphere(sp);
  };
}
async function loadHills() {
  if (!HILLS) return; const im = await createImageBitmap(await (await fetch('hills.png?v=66')).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = document.createElement('canvas'); c.width = HM.w; c.height = HM.h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); im.close();
  const d = g.getImageData(0, 0, HM.w, HM.h).data, n = HM.w * HM.h, A = new Float32Array(n); for (let i = 0; i < n; i++) A[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 200; c.width = 0; HM.a = A; HM.base = 0; const mid = gndH(0, 0); HM.base = 70 + mid; for (let i = 0; i < n; i++) A[i] -= mid;
  bridges(); const f1 = v => v.toFixed(3); // decks: where the railway crosses over a road, trains ride the bridge, not the ground below
  THREE.ShaderChunk.common = THREE.ShaderChunk.common.replace('//DECKS', `float HD(vec2 p){float h=HG(p);${HM.decks.map(d => `{vec2 a=vec2(${f1(d.a[0])},${f1(d.a[1])}),d=vec2(${f1(d.b[0] - d.a[0])},${f1(d.b[1] - d.a[1])});float t=dot(p-a,d)/dot(d,d);if(t>0.&&t<1.&&length(p-a-d*t)<2.)h=mix(${f1(d.ha)},${f1(d.hb)},t);}`).join('')}return h;}`);
  const F = new Uint16Array(n); for (let i = 0; i < n; i++) { F[i] = THREE.DataUtils.toHalfFloat(A[i]); A[i] = THREE.DataUtils.fromHalfFloat(F[i]); }
  const t = HM.tex = new THREE.DataTexture(F, HM.w, HM.h, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; t.clone = () => t; HU.uHM = { value: t }; for (const k in THREE.ShaderLib) THREE.ShaderLib[k].uniforms.uHM = HU.uHM;
}
function bridges() { // the survey strips bridges out, so wherever a road or railway drops into a sudden notch, carry it level across
  const A = HM.a, O = A.slice(), at0 = (x, z) => { HM.a = O; const h = gndH(x, z); HM.a = A; return h; }; HM.bridges = []; HM.decks = [];
  const carry = (p, hw, reach, dip, rail) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) continue; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
    for (let s = 0; s <= L; s += 1) { const x = a[0] + dx * s, z = a[1] + dz * s; let wet = !!rail; waterG.near(x, z, 30, w => { if (!wet && segDist(x, z, w) < 30 + w.hw) wet = true; }); if (!wet) continue; const h = at0(x, z); let f = -1e9, g = -1e9, sf = 1, sg = 1; for (let k = 2; k <= reach; k += 2) { const u = at0(x + dx * k, z + dz * k), v = at0(x - dx * k, z - dz * k); if (u > f + .05) { f = u; sf = k; } if (v > g + .05) { g = v; sg = k; } } const y = g + (f - g) * sg / (sf + sg); if (Math.min(f, g) - h < .15 || y - h < dip * .3) continue; let deep = 0; for (let k = -reach; k <= reach; k += 2) { const t = (k + sg) / (sf + sg); if (t > 0 && t < 1) deep = Math.max(deep, g + (f - g) * t - at0(x + dx * k, z + dz * k)); } if (deep < dip) continue;
      if (rail && deep > 2.2 && nearRoad(x, z, 16, r => r.c < 5)) { const q = { a: [x - dx * sg, z - dz * sg], b: [x + dx * sf, z + dz * sf], ha: g, hb: f, x, z, deep: y - h, r: rail }, o = HM.decks.find(e => e.r === rail && Math.hypot(e.x - x, e.z - z) < 40); if (!o) HM.decks.push(q); else if (q.deep > o.deep) Object.assign(o, q); continue; }
      if (!HM.bridges.some(q => Math.hypot(q[0] - x, q[1] - z) < 25)) HM.bridges.push([x, z]); const R = hw + 5, i0 = Math.ceil((x - R - HM.x) / HM.s), i1 = (x + R - HM.x) / HM.s, j0 = Math.ceil((z - R - HM.z) / HM.s), j1 = (z + R - HM.z) / HM.s;
      for (let c = Math.max(0, i0); c <= i1 && c < HM.w; c++) for (let r = Math.max(0, j0); r <= j1 && r < HM.h; r++) { const X = HM.x + c * HM.s - x, Z = HM.z + r * HM.s - z, al = X * dx + Z * dz, o = Math.abs(X * dz - Z * dx); if (Math.abs(al) > 1.6) continue; const k = clamp((R - o) / 3, 0, 1), n = r * HM.w + c; A[n] = Math.max(A[n], O[n] + (g + (f - g) * (sg + al) / (sf + sg) - O[n]) * k); } } } };
  rails.forEach((r, i) => carry(r, 2.6, 22, .3, i + 1)); for (const r of roads) if (r.c < 6) carry(r.p, HW[r.c], 16, .5);
}
const onDeck = (x, z, m = 9) => !!HM.decks && HM.decks.some(d => { const X = d.b[0] - d.a[0], Z = d.b[1] - d.a[1], t = ((x - d.a[0]) * X + (z - d.a[1]) * Z) / (X * X + Z * Z); return t > 0 && t < 1 && Math.hypot(x - d.a[0] - X * t, z - d.a[1] - Z * t) < m; });
function railRuns(r) { // the track, minus the lengths that are carried on a bridge
  if (!HM.decks || !HM.decks.length) return [r]; const out = []; let c = []; for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 1.5)); let near = false; for (const d of HM.decks) if (segDist(d.x, d.z, { ax: a[0], az: a[1], bx: b[0], bz: b[1] }) < 40) near = true; if (!near) { if (!c.length) c.push(a); c.push(b); continue; }
    for (let k = 0; k <= n; k++) { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; if (onDeck(p[0], p[1], 3)) { if (c.length > 1) out.push(c); c = []; } else c.push(p); } } if (c.length > 1) out.push(c); return out;
}
function railBridges() { // steel decks, with track on top and a parapet on the outer side
  const keep = LV; for (const d of HM.decks || []) { const X = d.b[0] - d.a[0], Z = d.b[1] - d.a[1], L = Math.hypot(X, Z), n = [Z / L, -X / L], an = Math.atan2(Z, X), x = (d.a[0] + d.b[0]) / 2, z = (d.a[1] + d.b[1]) / 2, o = HM.decks.find(e => e !== d && Math.hypot(e.x - d.x, e.z - d.z) < 12), g = o && (o.x - d.x) * n[0] + (o.z - d.z) * n[1] > 0 ? -1 : 1, B = (s, hw, y0, y1, C) => { M.at(x, z); M.box(x + n[0] * s, z + n[1] * s, an, L / 2, hw, y0, y1, C, 7, 0, 1); };
    LV = (d.ha + d.hb) / 2; B(0, 2.4, -1, -.02, col('#4c5a50'), 0); B(0, 2.15, -.02, .02, col('#80786e')); for (const s of [-.72, .72]) B(s, .05, .02, .12, col('#b9b3ac')); B(g * 2.35, .09, -1.15, 1.15, col('#41504a')); } LV = keep;
}
function levelOf(b) { // a building's floor sits level with the ground on its road side, unless that would bury the back too deeply
  if (b.lvl === undefined) { const n = nearRoad(b.x, b.z, 60, r => r.c < 8), r = b.r; let lo = 1e9, hi = -1e9, bd = 1e9, f = 0; const x = n ? lerp(n.s.ax, n.s.bx, n.t) : b.x, z = n ? lerp(n.s.az, n.s.bz, n.t) : b.z; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, a = gndH(p[0], p[1]), m = gndH(mx, mz), d = segDist(x, z, { ax: p[0], az: p[1], bx: q[0], bz: q[1] }) - Math.min(4, hyp(q[0] - p[0], q[1] - p[1]) * .2); lo = Math.min(lo, a, m); hi = Math.max(hi, a, m); if (d < bd) { bd = d; f = Math.max(m, (a + gndH(q[0], q[1])) / 2); } } if (!n) f = (lo + hi) / 2; b.lvl = Math.max(f, hi - .8) + .02; b.deep = b.lvl - lo; }
  return b.lvl;
}
const nearLv = new Map();
function floorAt(x, z) { // the floor level of whatever building this point is fixed to, or null for the ground
  if (!HILLS) return null; const k = Math.round(x * 2) * 100003 + Math.round(z * 2); let v = nearLv.get(k); if (v === undefined) { let bd = 1.5, o = buildingAt(x, z); if (!o) buildG.near(x, z, 2, b => { for (let i = 0; i < b.r.length; i++) { const p = b.r[i], q = b.r[(i + 1) % b.r.length], d = segDist(x, z, { ax: p[0], az: p[1], bx: q[0], bz: q[1] }); if (d < bd) { bd = d; o = b; } } }); nearLv.set(k, v = o ? levelOf(o) : null); } return v;
}
const onFloor = (lv, q) => lv === null ? q[1] : q[1] + lv - gndH(q[0], q[2]); // the drawing step adds the ground back on, leaving the piece level
function runs(a, b) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); let n = 1; for (; n < 40 && L / n > 1.5; n++) { let ok = true; for (let i = 0; i < n && ok; i++) { const h = t => gndH(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), A = h(i / n), B = h((i + 1) / n); for (const k of [.25, .5, .75]) if (Math.abs(h((i + k) / n) - A - (B - A) * k) > .06) { ok = false; break; } } if (ok) break; } return n; } // how many straight lengths a wall or hedge needs to follow the ground
function splitGround(p, c, u) { // cut the flat ground into pieces small enough to lie on the hills, in square tiles so only those in view are drawn
  const S = 330, NX = Math.ceil((HM.w - 1) * HM.s / S), NZ = Math.ceil((HM.h - 1) * HM.s / S), tiles = new Map(); let count = 0;
  const tile = (i, j) => { const k = i * 100 + j; let t = tiles.get(k); if (!t) tiles.set(k, t = { inner: i > 0 && j > 0 && i < NX && j < NZ, n: 0, cap: 9000, a: [0, 0, 0, 0].map(() => new Float32Array(9000)) }); return t; };
  const room = t => { if (t.n + 9 <= t.cap) return; t.cap = t.cap * 1.6 | 0; t.a = t.a.map(a => { const b = new Float32Array(t.cap); b.set(a); return b; }); };
  const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), need = (a, b, L, tol, min) => { if (L < min) return false; const X = b[0] - a[0], Z = b[1] - a[1], m = Math.min(60, Math.ceil(L / 3)), ha = gndH(a[0], a[1]), hb = gndH(b[0], b[1]); for (let i = 1; i < m; i++) { const t = i / m; if (Math.abs(gndH(a[0] + X * t, a[1] + Z * t) - ha - (hb - ha) * t) > tol) return true; } return false; };
  const bump = (a, b, d, L, tol, min) => L >= min * 2 && Math.abs(gndH((a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3) - (gndH(a[0], a[1]) + gndH(b[0], b[1]) + gndH(d[0], d[1])) / 3) > tol;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
  const put1 = (t, v) => { const [P, C, U, N] = t.a, n = t.n; P[n] = v[0]; P[n + 1] = v[5] === 4 ? -.4 : v[5] === 2 ? -.2 : v[5] === 1 ? -.1 : -.06; P[n + 2] = v[1]; C[n] = v[2]; C[n + 1] = v[3]; C[n + 2] = v[4]; U[n] = v[5]; U[n + 1] = v[6]; U[n + 2] = v[7]; const x = (gndH(v[0] - 2, v[1]) - gndH(v[0] + 2, v[1])) / 4, z = (gndH(v[0], v[1] - 2) - gndH(v[0], v[1] + 2)) / 4, l = Math.hypot(x, 1, z); N[n] = x / l; N[n + 1] = 1 / l; N[n + 2] = z / l; t.n += 3; };
  const cut = (g, ax, at, side) => { const o = []; for (let i = 0; i < g.length; i++) { const a = g[i], b = g[(i + 1) % g.length], x = (a[ax] - at) * side, y = (b[ax] - at) * side; if (x >= 0) o.push(a); if ((x > 0 && y < 0) || (x < 0 && y > 0)) o.push(a[1 - ax] < b[1 - ax] || (a[1 - ax] === b[1 - ax] && a[ax] < b[ax]) ? mix(a, b, x / (x - y)) : mix(b, a, y / (y - x))); } return o; };
  const lay = (T0, a0, b0, d0) => { if (a0[5] === 4 && T0.inner) return; /* the distant country lies under the town's own fields: never seen here */ const st = [[a0, b0, d0]]; while (st.length) { const [a, b, d] = st.pop(), e = len(a, b), f = len(b, d), g = len(d, a), k = a[5], tol = k === 4 ? .4 : k === 2 ? .2 : k === 1 ? .12 : .08, min = k === 4 ? 10 : k === 2 ? 6 : k === 1 ? 4 : 2; if (!need(a, b, e, tol, min) && !need(b, d, f, tol, min) && !need(d, a, g, tol, min) && !bump(a, b, d, Math.max(e, f, g), tol, min)) { room(T0); put1(T0, a); put1(T0, b); put1(T0, d); count++; } else if (e >= f && e >= g) { /* always the longest side, or thin slivers never finish */ const q = mid(a, b); st.push([a, q, d], [q, b, d]); } else if (f >= g) { const q = mid(b, d); st.push([a, b, q], [a, q, d]); } else { const q = mid(d, a); st.push([a, b, q], [q, b, d]); } } };
  const ix = (v, o, n) => Math.max(-1, Math.min(n, Math.floor((v - o) / S)));
  for (let i = 0; i < p.length; i += 9) { const v = [0, 3, 6].map(k => [p[i + k], p[i + k + 2], c[i + k], c[i + k + 1], c[i + k + 2], u[i + k], u[i + k + 1], u[i + k + 2]]), xs = v.map(q => ix(q[0], HM.x, NX)), zs = v.map(q => ix(q[1], HM.z, NZ)), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    if (x0 === x1 && z0 === z1) { lay(tile(x0 + 1, z0 + 1), ...v); continue; }
    for (let a = x0; a <= x1; a++) { let g = v; if (a > x0) g = cut(g, 0, HM.x + a * S, 1); if (a < x1) g = cut(g, 0, HM.x + (a + 1) * S, -1); if (g.length < 3) continue; for (let b = z0; b <= z1; b++) { let h = g; if (b > z0) h = cut(h, 1, HM.z + b * S, 1); if (b < z1) h = cut(h, 1, HM.z + (b + 1) * S, -1); for (let k = 1; k < h.length - 1; k++) lay(tile(a + 1, b + 1), h[0], h[k], h[k + 1]); } } }
  HM.split = [p.length / 9, count, tiles.size]; const G = new THREE.Group(); HM.tiles = []; for (const [key, t] of tiles) { const g = new THREE.BufferGeometry(); ['position', 'color', 'aG', 'normal'].forEach((k, i) => g.setAttribute(k, new THREE.BufferAttribute(t.a[i].slice(0, t.n), 3))); t.a = null; freed(g); const m = new THREE.Mesh(g, groundMat); m.receiveShadow = true; m.renderOrder = 50; G.add(m); const i = Math.floor(key / 100) - 1, j = key % 100 - 1; HM.tiles.push([m, i < 0 ? -1e5 : HM.x + i * S, j < 0 ? -1e5 : HM.z + j * S, i >= NX ? 1e5 : HM.x + (i + 1) * S, j >= NZ ? 1e5 : HM.z + (j + 1) * S]); } return G;
}
function levelRoom(G, only) { // indoor floors stay flat, whatever the ground outside does
  if (!HM.a) return; G.updateMatrixWorld(true); const c = gndH(G.position.x, G.position.z), v = new THREE.Vector3(); G.traverse(m => { if (only && m !== G) return; const p = m.geometry && m.geometry.attributes.position; if (!p) return; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); p.setY(i, p.getY(i) + c - gndH(v.x, v.z)); } p.needsUpdate = true; });
}
function hillBase() { // unseen, a little under the ground: lets a rise hide whatever is behind it
  const G = new THREE.Group(), D = 12, B = 24, X = Math.ceil((HM.w - 1) * HM.s / D), Z = Math.ceil((HM.h - 1) * HM.s / D), low = new Float32Array((X + 1) * (Z + 1)), x = i => HM.x + i * D, z = j => HM.z + j * D, mat = new THREE.MeshBasicMaterial({ colorWrite: false });
  for (let j = 0; j < Z; j++) for (let i = 0; i < X; i++) { const a = gndH(x(i), z(j)), b = gndH(x(i + 1), z(j)), c = gndH(x(i), z(j + 1)), d = gndH(x(i + 1), z(j + 1)); let e = 0; for (let v = 0; v <= 4; v++) for (let u = 0; u <= 4; u++) { const s = u / 4, t = v / 4, y = s + t <= 1 ? a + (b - a) * s + (c - a) * t : d + (c - d) * (1 - s) + (b - d) * (1 - t); e = Math.max(e, y - gndH(x(i + s), z(j + t))); } for (const k of [j * (X + 1) + i, j * (X + 1) + i + 1, (j + 1) * (X + 1) + i, (j + 1) * (X + 1) + i + 1]) low[k] = Math.max(low[k], e); }
  for (let J = 0; J < Z; J += B) for (let I = 0; I < X; I += B) { const w = Math.min(B, X - I), h = Math.min(B, Z - J), P = [], Q = []; for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) P.push(x(I + i), -.5 - low[(J + j) * (X + 1) + I + i], z(J + j)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = j * (w + 1) + i; Q.push(a, a + w + 1, a + 1, a + 1, a + w + 1, a + w + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(Q); const m = new THREE.Mesh(g, mat); m.renderOrder = 39; G.add(m); }
  return G;
}
function raised(f) { // draw with the camera, sun and headlights raised to match, then put them back
  if (!HM.a) return f(); for (const [m, a, b, d, e] of HM.tiles || []) m.renderOrder = 50 + Math.min(.9, hyp(Math.max(a - cam.position.x, 0, cam.position.x - d), Math.max(b - cam.position.z, 0, cam.position.z - e)) / 5000); // nearest square first, or the edge of the one behind shows as a thin line
  const c = cam.position, k = [c, sun.position, sun.target.position, beam.position, beam.target.position], y = k.map(v => v.y), here = gndH(c.x, c.z), up = hyp(c.x - P.x, c.z - P.z) < 30 ? Math.max(gndH(P.x, P.z), here + .3 - c.y) : here, s = gndH(k[2].x, k[2].z);
  c.y += up; k[1].y += s; k[2].y += s; k[3].y += gndH(k[3].x, k[3].z); k[4].y += gndH(k[4].x, k[4].z); try { f(); } finally { k.forEach((v, i) => { v.y = y[i]; }); }
}
