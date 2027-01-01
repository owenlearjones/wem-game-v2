// Turns the map data (window.WEM) into 3D geometry, collision grids and a road graph.
// World units are metres: x = east, z = south, y = up. The town is modelled as flat.
const T = THREE, W = window.WEM;
const [BX0, BZ0, BX1, BZ1] = W.box;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const hyp = Math.hypot;
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(1677);
function dec(a) { const o = []; let x = 0, z = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; z += a[i + 1]; o.push([x / 10, z / 10]); } return o; }
function inPoly(r, x, z) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[j], b = r[i]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
const ringArea = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s / 2; };
const col = h => new T.Color(h);

// ---------- spatial grids ----------
class Grid {
  constructor(s) { this.s = s; this.m = new Map(); this.stamp = 0; }
  add(x0, z0, x1, z1, o) { const s = this.s; for (let i = Math.floor(x0 / s); i <= Math.floor(x1 / s); i++) for (let j = Math.floor(z0 / s); j <= Math.floor(z1 / s); j++) { const k = i * 10007 + j; let l = this.m.get(k); if (!l) this.m.set(k, l = []); l.push(o); } }
  near(x, z, r, f) { const s = this.s, st = ++this.stamp; for (let i = Math.floor((x - r) / s); i <= Math.floor((x + r) / s); i++) for (let j = Math.floor((z - r) / s); j <= Math.floor((z + r) / s); j++) { const l = this.m.get(i * 10007 + j); if (l) for (const o of l) if (o._s !== st) { o._s = st; f(o); } } }
}
const solidG = new Grid(16), buildG = new Grid(24), roadG = new Grid(24), waterG = new Grid(24);
function segDist(x, z, s) { const dx = s.bx - s.ax, dz = s.bz - s.az, L = dx * dx + dz * dz || 1e-9, t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / L, 0, 1); s.at = t; return hyp(x - s.ax - dx * t, z - s.az - dz * t); }
function addSeg(g, a, b, o) { const s = Object.assign({ ax: a[0], az: a[1], bx: b[0], bz: b[1] }, o); g.add(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), s); return s; }

function solidBox(x, z, a, hw, hd, h) { // four solid sides round an upright block, turned the same way as Mesher.box
  const c = Math.cos(a), s = Math.sin(a), q = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]); for (let i = 0; i < 4; i++) addSeg(solidG, q[i], q[(i + 1) % 4], { h, t: 'k', w: .02 }); if (Math.min(hw, hd) < .3) addSeg(solidG, [(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2], [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2], { h, t: 'k', w: .02 });
}

// ---------- decoded data ----------
const HW = [3.5, 3.1, 2.7, 2.4, 1.8, 1.4, .8, 2.3]; // half widths by road class
const roads = W.r.map(([c, n, one, priv, p], i) => ({ i, c, name: n < 0 ? '' : W.n[n], one, priv, p: dec(p) }));
const buildings = W.b.map(([k, lv, r, ro], i) => ({ i, k, lv, r: dec(r), ro, h: 0, hs: i < MAPPED ? R() : i * .618 % 1 })); chipShop();
const areas = W.a.map(([k, r]) => ({ k, r: dec(r) }));
const rails = W.rail.map(dec);
for (const [w, p] of W.w) { const q = dec(p); for (let i = 1; i < q.length; i++) addSeg(waterG, q[i - 1], q[i], { hw: w / 20 }); }
for (const b of buildings) {
  let a = 1e9, c = 1e9, d = -1e9, e = -1e9, sx = 0, sz = 0;
  for (const [x, z] of b.r) { a = Math.min(a, x); d = Math.max(d, x); c = Math.min(c, z); e = Math.max(e, z); sx += x; sz += z; }
  b.x = sx / b.r.length; b.z = sz / b.r.length; b.A = Math.abs(ringArea(b.r)); b.bb = [a, c, d, e]; buildG.add(a, c, d, e, b);
}
function centreRoads() { // the map's road lines can run too close to a building; move them to the middle of the gap between the two sides
  const key = p => p[0].toFixed(2) + ',' + p[1].toFixed(2), solid = (x, z) => { let h = false; buildG.near(x, z, .1, b => { if (!h && x > b.bb[0] && x < b.bb[2] && z > b.bb[1] && z < b.bb[3] && inPoly(b.r, x, z)) h = true; }); return h; };
  const list = roads.filter(r => r.c < 4), shift = new Map(), extra = new Set(); for (const r of list) { const o = [r.p[0]]; for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 3); let tight = false; for (let s = 0; s <= n && !tight; s++) buildG.near(lerp(a[0], b[0], s / n), lerp(a[1], b[1], s / n), 5, () => { tight = true; }); if (tight) for (let s = 1; s < n; s++) { const q = [lerp(a[0], b[0], s / n), lerp(a[1], b[1], s / n)]; extra.add(q); o.push(q); } o.push(b); } r.p = o; }
  for (let pass = 0; pass < 3; pass++) { shift.clear(); for (const r of list) { const need = [4.6, 4.3, 4, 3.6][r.c]; r.p.forEach((p, i) => { const a = r.p[Math.max(0, i - 1)], b = r.p[Math.min(r.p.length - 1, i + 1)], L = hyp(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; let any = false; buildG.near(p[0], p[1], 6, () => { any = true; }); if (!any || solid(...p)) return; const cast = g => { for (let d = .2; d < 7; d += .2) if (solid(p[0] + nx * d * g, p[1] + nz * d * g)) return d; return 9; }, dr = cast(1), dl = cast(-1); if (dr >= need && dl >= need) return; const m = dl + dr < 2 * need ? (dr - dl) / 2 : Math.max(0, need - dl) - Math.max(0, need - dr), k = key(p), q = shift.get(k); if (!q || Math.abs(m) > q[2]) shift.set(k, [nx * m, nz * m, Math.abs(m)]); }); }
    for (let n = 0; n < 5; n++) for (const r of list) for (let i = 1; i < r.p.length - 1; i++) { const k = key(r.p[i]), a = shift.get(key(r.p[i - 1])), b = shift.get(key(r.p[i + 1])), q = shift.get(k); if (q && q[2]) continue; if (a || b) shift.set(k, [((a ? a[0] : 0) + (b ? b[0] : 0)) * .45, ((a ? a[1] : 0) + (b ? b[1] : 0)) * .45, 0]); }
    for (const r of roads) for (let i = 0; i < r.p.length; i++) { const q = shift.get(key(r.p[i])); if (q) { r.p[i][0] += q[0]; r.p[i][1] += q[1]; } } for (let n = 0; n < 2; n++) for (const r of list) for (let i = 1; i < r.p.length - 1; i++) if (extra.has(r.p[i])) for (const k of [0, 1]) r.p[i][k] = r.p[i][k] * .5 + (r.p[i - 1][k] + r.p[i + 1][k]) * .25; }
}
centreRoads();
for (const r of roads) for (let i = 1; i < r.p.length; i++) (r.segs ||= [])[i] = addSeg(roadG, r.p[i - 1], r.p[i], { r, hw: HW[r.c] });
const TURN = []; if (MAP2) for (const [x, z, k] of ROADX.x) if (k === 't') { const n = nearRoad(x, z, 4, r => r.c < 4); if (!n) continue; let w = 6.5; for (; w > 3; w -= .5) { let hit = false; for (let a = 0; a < 6.28; a += .4) if (buildingAt(x + Math.cos(a) * (w + 2), z + Math.sin(a) * (w + 2))) hit = true; if (!hit) break; } if (w > 3) { TURN.push([x, z, w]); addSeg(roadG, [x - .05, z], [x + .05, z], { r: n.r, hw: w }); } } // where cars turn round
const MINW = [2.7, 1.9, 1.9, 1.7], TOWN = r => r.c < 4 && paved(r);
function fitRoads() { // where a building squeezes the pavement, narrow that stretch of road so there is room to walk
  for (const r of roads) { if (!TOWN(r)) continue; const H = HW[r.c]; r.w = r.p.map(() => H); for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], L = hyp(b[0] - a[0], b[1] - a[1]); if (L < .1) continue; const nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; let d = H + 1.5; for (let s = Math.min(1, L / 2); s < L; s += 1.5) for (const g of [1, -1]) { const x = lerp(a[0], b[0], s / L), z = lerp(a[1], b[1], s / L); for (let o = 1; o < d; o += .15) if (buildingAt(x + nx * o * g, z + nz * o * g)) { d = o; break; } } const w = clamp(d - 1.45, r.one ? 1.7 : MINW[r.c], H); r.w[i - 1] = Math.min(r.w[i - 1], w); r.w[i] = Math.min(r.w[i], w); r.segs[i].hw = w; } }
}
fitRoads();
function clearPath(a, b, w) { // garden walls, fences and hedges step back behind the pavement
  const L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 2)), q = []; let moved = false; for (let i = 0; i <= n; i++) { let p = [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]; const x0 = p[0], z0 = p[1]; for (let k = 0; k < 3 && p; k++) { const r = nearRoad(p[0], p[1], 7, TOWN); if (!r) break; const need = r.s.hw + 1.8 + w; if (r.d >= need - .01) break; moved = true; const cx = lerp(r.s.ax, r.s.bx, r.t), cz = lerp(r.s.az, r.s.bz, r.t); if (r.d < r.s.hw * .7) { p = null; break; } p = [cx + (p[0] - cx) / r.d * need, cz + (p[1] - cz) / r.d * need]; } if (p && moved && (hyp(p[0] - x0, p[1] - z0) > 2.6 || (p[0] !== x0 && buildingAt(...p)))) p = null; q.push(p); }
  if (!moved) return [[a, b]]; const o = []; for (let i = 1; i <= n; i++) if (q[i - 1] && q[i]) o.push([q[i - 1], q[i]]); return o;
}
function nearRoad(x, z, r, ok) { let best = null, bd = r; roadG.near(x, z, r, s => { if (ok && !ok(s.r)) return; const d = segDist(x, z, s); if (d < bd) { bd = d; best = s; best.pt = s.at; } }); return best && { s: best, r: best.r, d: bd, t: best.pt }; }
const onRoad = (x, z, m = 0) => { let y = false; roadG.near(x, z, 6, s => { if (!y && segDist(x, z, s) < s.hw + m) y = true; }); return y; };
function buildingAt(x, z) { let h = null; buildG.near(x, z, .1, b => { if (!h && x > b.bb[0] && x < b.bb[2] && z > b.bb[1] && z < b.bb[3] && inPoly(b.r, x, z)) h = b; }); return h; }
const inWater = (x, z) => { let y = false; waterG.near(x, z, 6, s => { if (!y && segDist(x, z, s) < s.hw) y = true; }); return y && !onRoad(x, z, .5); };
const POOLS = areas.filter(a => a.k === 'water').map(a => { const X = a.r.map(p => p[0]), Z = a.r.map(p => p[1]); return { r: a.r, b: [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)] }; });
function wetAt(x, z, m = 0) { // river, stream or pond here, or within m metres. Nothing is planted where this is true
  let y = false; waterG.near(x, z, m + 6, s => { if (!y && segDist(x, z, s) < s.hw + m) y = true; }); if (y) return true;
  for (const { r, b } of POOLS) { if (x < b[0] - m || z < b[1] - m || x > b[2] + m || z > b[3] + m) continue; if (inPoly(r, x, z)) return true; for (let i = 0; m && i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; if (segDist(x, z, { ax: p[0], az: p[1], bx: q[0], bz: q[1] }) < m) return true; } } return false;
}

// ---------- road graph ----------
const nodes = [], nodeAt = new Map();
function node(p) { const k = Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10); let n = nodeAt.get(k); if (!n) { n = { i: nodes.length, x: p[0], z: p[1], adj: [], deg: 0 }; nodes.push(n); nodeAt.set(k, n); } return n; }
for (const r of roads) for (let i = 1; i < r.p.length; i++) {
  const a = node(r.p[i - 1]), b = node(r.p[i]), L = hyp(a.x - b.x, a.z - b.z); if (L < .05) continue;
  if (r.one !== -1) a.adj.push({ to: b, L, r, hw: r.segs[i].hw }); else a.adj.push({ to: b, L, r, hw: r.segs[i].hw, wrong: 1 });
  b.adj.push({ to: a, L, r, hw: r.segs[i].hw, wrong: r.one === 1 ? 1 : 0 });
}
function closestNode(x, z, ok) { let b = null, bd = 1e9; for (const n of nodes) { const d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < bd && n.adj.some(ok)) { bd = d; b = n; } } return b; }
const drivable = e => e.r.c <= 5;
function route(x0, z0, x1, z1) {
  const a = closestNode(x0, z0, drivable), b = closestNode(x1, z1, drivable), D = new Float64Array(nodes.length).fill(1e9), P = new Int32Array(nodes.length).fill(-1), H = [[0, a.i]]; D[a.i] = 0;
  const push = e => { let i = H.length; H.push(e); while (i) { const p = i - 1 >> 1; if (H[p][0] <= e[0]) break; H[i] = H[p]; i = p; } H[i] = e; };
  const pop = () => { const t = H[0], e = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= e[0]) break; H[i] = H[c]; i = c; } H[i] = e; } return t; };
  while (H.length) { const [d, i] = pop(); if (i === b.i) break; if (d > D[i]) continue; for (const e of nodes[i].adj) { if (!drivable(e)) continue; const q = d + e.L * (e.wrong ? 4 : 1) * (e.r.c > 3 ? 2 : 1); if (q < D[e.to.i]) { D[e.to.i] = q; P[e.to.i] = i; push([q, e.to.i]); } } }
  const o = []; let i = b.i, len = 0; while (i >= 0) { o.push([nodes[i].x, nodes[i].z]); i = P[i]; } o.reverse(); for (let k = 1; k < o.length; k++) len += hyp(o[k][0] - o[k - 1][0], o[k][1] - o[k - 1][1]); o.len = len; return o;
}

// ---------- shared GLSL ----------
const uni = { uNight: { value: 0 }, uTime: { value: 0 }, uWet: { value: 0 }, uSun: { value: new T.Vector3(0, 1, 0) }, uSunC: { value: new T.Color(1, 1, 1) }, uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uGlow: { value: new T.Color() }, uMist: { value: 0 }, uCld: { value: 0 }, uP: { value: new T.Vector3() }, uDet: { value: new T.Vector3(0, 0, 0) }, uL: { value: Array.from({ length: 6 }, () => new T.Vector3(0, -999, 0)) } };
const NOISE = `
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;
const SHOPGL = () => `const vec3 SHOPC[16]=vec3[16](${SHOP.map(h => { const c = new T.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; }).join(',')});`;
const USED = `${HILLS ? 'varying float v_H;' : ''}uniform float uNight,uTime,uWet,uMist,uCld;uniform vec3 uSun,uSunC,uTop,uHor,uGlow,uP,uDet;uniform vec3 uL[6];varying vec3 v_W,v_N;`;
const LIGHTS = `
vec3 skyR(vec3 r){float y=max(r.y,0.);vec3 c=mix(uHor,uTop,pow(y,.5));if(r.y<0.)c*=.45;float s=max(dot(r,uSun),0.);return c+uGlow*pow(s,8.)*.5+uSunC*pow(s,500.)*7.;}
`;
// Every solid surface shares this lighting: sky reflections, lamp light, cloud shadow, leaf glow and sunlit mist.
function patch(mat, attrs, vbody, fbody, leaf) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    const v = attrs.map(([t, n]) => `varying ${t} v_${n};`).join('\n');
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + USED + '\n' + attrs.map(([t, n, own]) => own ? '' : `attribute ${t} ${n};`).join('\n') + '\n' + v)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${vbody}
      vec4 w4=vec4(transformed,1.);vec3 wn=objectNormal;\n#ifdef USE_INSTANCING\nw4=instanceMatrix*w4;wn=mat3(instanceMatrix)*wn;\n#endif\nv_W=(modelMatrix*w4).xyz;v_N=mat3(modelMatrix)*wn;${HILLS ? 'v_H=HY(v_W.xz);v_W.y+=v_H;' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + USED + '\n' + v + NOISE + (fbody.includes('SHOPC') ? SHOPGL() : '') + LIGHTS)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float refl=0.,thru=0.;vec3 rN=normalize(v_N),V=normalize(v_W-cameraPosition);${leaf ? '' : 'if(dot(rN,V)>0.)rN=-rN;'}
      ${fbody}
      diffuseColor.rgb*=1.-uCld*smoothstep(.42,.66,vn(v_W.xz*.0055+uTime*vec2(.011,.006)));
      if(refl>0.)totalEmissiveRadiance+=skyR(reflect(V,rN))*(.05+.95*pow(1.-max(dot(-V,rN),0.),5.))*refl;
      if(uNight>.02){vec3 lt=vec3(0.);for(int i=0;i<6;i++){vec3 d=uL[i]-v_W;float q=dot(d,d);if(q<420.){float a=smoothstep(420.,140.,q)/(1.+q*.028);vec3 nd=normalize(d);lt+=a*(max(dot(rN,nd),0.)*.9+.1);if(refl>0.)totalEmissiveRadiance+=vec3(1.,.66,.34)*pow(max(dot(reflect(V,rN),nd),0.),46.)*smoothstep(420.,220.,q)*refl*uNight*2.6;}}totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.36)*(lt/(1.+lt*1.5))*uNight*2.1;}
      if(thru>0.)totalEmissiveRadiance+=diffuseColor.rgb*uSunC*thru*pow(max(dot(V,uSun),0.),3.);`)
      .replace('#include <fog_fragment>', `
      #ifdef USE_FOG
      float ff=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);ff=max(ff,uMist*(1.-exp(-vFogDepth*.014))*exp(-max(v_W.y,0.)*.11));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+uGlow*pow(max(dot(V,uSun),0.),6.)*.35,ff);
      #endif`);
    if (HILLS) s.fragmentShader = s.fragmentShader.replace(/v_W\.y/g, '(v_W.y-v_H)');
    if (leaf) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
  };
  mat.customProgramCacheKey = () => vbody + fbody + !!leaf; return mat;
}
const stdMat = (fbody, opts = {}, vbody = '', leaf = false) => patch(new T.MeshLambertMaterial({ vertexColors: true, ...opts }), [], vbody, fbody, leaf);

// ---------- ground: flat layers drawn top one first; the stencil then hides the lower ones, so each pixel is shaded once ----------
const groundMat = patch(new T.MeshLambertMaterial({ vertexColors: true, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp }), [['vec3', 'aG'], ['vec2', 'wp', 1]],
  'v_aG=aG;v_wp=position.xz;', `{
  float k=v_aG.x;vec2 p=v_wp;vec3 c=diffuseColor.rgb;float far=smoothstep(.02,.35,fwidth(p.x)+fwidth(p.y));
  float n=vn(p*.05)*.6+vn(p*.35)*.4;
  if(k>7.5){float a=abs(abs(v_aG.z)-.095),w=max(fwidth(v_aG.z),1e-4);c=mix(vec3(.068,.068,.075),c,clamp((.045-a)/w+.5,0.,1.)*min(1.,.05/w+.35));}
  else if(k<.5){float g1=h21(floor(p*34.)),pt=vn(p*.11+7.);c*=.84+.2*n+(.3*g1-.15)*(1.-far);c*=1.-.13*smoothstep(.6,.63,pt)*(1.-far);float cr=abs(vn(p*.7)-.5)+.03*vn(p*9.);c*=1.-.3*smoothstep(.022,.008,cr)*(1.-far)*step(.5,vn(p*.05+3.));
    float pd=smoothstep(.5,.6,vn(p*.16)+.22*vn(p*.7)-.1)*smoothstep(.15,.7,uWet);c*=1.-.42*uWet-.25*pd;refl=(uWet*.22+pd*.75)*(1.-.35*far);rN=normalize(vec3((vn(p*7.+uTime*2.6)-.5)*(.05+.05*uWet),1.,(vn(p*7.+9.-uTime*2.3)-.5)*(.05+.05*uWet)));}
  else if(k<1.5){c=mix(c,c*vec3(1.28,1.08,.7),smoothstep(.45,.8,vn(p*.13+4.))*.6);c*=.72+.42*n;c*=1.+(.6*vn(p*11.)-.3+.3*h21(floor(p*42.))-.15)*(1.-far);c*=1.-.15*uWet;}
  else if(k<2.5){c*=.86+.26*n;c*=1.+.05*sin(dot(p,vec2(.9,.44))*.7);c=mix(c,c*vec3(1.35,1.12,.62),smoothstep(.4,.8,vn(p*.045+2.))*.55);c*=1.+(.55*vn(p*8.)-.28+.26*h21(floor(p*38.))-.13)*(1.-far);c*=1.-.15*uWet;}
  else if(k<3.5){float w=vn(p*.9+uTime*.35)+vn(p*2.1-uTime*.5);c*=.3+.12*w;refl=1.;rN=normalize(vec3((vn(p*1.7+uTime*.7)-.5)*.22,1.,(vn(p*1.7+5.-uTime*.6)-.5)*.22));}
  else if(k<4.5){vec2 q=p/vec2(210.,160.);q.x+=.5*mod(floor(q.y),2.)+.12*sin(q.y*3.);vec2 f=fract(q);float h=h21(floor(q));
    c=mix(vec3(.13,.24,.06),h>.6?vec3(.36,.36,.13):vec3(.2,.34,.09),h);c*=.85+.3*n;
    float e=min(min(f.x,1.-f.x)*210.,min(f.y,1.-f.y)*160.);c=mix(vec3(.045,.09,.03),c,smoothstep(1.5,3.5,e));}
  else if(k<5.5){c*=.8+.4*h21(floor(p*7.));float s=step(.6,fract(v_aG.y/.7))*step(abs(v_aG.z),1.3);c=mix(c,vec3(.13,.1,.08),mix(s,.4*step(abs(v_aG.z),1.3),far));}
  else{vec2 f=fract(p/.75);float j=step(.04,f.x)*step(.04,f.y);c*=mix(mix(.72,1.,j),.96,far)*(.92+.12*h21(floor(p/.75)));c*=mix(1.,.86+.2*vn(p*2.3)-.1*smoothstep(.62,.7,vn(p*1.1+3.)),1.-far*.7);c*=1.-.38*uWet;refl=uWet*.28;}
  diffuseColor.rgb=c;}`);
const gp = [], gc = [], ga = [];
function gTri(a, b, c, C, k, u) { // u: optional [along,across] for each corner
  const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), v = cr < 0 ? [0, 1, 2] : [0, 2, 1], P = [a, b, c];
  for (const i of v) { gp.push(P[i][0], 0, P[i][1]); gc.push(C.r, C.g, C.b); ga.push(k, u ? u[i][0] : 0, u ? u[i][1] : 0); }
}
function gPoly(r, C, k) { const v = r.map(p => new T.Vector2(p[0], p[1])); for (const [a, b, c] of T.ShapeUtils.triangulateShape(v, [])) gTri(r[a], r[b], r[c], C, k); }
function ribbon(p, W0, C, k, caps, wide = 0) {
  const wAt = i => (W0.length ? W0[i] : W0) + wide; let u = 0, prev = null, hw, h0;
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[Math.min(p.length - 1, i + 1)]; hw = wAt(i);
    let d1 = [b[0] - a[0], b[1] - a[1]], d2 = [c[0] - b[0], c[1] - b[1]], l1 = hyp(...d1), l2 = hyp(...d2); if (!l1) { d1 = d2; l1 = l2; } if (!l2) { d2 = d1; l2 = l1; } if (!l1) continue;
    const n1 = [d1[1] / l1, -d1[0] / l1], n2 = [d2[1] / l2, -d2[0] / l2]; let m = [n1[0] + n2[0], n1[1] + n2[1]]; const ml = hyp(...m) || 1; m = [m[0] / ml, m[1] / ml];
    const s = Math.min(1.6, 1 / Math.max(.3, m[0] * n1[0] + m[1] * n1[1])) * hw; if (i) u += hyp(b[0] - a[0], b[1] - a[1]);
    const q = [[b[0] + m[0] * s, b[1] + m[1] * s], [b[0] - m[0] * s, b[1] - m[1] * s], u];
    if (prev) { const [A, B, U] = prev; gTri(A, B, q[0], C, k, [[U, h0], [U, -h0], [u, hw]]); gTri(B, q[1], q[0], C, k, [[U, -h0], [u, -hw], [u, hw]]); }
    prev = q; h0 = hw;
  }
  if (caps) for (const [e, hw] of [[p[0], wAt(0)], [p[p.length - 1], wAt(p.length - 1)]]) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, b = (i + 1) / 10 * 6.2832; gTri(e, [e[0] + Math.cos(a) * hw, e[1] + Math.sin(a) * hw], [e[0] + Math.cos(b) * hw, e[1] + Math.sin(b) * hw], C, k); }
}
const AREA = { // order, colour, surface
  farmland: [0, '#7f8f3e', 2], meadow: [1, '#5f8c36', 2], grassland: [1, '#6c9140', 1], residential: [2, '#6d9447', 1], religious: [3, '#5f8f42', 1], commercial: [3, '#9d9a94', 0], industrial: [3, '#97958f', 0], retail: [3, '#a5a199', 6], farmyard: [3, '#97886f', 0], brownfield: [3, '#8f8a6c', 1], construction: [3, '#a5875f', 0], garages: [4, '#8b8b8a', 0],
  grass: [4, '#699a43', 1], recreation_ground: [4, '#5f9a3f', 2], park: [4, '#649c42', 1], garden: [5, '#5c953f', 1], allotments: [5, '#7a7440', 1], cemetery: [5, '#649347', 1], wood: [6, '#3f5a2a', 1], scrub: [6, '#5d7437', 1], wetland: [6, '#5f7a4a', 1], sand: [6, '#cdb98a', 0], railway: [6, '#7d776f', 0], parking: [7, MAP2 ? '#55565a' : '#6d6d70', 0], plaza: [7, '#b5a99a', 6], platform: [8, '#a9a6a1', 6], pitch: [9, '#549a4a', 2], playground: [9, '#b0764f', 0], water: [9, '#3f6472', 3]
};
function paved(r) { if (r.c > 3) return false; if (r.pv === undefined) { const w = MAP2 ? ROADX.sw[r.i] : undefined; if (w !== undefined) { r.ps = w === 1 ? 1 : w === 2 ? -1 : 0; return r.pv = w > 0; } let n = 0; for (const p of [r.p[0], r.p[r.p.length >> 1], r.p[r.p.length - 1]]) buildG.near(p[0], p[1], 30, () => n++); r.pv = n > 4; } return r.pv; }
function buildGround() {
  const O = 7000; gTri([-O, -O], [O, -O], [O, O], col('#5c7a33'), 4); gTri([-O, -O], [O, O], [-O, O], col('#5c7a33'), 4);
  gPoly([[BX0 - 60, BZ0 - 60], [BX1 + 60, BZ0 - 60], [BX1 + 60, BZ1 + 60], [BX0 - 60, BZ1 + 60]], col('#618a39'), 2);
  let banks = 0; for (const a of [...areas].sort((a, b) => AREA[a.k][0] - AREA[b.k][0] || (a.k === 'water') - (b.k === 'water'))) { if (a.k === 'water' && !banks++) for (const [w, p] of W.w) ribbon(dec(p), w / 20 + .8, col('#4b5a2c'), 1, 1); const [, c, k] = AREA[a.k], C = col(c); if (k === 2 && a.k !== 'pitch') C.offsetHSL((R() - .5) * .05, (R() - .5) * .12, (R() - .5) * .05); try { gPoly(a.r, C, k); } catch (e) { /* skip a malformed outline */ } }
  for (const [w, p] of W.w) ribbon(dec(p), w / 20, col('#3f6472'), 3, 1);
  const pave = col('#aaa59d'), kerb = col('#c9c5bc'), tar = [col('#4a4a4e'), col('#4d4d51'), col('#545458'), col(MAP2 ? '#525257' : '#6a625c'), col('#66666a'), col('#8a7758'), col('#a19a8b'), col('#ab9c8b')];
  for (const q of rails) for (const r of railRuns(q)) ribbon(r, 2.3, col('#80786e'), 5);
  for (const r of roads) if (r.c === 6 || r.c === 7 || r.c === 5) { const f = MAP2 && ROADX.sf[r.i]; if (f === 1 && r.c === 6) ribbon(r.p, HW[6], col('#8f8c86'), 0, 1, .07); ribbon(r.p, HW[r.c] * (f === 2 && r.c === 6 ? .7 : 1), f === 1 && r.c !== 7 ? col('#55555a') : f === 2 ? col('#77693f') : tar[r.c], f === 2 ? 1 : r.c === 7 ? 6 : 0, 1); }
  for (const b of buildings) if (b.k === 2 || ((b.k === 7 || b.k === 0) && hyp(b.x, b.z) < 230)) ribbon([...b.r, b.r[0]], b.k === 2 ? 3.4 : 2, pave, 6, 1); // paved aprons in the town centre
  for (const r of roads) if (paved(r)) r.ps ? ribbon(offsetLine(r.p, r.ps * .9), r.w || HW[r.c], pave, 6, 1, .9) : ribbon(r.p, r.w || HW[r.c], pave, 6, 1, 1.8);
  for (const [x, z, w] of TURN) { const p = [[x - .05, z], [x + .05, z]]; ribbon(p, w + 1.8, pave, 6, 1); ribbon(p, w + .16, kerb, 0, 1); }
  for (const r of roads) if (paved(r)) ribbon(r.p, r.w || HW[r.c], kerb, 0, 1, .16);
  if (MAP2) roadsOutward();
  for (const c of [4, 3, 2, 1, 0]) for (const r of roads) if (r.c === c) ribbon(r.p, r.w || HW[c], tar[c], 0, 1);
  for (const [x, z, w] of TURN) ribbon([[x - .05, z], [x + .05, z]], w, tar[2], 0, 1);
  const white = col('#e9e7df'); if (MAP2) streetPaint();
  else for (const r of roads) if (r.c < 2 && !/^(Chapel|Crown|Market|Leek) Street$/.test(r.name)) for (let i = 1; i < r.p.length; i++) { // centre line dashes
    const a = r.p[i - 1], b = r.p[i], L = hyp(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
    for (let s = 1.5; s + 2 < L; s += 6) ribbon([[a[0] + dx * s, a[1] + dz * s], [a[0] + dx * (s + 2.2), a[1] + dz * (s + 2.2)]], .06, white, 0);
  }
  const yellow = col('#d6b43c'), TOWNY = /^(High|Chapel|Crown|Market|Leek|Noble|New) Street$/; // double yellow lines in the centre, broken at junctions
  for (const r of roads) if (TOWNY.test(r.name) && r.segs) for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], L = hyp(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, n = Math.max(1, Math.round(L / 1.5)); if (hyp(a[0], a[1]) > 210) continue;
    for (const g of [1, -1]) { let from = null; const wa = r.w ? r.w[i - 1] : HW[r.c], wb = r.w ? r.w[i] : HW[r.c]; const P = (t, o) => { const w = (lerp(wa, wb, t) - o) * g; return [lerp(a[0], b[0], t) + dz * w, lerp(a[1], b[1], t) - dx * w]; }, flush = t => { if (from !== null && t - from > .01) ribbon([P(from, .33), P(t, .33)], .16, yellow, 8); from = null; };
      for (let k = 0; k < n; k++) { const m = P((k + .5) / n, .3); let clear = true; roadG.near(m[0], m[1], 6, s => { if (clear && s.r !== r && s.r.c < 5 && segDist(m[0], m[1], s) < s.hw + (s.r.name === r.name ? -.8 : .5)) clear = false; }); if (clear) { if (from === null) from = k / n; } else flush(k / n); } flush(1); } }
  for (const q of rails) for (const r of railRuns(q)) for (const o of [-.72, .72]) ribbon(offsetLine(r, o), .05, col('#b9b3ac'), 0);
  for (const a of [gp, gc, ga]) for (let i = 0, j = a.length - 9; i < j; i += 9, j -= 9) for (let k = 0; k < 9; k++) { const t = a[i + k]; a[i + k] = a[j + k]; a[j + k] = t; }
  if (HM.a) { const G = splitGround(gp, gc, ga); gp.length = gc.length = ga.length = 0; return G; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); g.setAttribute('color', new T.Float32BufferAttribute(gc, 3)); g.setAttribute('aG', new T.Float32BufferAttribute(ga, 3));
  const n = new Float32Array(gp.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new T.BufferAttribute(n, 3));
  freed(g); gp.length = gc.length = ga.length = 0; const m = new T.Mesh(g, groundMat); m.receiveShadow = true; m.renderOrder = 50; m.frustumCulled = false; return m;
}
function offsetLine(p, o) { return p.map((b, i) => { const a = p[Math.max(0, i - 1)], c = p[Math.min(p.length - 1, i + 1)], dx = c[0] - a[0], dz = c[1] - a[1], l = hyp(dx, dz) || 1; return [b[0] + dz / l * o, b[1] - dx / l * o]; }); }

// ---------- buildings, walls and fences ----------
// aW = metres along wall, metres up, wall length, wall height. aK = kind, hash, style
// kinds: 0 blank, 1 windows, 2 shopfront, 3 cladding, 4 church, 5 garage door, 6 roof, 7 plain. styles: 0 brick, 1 render, 2 timber frame, 3 stone
const wallMat = patch(new T.MeshLambertMaterial({ vertexColors: true }), [['vec4', 'aW'], ['vec3', 'aK']], 'v_aW=aW;v_aK=aK;', `{
  float k=v_aK.x,hs=v_aK.y,zz=floor(v_aK.z+.5);bool det=zz>4095.5;if(det)zz-=4096.;det=det&&distance(v_W.xz,uDet.xy)<uDet.z;float fg=floor(zz/512.);zz-=fg*512.;float fl0=floor(zz/32.);zz-=fl0*32.;float wt=floor(zz/4.),st=zz-wt*4.;bool fQ=mod(fg,2.)>.5,fB=mod(floor(fg/2.),2.)>.5,noD=fg>3.5;vec2 p=v_aW.xy;float L=v_aW.z,H=v_aW.w;vec3 c=diffuseColor.rgb;float fw=max(fwidth(p.x),fwidth(p.y));float near=1.-smoothstep(.012,.06,fw);vec3 em=vec3(0.);
  if(k<5.5&&k!=3.){
    if(st<.5){vec2 b=vec2(p.x/.235,p.y/.08);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);float m=step(.07,f.x)*step(.16,f.y);c*=.9+.16*vn(p*.8+hs*50.);c=mix(c,mix(c*1.25+.05,c*(.82+.36*h21(floor(b)+hs)),m),near);}
    else if(st<1.5)c*=.94+.08*vn(p*1.3+hs*40.);
    else if(st<2.5){float a=step(fract(p.x/1.15),.14)+step(fract(p.y/1.3),.12);float d=step(abs(fract((p.x+p.y)/2.3)-.5),.05)*step(.5,h21(floor(p/vec2(1.15,1.3))+hs));c=mix(c,vec3(.035,.028,.022),clamp(a+d,0.,1.));}
    else{vec2 b=vec2(p.x/.7,p.y/.34);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);c*=mix(1.,(.86+.24*h21(floor(b)+hs))*mix(.75,1.,step(.03,f.x)*step(.06,f.y)),clamp(near+.3,0.,1.));}
  }
  if(k==3.){c*=.86+.2*smoothstep(.2,.5,abs(fract(p.x/.35)-.5));if(p.y<1.1)c=mix(c,vec3(.33,.16,.11),.8);if(L>9.){float x=mod(p.x,L/floor(L/9.))-.5*L/floor(L/9.);if(abs(x)<2.&&p.y<3.7)c=vec3(.42,.45,.47)*(.8+.25*step(.15,fract(p.y/.3)));}}
  if(k==5.){float x=p.x-L*.5;if(abs(x)<min(1.2,L*.4)&&p.y<2.05)c=mix(vec3(.75),vec3(.1,.2,.16),step(.6,hs))*(.8+.2*step(.12,fract(p.x/.3)));}
  if(k==4.&&L>3.){float nb=floor(L/3.6),bw=L/nb,x=mod(p.x,bw)-bw*.5,t=p.y-1.6,ht=H*.45;float r=.62;bool a=abs(x)<r&&t>0.&&(t<ht||length(vec2(x,(t-ht)*.75))<r);bool a2=abs(x)<r+.18&&t>-.15&&(t<ht||length(vec2(x,(t-ht)*.75))<r+.18);
    if(a2)c*=1.18;if(a){vec2 q=floor(vec2(x*5.,t*4.));c=mix(vec3(.06,.08,.12),vec3(h21(q),h21(q+3.),h21(q+7.))*.35,.5);em=vec3(.9,.55,.25)*c*5.*uNight;}}
  if((k==1.||k==2.)&&L>1.7){
    float ns=fl0>.5?fl0:max(1.,floor(H/2.55+.05)),sh=H/ns,fl=floor(p.y/sh),y=p.y-fl*sh,nb=max(1.,floor(L/2.9)),bw=L/nb,b=floor(p.x/bw),x=p.x-(b+.5)*bw,hw=min(.62,bw*.32);float r=h21(vec2(b+hs*91.,fl+hs*37.));
    bool shop=k==2.&&fl<.5;bool door=!noD&&wt<5.5&&!shop&&fl<.5&&b==floor(hs*nb*.999);
    if(shop){}
    else if(door){if(det&&abs(x)<.47&&y<2.08)discard;if(abs(x)<.62&&y<2.25)c=vec3(.82);if(abs(x)<.47&&y<2.08){float dq=floor(h21(vec2(hs,5.))*6.);c=dq<1.?vec3(.02,.022,.025):dq<2.?vec3(.03,.06,.12):dq<3.?vec3(.03,.09,.06):dq<4.?vec3(.25,.03,.03):dq<5.?vec3(.7):vec3(.16,.21,.24);c*=(abs(abs(x)-.22)<.15&&(abs(y-.5)<.28||abs(y-1.15)<.27))?.8:1.;if(y>1.5&&y<1.85&&abs(x)<.28)c=vec3(.2,.25,.28);}}
    else{bool S=wt>.5&&wt<1.5,Q=wt>1.5&&wt<2.5,A=wt>3.5&&wt<4.5,O=wt>5.5&&wt<6.5,G=wt>6.5;float y0=S?.72:Q?.95:A?1.05:G?1.:.9,y1=min(S?2.3:Q?2.02:A?max(2.25,sh-1.05):G?2.7:2.12,sh-(S?.42:.3));hw=S?min(.5,bw*.3):Q?min(.52,bw*.3):A?min(.56,bw*.32):O?bw*.44:G?min(1.1,bw*.4):min(.72,bw*.32);
      float ix=hw-abs(x),top=A?y1+sqrt(max(0.,hw*hw-x*x)):y1,iy=min(y-y0,top-y);
      if(abs(x)<hw+.1&&y<y0&&y>y0-.1)c=vec3(.6,.57,.5);
      if(S&&abs(x)<hw+.13&&y>y1&&y<y1+.24)c=st<.5||st>2.5?vec3(.62,.56,.46):c*.96;else if(A&&y>y0&&length(vec2(x,max(0.,y-y1)))<hw+.17)c=mix(c,vec3(.6,.53,.42),.75);else if(st<.5&&abs(x)<hw+.12&&y>y1&&y<y1+.2+(Q?.06*(1.-x*x/(hw*hw)):0.))c*=.72;
      if(ix>0.&&iy>0.){if(det)discard;float bars=S?(abs(mod(x+hw,hw*2./3.)-hw/3.)>hw/3.-.013||abs(mod(y-y0,(y1-y0)/4.)-(y1-y0)/8.)>(y1-y0)/8.-.013?1.:0.):Q||A||G?(abs(mod(x+hw,hw*.5)-hw*.25)>hw*.25-.014||abs(mod(y-y0,.36)-.18)>.166?1.:0.):0.;bool fr=ix<.06||iy<.06||(!S&&abs(x)<.03)||(S&&abs(y-(y0+y1)*.5)<.03)||(wt<.5&&y>y1-.4&&y<y1-.35&&x>0.)||(O&&abs(mod(x+hw,hw)-hw*.5)<.03);
        if(fr)c=vec3(.86,.86,.83);else{float cur=O?0.:smoothstep(hw*.55,hw*.75,abs(x));c=mix(vec3(.05,.065,.085),vec3(.35,.44,.52),smoothstep(-.3,1.3,(y-y0)/1.2+x*.5)*.5);c=mix(c*.55,vec3(.5,.46,.42),cur*.55*step(.4,r));c*=mix(.4,1.,smoothstep(0.,.2,top-y))*mix(.6,1.,smoothstep(0.,.12,ix));c=mix(c,vec3(.72),bars*mix(.3,1.,near));refl=(1.15*(1.-.5*cur))*(1.-bars*near);em=mix(vec3(1.,.6,.24),vec3(1.,.82,.56),r)*step(.48,r)*uNight*(1.25-.75*cur)*(.75+.35*(y-y0));}}}
  }
  if(k<2.5&&em.r+refl<=0.){if(fQ&&H<90.&&min(p.x,L-p.x)<(mod(floor(p.y/.32),2.)<.5?.46:.28)&&step(.06,fract(p.y/.32))>.5)c=mix(c,vec3(.62,.56,.46),.8);
    if(fB&&H<90.){float sh=H/max(1.,fl0),y=mod(p.y+.1,sh);if(p.y>1.&&y<.17)c=mix(c,vec3(.62,.56,.46),.75);}}
  if(k==8.){float bx=L>1.5?L/max(1.,floor(L/.9)):L,by=H>1.5?H/max(1.,floor(H/.95)):H;vec2 q=vec2(mod(p.x,bx),mod(p.y,by));bool fr=st<8.&&(min(q.x,bx-q.x)<.045||min(q.y,by-q.y)<.05);if(fr)c=vec3(.8);else{refl=1.;c*=.8+.4*vn(p*.7);if(st<8.)em=vec3(1.,.78,.5)*step(.35,hs)*uNight*.7;}}
  if(k==9.){vec3 sc=c;float ty=floor(hs*8.),rn=fract(hs*8.);refl=.7;vec3 wN=normalize(v_N),d=vec3(-wN.z,0.,wN.x),vv=vec3(dot(V,d),V.y,max(-dot(V,wN),.02));float rw=max(L,2.4),px=clamp(p.x,0.,rw),y=p.y;float tx=(vv.x>0.?rw-px:-px)/(abs(vv.x)<1e-4?1e-4:vv.x),tt=(vv.y>0.?2.7-y:-y)/(abs(vv.y)<1e-4?1e-4:vv.y),dp=ty==6.?.5:ty==1.||ty==5.?2.2:3.4,tz=dp/vv.z,t=min(tx,min(tt,tz));vec3 h=vec3(px,y,0.)+vv*t,rc;
    if(t==tz){float cw=ty==2.?.07:ty==0.?.3:.42,ch=ty==2.?.34:.46;vec2 g=vec2(h.x/cw,h.y/ch),gi=floor(g),gf=fract(g);float hh=h21(gi+rn*31.);vec3 q=vec3(h21(gi+1.),h21(gi+5.),h21(gi+9.));
      if(ty<1.||ty==2.)rc=gf.y<.09?vec3(.32,.22,.14):(gf.x<.88&&gf.y<(ty==2.?.62+.25*hh:.3+.6*hh)?.14+.62*q:vec3(.17,.14,.11));
      else if(ty<2.){vec2 m=vec2(mod(h.x,.85)-.42,h.y-.35);rc=sc*.35+.42;if(abs(m.x)<.2*(1.-.25*smoothstep(.5,.9,m.y))&&m.y>0.&&m.y<1.05)rc=.18+.65*vec3(h21(vec2(floor(h.x/.85),1.)),h21(vec2(floor(h.x/.85),step(.55,m.y)+3.)),h21(vec2(floor(h.x/.85),7.)));if(length(m-vec2(0.,1.22))<.1)rc=vec3(.6,.5,.42);}
      else if(ty<4.){vec2 m=vec2(mod(h.x,1.3)-.65,h.y);rc=vec3(.78,.74,.72);if(abs(m.x)<.36&&m.y>.95&&m.y<2.)rc=abs(m.x)>.32||m.y<1.||m.y>1.95?vec3(.9):vec3(.5,.6,.66);if(abs(m.x)<.26&&m.y>.35&&m.y<.92)rc=sc*.6+.05;}
      else if(ty<5.){rc=vec3(.66,.62,.56);if(h.y>1.75&&h.y<2.4&&fract(h.x/1.1)<.92)rc=mod(floor(h.y/.09),2.)<.5&&fract(h.x/1.1)>.1&&fract(h.x/1.1)<.75?vec3(.95,.93,.85):sc*.5+.06;if(h.y<1.05)rc=h.y>.98?vec3(.8):vec3(.5,.53,.55);}
      else if(ty<6.){rc=vec3(.22,.3,.18);if(h.y<1.7){vec2 g2=vec2(h.x/.13,h.y/.13),fi=floor(g2);if(length(fract(g2)-.5)<.42)rc=h21(fi)<.4?vec3(.16,.36,.1):.35+.6*vec3(h21(fi+2.),h21(fi+4.)*.6,h21(fi+6.));}}
      else if(ty<7.)rc=vec3(.72,.71,.67)*(.8+.2*step(.18,fract(h.x/.11)));
      else{rc=vec3(.42,.3,.22);if(h.y<1.05){float a=mod(h.x,1.5)-.75;rc=abs(a)<.42&&h.y>.68&&h.y<.76?vec3(.9,.88,.82):abs(abs(a)-.55)<.14&&h.y<.95?vec3(.2,.13,.09):vec3(.28,.2,.15);}else if(fract(h.x/1.7)>.3&&fract(h.x/1.7)<.7&&h.y>1.35&&h.y<1.95)rc=vec3(.75,.6,.35);}}
    else if(t==tt)rc=vv.y>0.?vec3(.78):vec3(.36,.29,.22)*(.8+.3*step(.5,fract(h.x*1.6)));else rc=mix(sc+.2,vec3(.55),.5);
    float open=step(.22,rn);rc*=mix(1.,.5,h.z/3.4);c=rc*.34;em=rc*vec3(1.,.86,.64)*(.14+1.15*uNight*open);if(t==tt&&vv.y>0.&&abs(fract(h.x/1.5)-.5)<.12)em+=vec3(1.,.9,.7)*1.6*uNight*open;if(ty<6.&&y<.95&&rn>.5){float s=mod(p.x,.7);if(abs(s-.35)<.13&&y<.55+.4*h21(vec2(floor(p.x/.7),rn))){vec3 q=vec3(h21(vec2(floor(p.x/.7),2.)),h21(vec2(floor(p.x/.7),4.)),h21(vec2(floor(p.x/.7),6.)));c=q*.5;em=q*.12;refl=.5;}}}
  if(k<4.5&&em.r+refl<=0.){c*=mix(.66,1.,smoothstep(0.,1.3,p.y+.35*vn(p*1.7)));if(k!=3.)c*=mix(.72,1.,smoothstep(0.,.42,H-p.y));c*=.93+.14*vn(vec2(p.x*2.2,p.y*.25)+hs*20.);c*=1.-.14*uWet;}
  if(k==6.){float row=p.y/.32;float off=.5*mod(floor(row),2.);vec2 q=vec2(p.x/.28+off,row);c*=.86+.22*vn(p*.6+hs*30.);c=mix(c,c*(.8+.35*h21(floor(q)+hs))*mix(.7,1.,smoothstep(0.,.25,fract(row))),1.-smoothstep(.03,.12,fw));c=mix(c,c*vec3(.82,.92,.6),smoothstep(.5,.85,vn(p*1.3+hs*9.))*.7);if(H<90.&&H-p.y<.13)c=mix(c,vec3(.23,.12,.085),.7);c*=1.-.3*uWet;refl=.12+uWet*.4;}
  diffuseColor.rgb=c;totalEmissiveRadiance+=em;}`);
const WALLS = []; let WINFO = {}; // walls with windows, for everywhere.js to add the real thing to
// Memory savers. Shapes are kept small: each corner once (with a list saying which corners make each triangle), and directions and colours in short whole numbers.
function weld(count, A) { // A: [array, numbers per corner]; finds corners that repeat one of the last dozen, as the two halves of a wall do
  const I = new Uint32Array(count); let n = 0; for (let i = 0; i < count; i++) { let hit = -1; for (let j = n - 1, e = Math.max(0, n - 12); j >= e && hit < 0; j--) { let ok = true; for (const [a, s] of A) { for (let k = 0; k < s; k++) if (a[j * s + k] !== a[i * s + k]) { ok = false; break; } if (!ok) break; } if (ok) hit = j; }
    if (hit < 0) { if (n !== i) for (const [a, s] of A) for (let k = 0; k < s; k++) a[n * s + k] = a[i * s + k]; hit = n++; } I[i] = hit; } return [n, I];
}
function shortForm(a, s, k, fine) { // one set of numbers, as an attribute taking as little room as it can without showing
  const n = a.length / 3; if (k === 'normal' && s === 3) { const w = fine ? 32767 : 127, o = new (fine ? Int16Array : Int8Array)(n * 4); for (let i = 0; i < n; i++) { const x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2], l = (Math.hypot(x, y, z) || 1) / w; o[i * 4] = Math.round(x / l); o[i * 4 + 1] = Math.round(y / l); o[i * 4 + 2] = Math.round(z / l); } return new T.InterleavedBufferAttribute(new T.InterleavedBuffer(o, 4), 3, 0, true); }
  if (k === 'color' && s === 3) { let ok = true; for (let i = 0; i < a.length; i++) if (!(a[i] >= 0 && a[i] <= 1)) { ok = false; break; } if (ok) { const o = new Uint16Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) o[i * 4 + j] = Math.round(a[i * 3 + j] * 65535); return new T.InterleavedBufferAttribute(new T.InterleavedBuffer(o, 4), 3, 0, true); } }
  return new T.BufferAttribute(a, s);
}
function compact(g) { const N = Object.keys(g.attributes); if (g.index || N.some(k => g.attributes[k].isInterleavedBufferAttribute || g.attributes[k].normalized)) return g; const A = N.map(k => [g.attributes[k].array, g.attributes[k].itemSize]), [n, I] = weld(g.attributes.position.count, A); N.forEach((k, i) => g.setAttribute(k, shortForm(A[i][0].slice(0, n * A[i][1]), A[i][1], k, 'aG' in g.attributes))); g.setIndex(new T.BufferAttribute(n < 65536 ? new Uint16Array(I) : I, 1)); return g; }
const freed = g => { compact(g); g.computeBoundingSphere(); const let1 = function () { this.array = null; }; for (const k in g.attributes) { const a = g.attributes[k]; (a.isInterleavedBufferAttribute ? a.data : a).onUpload(let1); } if (g.index) g.index.onUpload(let1); return g; }; // once the graphics chip has a shape, the copy in ordinary memory can go
const once = t => { t.onUpdate = () => { t.onUpdate = null; const i = t.image; if (!i) return; if (i.data) i.data = null; else { t.image = { width: i.width, height: i.height }; if (i.getContext) i.width = i.height = 0; } }; return t; }; // the same for a picture that never changes
class Mesher {
  constructor(s = 220) { this.ch = new Map(); this.s = s; }
  at(x, z) { const k = Math.floor(x / this.s) + ',' + Math.floor(z / this.s); let c = this.ch.get(k); if (!c) this.ch.set(k, c = { n: 0, m: 0, cap: 384, a: [3, 3, 3, 4, 3].map(s => new Float32Array(384 * s)), I: new Uint32Array(768) }); return this.o = c; }
  room(o) { o.cap = Math.ceil(o.cap * 1.6); o.a = o.a.map((a, i) => { const b = new Float32Array(o.cap * [3, 3, 3, 4, 3][i]); b.set(a); return b; }); }
  vert(o, x, y, z, n, C, w, L, H, k, hs, st) { // adds a corner, or points back at the same one if it has only just been used
    if (o.n >= o.cap) this.room(o); const [P, N, D, W1, K] = o.a, i = o.n, i3 = i * 3, i4 = i * 4; P[i3] = x; P[i3 + 1] = y; P[i3 + 2] = z; N[i3] = n[0]; N[i3 + 1] = n[1]; N[i3 + 2] = n[2]; D[i3] = C.r; D[i3 + 1] = C.g; D[i3 + 2] = C.b; W1[i4] = w[0]; W1[i4 + 1] = w[1]; W1[i4 + 2] = L; W1[i4 + 3] = H; K[i3] = k; K[i3 + 1] = hs; K[i3 + 2] = st;
    let hit = i; for (let j = i - 1; j >= 0 && j > i - 7; j--) { let ok = true; for (let q = 0; q < 3 && ok; q++) ok = P[j * 3 + q] === P[i3 + q] && N[j * 3 + q] === N[i3 + q] && D[j * 3 + q] === D[i3 + q] && K[j * 3 + q] === K[i3 + q]; for (let q = 0; q < 4 && ok; q++) ok = W1[j * 4 + q] === W1[i4 + q]; if (ok) { hit = j; break; } }
    if (hit === i) o.n++; if (o.m >= o.I.length) { const b = new Uint32Array(Math.ceil(o.m * 1.6)); b.set(o.I); o.I = b; } o.I[o.m++] = hit;
  }
  tri(a, b, c, n, C, wa, wb, wc, L, H, k, hs, st) {
    if (st > 4095 && wa[1] === 0 && wb[1] === 0) WALLS.push({ p: a, q: b, L, H, k, hs, st: st - 4096, C, lv: LV, ...WINFO });
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    if ((uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] < 0) { [b, c] = [c, b];[wb, wc] = [wc, wb]; }
    const lv = LV === 'near' ? floorAt((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3) : LV, o = this.o; for (const [q, w] of [[a, wa], [b, wb], [c, wc]]) this.vert(o, q[0], onFloor(lv, q), q[2], n, C, w, L, H, k, hs, st);
  }
  quad(a, b, c, d, n, C, w, L, H, k, hs, st) { this.tri(a, b, c, n, C, w[0], w[1], w[2], L, H, k, hs, st); this.tri(a, c, d, n, C, w[0], w[2], w[3], L, H, k, hs, st); }
  wall(a, b, y0, y1, C, k, hs, st) { const dx = b[0] - a[0], dz = b[1] - a[1], L = hyp(dx, dz); if (L < .02) return; const H = y1 - y0; if (HILLS && y0 === 0 && this === M && typeof LV === 'number' && L > .5) plinth(a, b, dx / L, dz / L, L, C); this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [dz / L, 0, -dx / L], C, [[0, 0], [L, 0], [L, H], [0, H]], L, H, k, hs, st); }
  box(x, z, ang, hw, hd, y0, y1, C, k, hs, st, top) { const c = Math.cos(ang), s = Math.sin(ang), q = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]); for (let i = 0; i < 4; i++) this.wall(q[i], q[(i + 1) % 4], y0, y1, C, k, hs, st); this.quad(...q.map(p => [p[0], y1, p[1]]), [0, 1, 0], top || C, [[0, 0], [1, 0], [1, 1], [0, 1]], 1, 1, 7, hs, 1); }
  strip(a, b, hw, y0, y1, C, k, hs, st) { const dx = b[0] - a[0], dz = b[1] - a[1], L = hyp(dx, dz); if (L < .1) return; if (HM.a && LV === null) { const n = runs(a, b); if (y0 === 0) y0 = -.12; if (n > 1) { for (let i = 0; i < n; i++) { const p = [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)], q = [lerp(a[0], b[0], (i + 1) / n), lerp(a[1], b[1], (i + 1) / n)]; this.at(p[0], p[1]); this.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(dz, dx), L / n / 2, hw, y0, y1, C, k, hs, st); } return; } } this.at(a[0], a[1]); this.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(dz, dx), L / 2, hw, y0, y1, C, k, hs, st); }
  meshes(mat) { const g = new T.Group(); for (const [ck, o] of this.ch) { this.ch.delete(ck); if (!o.m) continue; const b = new T.BufferGeometry(); ['position', 'normal', 'color', 'aW', 'aK'].forEach((k, i) => { const s = i === 3 ? 4 : 3; b.setAttribute(k, shortForm(o.a[i].slice(0, o.n * s), s, k)); o.a[i] = null; }); b.setIndex(new T.BufferAttribute(o.n < 65536 ? new Uint16Array(o.I.subarray(0, o.m)) : o.I.slice(0, o.m), 1)); freed(b); const m = new T.Mesh(b, mat); m.castShadow = m.receiveShadow = true; g.add(m); } return g; }
}
const BRICK = ['#93604e', '#9d6a55', '#875748', '#a67660', '#8f6555', '#9a6b5b', '#ab7f68'].map(col), RENDER = ['#e8e2d2', '#f0ede4', '#e6d9bd', '#dfd8cc', '#ead7c4'].map(col), TILE = ['#594740', '#66504a', '#4d4b4e', '#58565c', '#6e5348', '#4a474b'].map(col), CLAD = ['#8fa3a8', '#7d8f7f', '#a9aaa4', '#6f8796', '#b7b2a4'].map(col), STONE = col('#a88a76');
const FASCIA = ['#dedcd5', '#2b2c2f'].map(col), pick = (a, h) => a[Math.floor(h * 997) % a.length];
function plinth(a, b, dx, dz, L, C) { // the footing that shows where the ground falls away from a level floor
  const u = LV - gndH(a[0], a[1]), v = LV - gndH(b[0], b[1]); if (Math.max(u, v, LV - gndH((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) < .01) return; const y = -Math.max(u, v, 0) - .3, D = C.clone().multiplyScalar(.72), n = [dz, 0, -dx], t = Mesher.prototype.tri, A = [a[0], y, a[1]], B = [b[0], y, b[1]], E = [b[0], 0, b[1]], F = [a[0], 0, a[1]]; t.call(M, A, B, E, n, D, [0, 0], [L, 0], [L, -y], L, 99, 7, 0, 1); t.call(M, A, E, F, n, D, [0, 0], [L, -y], [0, -y], L, 99, 7, 0, 1);
}
const M = new Mesher(), DT = new Mesher(70); // DT: small trim, only drawn close by
function gRoof(r, y, C) { const v = r.map(p => new T.Vector2(...p)); for (const [a, b, c] of T.ShapeUtils.triangulateShape(v, [])) M.tri([r[a][0], y, r[a][1]], [r[b][0], y, r[b][1]], [r[c][0], y, r[c][1]], [0, 1, 0], C, [0, 0], [0, 0], [0, 0], 1, 1, 7, 0, 1); }
// buildBuildings(), roofs and landmarks are in town.js

// ---------- hedges, walls, fences ----------
const leafMat = patch(new T.MeshLambertMaterial({ vertexColors: true }), [['vec3', 'lp', 1]], '#ifdef USE_INSTANCING\nv_lp=position*2.+instanceMatrix[3].xyz;\n#else\nv_lp=position;\n#endif', 'diffuseColor.rgb*=(.5+.75*vn(v_lp.xz*2.3+v_lp.y*3.1)*(.6+.8*vn(v_lp.xy*7.+v_lp.z*5.)))*mix(.55,1.,smoothstep(-.2,1.2,v_W.y));thru=.2;');
const leafM = new Mesher(440), hedgeTrees = [];
function hedge(a, b, h, hw) { hedgeCards(a, b, h, hw); leafM.strip(a, b, hw, 0, h, pick([col('#3f6428'), col('#476c2b'), col('#38592a')], R()), 7, 0, 0); addSeg(solidG, a, b, { h, t: 'h', w: hw }); }
function buildBarriers() {
  if (MAP2) { realBarriers(barrier); return; }
  for (const [k, p] of W.h) { const q = dec(p); for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i]; if (k === 'tree_row') { const L = hyp(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < L; s += 8) hedgeTrees.push([lerp(a[0], b[0], s / L), lerp(a[1], b[1], s / L)]); } else for (const [a2, b2] of clearPath(a, b, k === 'hedge' ? .65 : .14)) barrier(k, a2, b2); } }
  function barrier(k, a, b) { if (k === 'hedge') hedge(a, b, MAP2 ? 1.1 : 1.5, .45); else if (k === 'wall') { { const old = hyp(a[0] + 86, a[1] - 78) < 62; M.strip(a, b, old ? .2 : .14, 0, old ? .95 : 1.35, old ? col('#7f7663') : BRICK[2], 0, .3, old ? 3 : 0); } addSeg(solidG, a, b, { h: 1.35, t: 'w', w: .14 }); } else { M.strip(a, b, .04, 0, 1.25, col('#7a5f42'), 7, .3, 1); addSeg(solidG, a, b, { h: 1.25, t: 'f', w: .05 }); } }
  const seen = new Set();
  for (const a of areas) if ((a.k === 'meadow' || a.k === 'farmland') && Math.abs(ringArea(a.r)) > 5000) for (let i = 0; i < a.r.length; i++) { // field boundaries
    const p = a.r[i], q = a.r[(i + 1) % a.r.length], L = hyp(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 7)); if (L < 1.5) continue;
    if ([[0, BX0], [0, BX1], [1, BZ0], [1, BZ1]].some(([x, v]) => Math.abs(p[x] - v) < 62 && Math.abs(p[x] - q[x]) < .1)) continue;
    for (let j = 0; j < n; j++) { const s = [lerp(p[0], q[0], j / n), lerp(p[1], q[1], j / n)], e = [lerp(p[0], q[0], (j + 1) / n), lerp(p[1], q[1], (j + 1) / n)], mx = (s[0] + e[0]) / 2, mz = (s[1] + e[1]) / 2; let dup = false;
      for (const ox of [0, 2.5, -2.5]) for (const oz of [0, 2.5, -2.5]) if (seen.has(Math.floor((mx + ox) / 5) + ',' + Math.floor((mz + oz) / 5))) dup = true;
      if (dup || R() < .1 || onRoad(mx, mz, 3.6) || onRoad(...s, 1.4) || onRoad(...e, 1.4) || nearRail(mx, mz) < 5 || buildingAt(mx, mz)) continue; seen.add(Math.floor(mx / 5) + ',' + Math.floor(mz / 5));
      hedge(s, e, 1.5 + R() * .5, .6); if (R() < .11) hedgeTrees.push([mx, mz]); }
  }
}
function nearRail(x, z) { let d = 1e9; for (const r of rails) for (let i = 1; i < r.length; i++) { const v = segDist(x, z, { ax: r[i - 1][0], az: r[i - 1][1], bx: r[i][0], bz: r[i][1] }); if (v < d) d = v; } return d; }

// ---------- instanced models ----------
function merge(parts) { // [[geometry, colour, [x,y,z], [rx,ry,rz], [sx,sy,sz]], ...] to one vertex-coloured geometry
  const P = [], N = [], C = []; for (const [g0, c, t = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]] of parts) { const g = (g0.index ? g0.toNonIndexed() : g0.clone()).applyMatrix4(new T.Matrix4().compose(new T.Vector3(...t), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...s))), k = typeof c === 'function' ? null : col(c), a = g.attributes.position; P.push(...a.array); N.push(...g.attributes.normal.array); for (let i = 0; i < a.count; i++) { const q = k || c(a.getX(i), a.getY(i), a.getZ(i)); C.push(q.r, q.g, q.b); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
const box = (x, y, z) => new T.BoxGeometry(x, y, z), cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n);
function blob(r, d, seed) { const g = new T.IcosahedronGeometry(r, d), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), f = 1 + .13 * Math.sin(x * 3.1 / r + seed) * Math.cos(z * 2.7 / r + seed * 2) + .1 * Math.sin(y * 4 / r + seed); a.setXYZ(i, x * f, y * f * .9, z * f); } const n = g.attributes.normal; for (let i = 0; i < a.count; i++) { const l = hyp(a.getX(i), a.getY(i), a.getZ(i)); n.setXYZ(i, a.getX(i) / l, a.getY(i) / l, a.getZ(i) / l); } return g; }
const leafC = (lo, hi, y0, y1) => (x, y) => col(lo).lerp(col(hi), clamp((y - y0) / (y1 - y0), 0, 1));
function treeGeos(q) { const L = leafC('#35521f', '#7ea044', 2, 8.5), D = leafC('#2c4a24', '#54803a', 1, 9); return [
  merge([[cyl(.18, .32, 3.4, 6), '#5b4a3a', [0, 1.7, 0]], [blob(2.4, q, 1), L, [0, 5.4, 0]], [blob(1.8, q, 3), L, [1.4, 4.4, .5]], [blob(1.7, q, 5), L, [-1.2, 4.6, -.9]], [blob(1.4, q, 7), L, [.1, 7.1, .2]]]),
  merge([[cyl(.14, .24, 3, 6), '#7a705f', [0, 1.5, 0]], [blob(1.5, q, 2), L, [0, 3.8, 0], [0, 0, 0], [1, 1.3, 1]], [blob(1.25, q, 4), L, [.3, 6, .1], [0, 0, 0], [1, 1.35, 1]]]),
  merge([[cyl(.16, .24, 2, 6), '#5b4636', [0, 1, 0]], [new T.ConeGeometry(2, 3.6, 8), D, [0, 3, 0]], [new T.ConeGeometry(1.55, 3.2, 8), D, [0, 5, 0]], [new T.ConeGeometry(1, 2.8, 8), D, [0, 7, 0]]]),
  merge([[blob(.9, q, 6), leafC('#33521f', '#6c9140', 0, 1.6), [0, .6, 0]]])]; }
function farGrove(list) { // every distant tree in one area as a single shape, whatever its kind, so it takes one drawing instead of four
  let n = 0, t = 0; const G = list.map(([im, g]) => { const u = unique(g); n += u.v.length * im.count; t += u.I.length * im.count; return [im, g, u]; }), P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint16Array(n * 4), I = new (n < 65536 ? Uint16Array : Uint32Array)(t); let k = 0, at = 0;
  for (const [im, g, u] of G) { const p = g.attributes.position, q = g.attributes.normal, c = g.attributes.color, M4 = im.instanceMatrix.array, K = im.instanceColor.array; for (let i = 0; i < im.count; i++) { const o = i * 16, e = [0, 4, 8].map(j => M4[o + j] ** 2 + M4[o + j + 1] ** 2 + M4[o + j + 2] ** 2); for (const r of u.I) I[at++] = k + r;
    for (const v of u.v) { const x = p.getX(v), y = p.getY(v), z = p.getZ(v), a = q.getX(v) / e[0], b = q.getY(v) / e[1], d = q.getZ(v) / e[2]; let l = 0; const m = []; for (let j = 0; j < 3; j++) { P[k * 3 + j] = M4[o + j] * x + M4[o + 4 + j] * y + M4[o + 8 + j] * z + M4[o + 12 + j]; m[j] = M4[o + j] * a + M4[o + 4 + j] * b + M4[o + 8 + j] * d; l += m[j] ** 2; } l = Math.sqrt(l) || 1; for (let j = 0; j < 3; j++) { N[k * 4 + j] = Math.round(m[j] / l * 127); C[k * 4 + j] = Math.round(clamp(c.getComponent(v, j) * K[i * 3 + j], 0, 1) * 65535); } k++; } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('color', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(C, 4), 3, 0, true)); g.setIndex(new T.BufferAttribute(I, 1)); return new T.Mesh(freed(g), leafMat);
}
function unique(g) { // the corners of a small model, each listed once
  if (g.uniq) return g.uniq; const s = new Map(), v = [], I = [], A = [g.attributes.position, g.attributes.normal, g.attributes.color], n = g.index ? g.index.count : A[0].count; for (let i = 0; i < n; i++) { const q = g.index ? g.index.getX(i) : i, k = A.map(a => [0, 1, 2].map(j => Math.round(a.getComponent(q, j) * 1e4))).join(); let r = s.get(k); if (r === undefined) { s.set(k, r = v.length); v.push(q); } I.push(r); } return g.uniq = { v, I };
}
function farTrees() { const L = leafC('#35521f', '#7ea044', 2, 8.5), D = leafC('#2c4a24', '#54803a', 1, 9), t = [cyl(.2, .3, 3.6, 4), '#5b4a3a', [0, 1.8, 0]]; return [ // the same trees seen from far off
  merge([t, [blob(2.7, 0, 1), L, [.2, 5.2, 0]], [blob(1.9, 0, 7), L, [-.2, 7, .2]]]), merge([t, [blob(1.4, 0, 2), L, [0, 5.4, 0], [0, 0, 0], [1, 2, 1]]]),
  merge([[new T.ConeGeometry(2, 7.4, 6), D, [0, 4.7, 0]]]), merge([[blob(.9, 0, 6), leafC('#33521f', '#6c9140', 0, 1.6), [0, .6, 0]]])]; }
const treeChunks = [];
function buildTrees(scene) {
  const spots = [], tk = new Grid(8), put = (x, z, k, s) => { if (x < BX0 - 50 || x > BX1 + 50 || z < BZ0 - 50 || z > BZ1 + 50 || onRoad(x, z, k === 3 ? .8 : 1.4) || buildingAt(x, z) || nearRail(x, z) < 5 || wetAt(x, z, k === 3 ? 1 : .7) || dropH(x, z) < -.2 || inPark(x, z, 1)) return; if (k < 3) { let bad = false; tk.near(x, z, 3, t => { if (hyp(t.x - x, t.z - z) < 3) bad = true; }); buildG.near(x, z, 2.5, b => { if (inPoly(b.r, x + 2, z) || inPoly(b.r, x - 2, z) || inPoly(b.r, x, z + 2) || inPoly(b.r, x, z - 2)) bad = true; }); if (bad) return; tk.add(x, z, x, z, { x, z }); addSeg(solidG, [x, z], [x + .01, z], { h: 4, t: 't', w: .3 * s }); } spots.push([x, z, k, s]); };
  const real = !OFF; if (real) for (let i = 0; i < TREES.length; i += 4) { // where the survey found them, as tall and wide as it measured
    let x = TREES[i] / 10, z = TREES[i + 1] / 10; const h = TREES[i + 2] / 5, r = TREES[i + 3] / 10, q = (TREES[i] * 7 + TREES[i + 1] * 13 & 1023) / 1023, k = h < 4.5 ? 3 : h / r > 4.4 ? q < .3 ? 2 : 1 : 0; if (x < BX0 - 50 || x > BX1 + 50 || z < BZ0 - 50 || z > BZ1 + 50) continue;
    const free = (x, z) => !onRoad(x, z, k === 3 ? 1.9 + Math.min(r, 1.2) * .5 : 2.2) && !buildingAt(x, z) && nearRail(x, z) > 4 && !wetAt(x, z, k === 3 ? Math.min(r, 1.2) : .7) && dropH(x, z) > -.2 && !inPark(x, z, 1); if (!free(x, z)) { let ok = false; const wet = wetAt(x, z, 1.2), J = wet ? 80 : 25; for (let j = 1; j < J && !ok; j++) { const a = j * 2.4, d = (wet ? Math.max(r * .9, 7) : r * .9) * Math.sqrt(j / (J - 1)), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (free(u, v)) { x = u; z = v; ok = true; } } if (!ok) continue; }
    const sy = h / [8.8, 8, 8.4, 1.5][k], sx = clamp(r / [2.8, 1.4, 2.1, 1.05][k], sy * .55, sy * 1.7); if (k < 3) addSeg(solidG, [x, z], [x + .01, z], { h: 4, t: 't', w: Math.min(.5, .3 * sx) }); spots.push([x, z, k, sx, sy]); }
  else for (let i = 0; i < W.t.length; i += 2) put(W.t[i] / 10, W.t[i + 1] / 10, R() < .7 ? 0 : 1, .8 + R() * .5);
  if (!real) for (const [x, z] of hedgeTrees) put(x + R() - .5, z + R() - .5, R() < .8 ? 0 : 1, .8 + R() * .7);
  const scatter = (r, per, kf, max = 400) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, z] of r) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, z); d = Math.max(d, z); } const n = Math.min(max * 3, (c - a) * (d - b) / per); for (let i = 0; i < n; i++) { const x = lerp(a, c, R()), z = lerp(b, d, R()); if (inPoly(r, x, z)) { const k = kf(), s = .7 + R() * .6; if (!real || k === 3) put(x, z, k, s); } } };
  for (const a of areas) if (a.k === 'wood') scatter(a.r, 48, () => R() < .62 ? 0 : R() < .5 ? 1 : R() < .6 ? 2 : 3); else if (a.k === 'scrub') scatter(a.r, 30, () => R() < .15 ? 1 : 3); else if (a.k === 'park' || a.k === 'cemetery') scatter(a.r, 700, () => R() < .7 ? 0 : 2); else if (a.k === 'residential') scatter(a.r, 330, () => { const q = R(); return q < .55 ? 3 : q < .8 ? 1 : q < .92 ? 0 : 2; }, 120); else if (a.k === 'garden' || a.k === 'allotments') scatter(a.r, 60, () => 3);
  const cells = new Map(), ch = new Map(), geos = [0, 1, 2, 3].map(k => cardTree(k, 40 + k)), far = OFF ? treeGeos(0) : farTrees(), m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), c = new T.Color();
  for (const s of spots) { const k = Math.floor(s[0] / 260) + ',' + Math.floor(s[1] / 260) + ',' + s[2]; if (!ch.has(k)) ch.set(k, []); ch.get(k).push(s); }
  for (const l of ch.values()) { const im = new T.InstancedMesh(geos[l[0][2]], cardMat, l.length); l.forEach(([x, z, , s, sy], i) => { m.compose(new T.Vector3(x, -.05, z), q.setFromAxisAngle(up, R() * 6.28), new T.Vector3(s, sy || s * (.9 + R() * .25), s)); im.setMatrixAt(i, m); im.setColorAt(i, c.setHSL(.2 + R() * .06, .3, .72 + R() * .25)); }); im.receiveShadow = true; im.computeBoundingSphere(); im.cx = Math.floor(l[0][0] / 260) * 260 + 130; im.cz = Math.floor(l[0][1] / 260) * 260 + 130; scene.add(im); treeChunks.push(im); const ck = im.cx + ',' + im.cz; if (!cells.has(ck)) cells.set(ck, []); cells.get(ck).push([im, far[l[0][2]]]); }
  for (const l of cells.values()) { const lo = farGrove(l); scene.add(lo); for (const [im] of l) im.lo = lo; }
  return spots.length;
}

// ---------- lettering: one texture atlas for shop boards and street nameplates ----------
const signM = { p: [], n: [], u: [] }; let sg, sigN = 0; const SW = 512, SH = 64;
const sigC = document.createElement('canvas'); sigC.width = 2048; sigC.height = 4096;
function sign(text, fg, bg, plate) {
  sg = sg || sigC.getContext('2d'); const i = sigN++, x = i % 4 * SW, y = Math.floor(i / 4) * SH; sg.fillStyle = bg; sg.fillRect(x, y, SW, SH); if (plate) { sg.strokeStyle = fg; sg.lineWidth = 4; sg.strokeRect(x + 5, y + 5, SW - 10, SH - 10); }
  let s = plate ? 40 : 42; sg.textAlign = 'center'; sg.textBaseline = 'middle'; const f = plate ? '900 ' : '700 '; do sg.font = f + s-- + 'px Overpass,"Gill Sans",sans-serif'; while (sg.measureText(text).width > SW - 36 && s > 12); sg.fillStyle = fg; sg.fillText(text, x + SW / 2, y + SH / 2 + 4); const w = sg.measureText(text).width;
  return { x: x / 2048, y: 1 - (y + 1.5) / 4096, w: SW / 2048, h: (SH - 3) / 4096, asp: SW / SH, tw: w / SH };
}
const SIGNED = []; // where every sign hangs, so a signed building is never offered as a home
function board(s, x, y, z, nx, nz, w, h) { SIGNED.push([x - nx * .9, z - nz * .9]); // facing normal (nx,nz)
  const rx = nz * w / 2, rz = -nx * w / 2, P = [[x - rx, y - h / 2, z - rz], [x + rx, y - h / 2, z + rz], [x + rx, y + h / 2, z + rz], [x - rx, y + h / 2, z - rz]], U = [[s.x, s.y - s.h], [s.x + s.w, s.y - s.h], [s.x + s.w, s.y], [s.x, s.y]];
  const lv = floorAt(x, z); for (const p of P) p[1] = onFloor(lv, p); for (const i of [0, 1, 2, 0, 2, 3]) { signM.p.push(...P[i]); signM.n.push(nx, 0, nz); signM.u.push(...U[i]); }
}
const shopAt = {}, placed = [], PLATES = [];
function wallPlate(a, dx, dz, g, hw) { // in tight streets the nameplate is screwed to the wall, clear of any shopfront
  const ox = dz * g, oz = -dx * g; let best = null, bs = 1e9; for (const k of [3, 6, 9]) { const px = a[0] + dx * k, pz = a[1] + dz * k; solidG.near(px, pz, hw + 5, s => { if (s.t !== 'b' || s.nx === undefined || s.nx * ox + s.nz * oz > -.9) return; const L = hyp(s.bx - s.ax, s.bz - s.az); if (L < 2.6) return; const tx = (s.bx - s.ax) / L, tz = (s.bz - s.az) / L, m = clamp((px - s.ax) * tx + (pz - s.az) * tz, 1.1, L - 1.1), x = s.ax + tx * m, z = s.az + tz * m, al = (x - a[0]) * dx + (z - a[1]) * dz, out = (x - a[0]) * ox + (z - a[1]) * oz; if (al < 1 || al > 14 || out < hw + .2 || out > hw + 3.4 || onRoad(x, z, 0)) return; for (const t of [-.9, 0, .9]) if (buildingAt(x + tx * t + s.nx * .3, z + tz * t + s.nz * .3)) return; const b = buildingAt(x - s.nx * .4, z - s.nz * .4); if (!b || b.h < 3) return; if (DOORS.some(d => hyp(d.x - x, d.z - z) < (d.m1 - d.m0) / 2 + 1 && d.e.nx * s.nx + d.e.nz * s.nz > .9)) return; const sc = al + out * .5; if (sc < bs) { bs = sc; best = { x, z, nx: s.nx, nz: s.nz }; } }); } return best;
}
const shopLights = []; // light spilling from shop windows after dark
function buildSigns() {
  const PAL = [['#fff', '#23403a'], ['#fff', '#5b1f2c'], ['#2a1d18', '#e9dcc0'], ['#fff', '#1f3557'], ['#f6e6a8', '#1f2220'], ['#fff', '#6a3d72'], ['#20302a', '#d6e2d3']];
  for (const [n, x, z, bi] of W.p) { if (DONE[n]) { shopAt[n] = DONE[n]; continue; } if (FACTS[bi] && FACTS[bi].nosign) { const e = EDGES[bi].e; let q = on(e, .5, 2.2, 0); if (bi === 0) { const g = near(0, 147.7, 65.25); q = on(g, .5, 2.2, 0); } shopAt[n] = [q[0], q[2]]; continue; }
    const best = bestWall(x, z, bi);
    if (!best) continue; { const x = lerp(best.p[0], best.q[0], best.tt), z = lerp(best.p[1], best.q[1], best.tt); if (placed.some(q => hyp(q[0] - x, q[1] - z) < 3.6)) { shopAt[n] = [x + best.nx * 2.2, z + best.nz * 2.2]; continue; } placed.push([x, z]); }
    const jay = n === "Jay's Place", fs = best.b.sf && SHOP[best.b.sf[Math.min(best.b.sf.length - 1, Math.floor((best.p[0] > best.q[0] ? 1 - best.tt : best.tt) * best.b.sf.length))]], s = sign(jay ? "JAY'S PLACE" : n, ...(jay ? ['#1b4fb0', '#f7f7f4'] : fs ? [col(fs).g > .3 ? '#1c1f24' : '#f4efe0', fs] : pick(PAL, (n.length * 7 + n.charCodeAt(1)) % 97 / 97))), w = jay ? 5.8 : Math.min(best.L * .9, n.length > 28 ? 8.5 : 3.8), h = w / s.asp, e = best, cx = lerp(e.p[0], e.q[0], e.tt), cz = lerp(e.p[1], e.q[1], e.tt), y = Math.min(2.72, e.b.h - .3); board(s, cx + e.nx * .1, y, cz + e.nz * .1, e.nx, e.nz, w, h); shopLights.push([cx + e.nx * 1.5, 2.3, cz + e.nz * 1.5]); shopAt[n] = [cx + e.nx * 2.2, cz + e.nz * 2.2];
  }
  const by = new Map(); for (const r of roads) if (r.name) { if (!by.has(r.name)) by.set(r.name, []); by.get(r.name).push(r); } streets = by;
  for (const [n, l] of by) { const s = sign(n, '#17140f', '#f6f4ec', 1), ends = []; for (const r of l) for (const e of [[r.p[0], r.p[1]], [r.p[r.p.length - 1], r.p[r.p.length - 2]]]) { const nd = node(e[0]); if (nd.adj.some(a => a.r.name !== n && a.r.c < 5)) ends.push([...e, r]); }
    let c = 0; for (const [a, b, r] of ends) { if (c > 2) break; const L = hyp(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, o = HW[r.c] + 2.1; let done = false; for (const g of [1, -1]) { if (done) break; const W1 = wallPlate(a, dx, dz, g, HW[r.c]); if (W1) { done = true; c++; board(s, W1.x + W1.nx * .07, 2.62, W1.z + W1.nz * .07, W1.nx, W1.nz, 1.7, .21); PLATES.push([n, W1.x, W1.z, 1]); continue; } const x = a[0] + dx * 6.5 + dz * o * g, z = a[1] + dz * 6.5 - dx * o * g; if (onRoad(x, z, .3) || [-1.1, -.55, 0, .55, 1.1].some(t => [-.3, 0, .3].some(w => buildingAt(x + dx * t + dz * w, z + dz * t - dx * w)))) continue; done = true; c++; PLATES.push([n, x, z, 0]); const nx = dz * g, nz = -dx * g; board(s, x - nx * .03, .75, z - nz * .03, -nx, -nz, 1.9, .24); board(s, x + nx * .03, .75, z + nz * .03, nx, nz, 1.9, .24); for (const k of [-.75, .75]) { M.at(x, z); M.box(x + dx * k, z + dz * k, 0, .035, .035, 0, .9, col('#3a3a3a'), 7, 0, 1); } } } }
  if (MAP2) schoolGate(); const st = sign('Wem', '#1c1c1c', '#ffffff'); for (const [x, z] of [[416, -52], [428, -82]]) { const d = railDir(x, z); for (const g of [1, -1]) board(st, x + d[1] * .04 * g, 2.1, z - d[0] * .04 * g, d[1] * g, -d[0] * g, 2.8, .35); M.at(x, z); M.box(x, z, 0, .05, .05, 0, 1.95, col('#444'), 7, 0, 1); }
  const used = Math.ceil(sigN / 4) * SH, sheet = document.createElement('canvas'); sheet.width = 2048; sheet.height = used; sheet.getContext('2d').drawImage(sigC, 0, 0); sigC.width = sigC.height = 0; for (let i = 1; i < signM.u.length; i += 2) signM.u[i] = 1 - (1 - signM.u[i]) * 4096 / used; // keep only the filled part of the sheet
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(signM.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(signM.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(signM.u, 2)); const tx = once(new T.CanvasTexture(sheet)); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  return new T.Mesh(g, new T.MeshLambertMaterial({ map: tx, side: T.DoubleSide }));
}
let streets = new Map();
function railDir(x, z) { let b = [0, 1], bd = 1e9; for (const r of rails) for (let i = 1; i < r.length; i++) { const d = segDist(x, z, { ax: r[i - 1][0], az: r[i - 1][1], bx: r[i][0], bz: r[i][1] }); if (d < bd) { bd = d; const L = hyp(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); b = [(r[i][0] - r[i - 1][0]) / L, (r[i][1] - r[i - 1][1]) / L]; } } return b; }

// ---------- vehicles ----------
function prism(prof, hw) { // side profile [[z,y],...] pulled out to half width hw(y)
  const P = [], at = (p, s) => [s * hw(p[1]), p[1], p[0]], flip = ringArea(prof) < 0 ? -1 : 1;
  const tri = (a, b, c, n) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; const d = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2]; P.push(...a, ...(d < 0 ? c : b), ...(d < 0 ? b : c)); };
  for (const [a, b, c] of T.ShapeUtils.triangulateShape(prof.map(p => new T.Vector2(...p)), [])) for (const g of [-1, 1]) tri(at(prof[a], g), at(prof[b], g), at(prof[c], g), [g, 0, 0]);
  prof.forEach((a, i) => { const b = prof[(i + 1) % prof.length], n = [0, -(b[0] - a[0]) * flip, (b[1] - a[1]) * flip], q = [at(a, -1), at(a, 1), at(b, 1), at(b, -1)]; tri(q[0], q[1], q[2], n); tri(q[0], q[2], q[3], n); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
const wheel = (x, z, r, w) => [[cyl(r, r, w, 10), '#17171a', [x, r, z], [0, 0, Math.PI / 2]], [cyl(r * .58, r * .58, w + .03, 6), '#9a9da3', [x, r, z], [0, 0, Math.PI / 2]]];
function trim(L, hw, y) { const o = []; for (const s of [-1, 1]) { o.push([box(.34, .15, .06), '#f4f4ea', [s * (hw - .26), y, L + .005]], [box(.3, .16, .06), '#a5121a', [s * (hw - .24), y + .1, -L - .005]]); } o.push([box(.52, .12, .04), '#f3f3ee', [0, y - .17, L + .02]], [box(.52, .12, .04), '#f2c21b', [0, y - .1, -L - .02]], [box(hw * 1.9, .16, .1), '#26272b', [0, .34, L - .02]], [box(hw * 1.9, .16, .1), '#26272b', [0, .34, -L + .02]]); return o; }
function carGeos() {
  const W1 = '#ffffff', tp = (a, b, y0, y1) => y => lerp(a, b, clamp((y - y0) / (y1 - y0), 0, 1)), ws = (x, z, r, w) => [...wheel(-x, z, r, w), ...wheel(x, z, r, w), ...wheel(-x, -z, r, w), ...wheel(x, -z, r, w)];
  const mk = (L, low, glass, roof, hb, ht, yb, yt, wz) => [merge([[prism(low, tp(hb - .05, hb, .3, .6)), W1], [prism(roof, tp(ht + .03, ht, yt - .05, yt + .06)), W1], ...[-1, 1].map(s => [box(.16, .12, .1), W1, [s * (hb + .06), yb + .08, .75]])]), merge([[prism(glass, tp(hb - .06, ht, yb, yt)), '#1b242c'], ...ws(hb - .1, wz, .32, .2), ...trim(L, hb, .68)])];
  const hatch = mk(2, [[-2, .28], [-2.02, .8], [-1.92, .98], [.8, .99], [1.75, .84], [2.02, .64], [2, .28]], [[-1.88, .96], [-1.42, 1.42], [.05, 1.45], [.92, .96]], [[-1.55, 1.38], [-1.42, 1.47], [.02, 1.5], [.18, 1.4]], .86, .64, .96, 1.42, 1.25);
  const estate = mk(2.3, [[-2.3, .28], [-2.32, .82], [-2.25, 1], [.85, .99], [2, .84], [2.32, .64], [2.3, .28]], [[-2.2, .97], [-1.95, 1.43], [.1, 1.46], [1, .97]], [[-2.05, 1.38], [-1.95, 1.48], [.08, 1.51], [.24, 1.4]], .9, .68, .97, 1.43, 1.4);
  const van = [merge([[prism([[-2.6, .32], [-2.6, 2.25], [1.0, 2.28], [1.25, 2.15], [1.72, 1.2], [2.45, 1.0], [2.6, .8], [2.6, .32]], tp(.98, .9, .5, 2.2)), W1]]), merge([[prism([[.45, 1.22], [.5, 1.95], [1.2, 1.97], [1.55, 1.22]], tp(.99, .945, 1.2, 1.95)), '#1b242c'], [box(1.6, .02, .02), '#1b242c', [0, 1.6, 1.6]], [box(1.62, .95, .03), '#1b242c', [0, 1.7, 1.52], [-.46, 0, 0]], ...ws(.88, 1.65, .36, .24), ...trim(2.6, .95, .78)])];
  const tractor = [merge([[box(.8, .7, 1.7), W1, [0, 1.25, .95]], [box(1.5, .1, 1.5), W1, [0, 2.62, -.75]], ...[-1, 1].map(s => [box(.45, .1, 1.5), W1, [s * .85, 1.72, -.95]])]), merge([[box(1.3, 1.25, 1.3), '#26323a', [0, 1.95, -.75]], [box(.55, .4, 3), '#2a2a2c', [0, .8, .3]], [cyl(.05, .05, 1, 8), '#2a2a2c', [.32, 2, 1.2]], ...wheel(-.85, -.95, .85, .45), ...wheel(.85, -.95, .85, .45), ...wheel(-.72, 1.3, .5, .3), ...wheel(.72, 1.3, .5, .3), [box(.18, .14, .05), '#f4f4ea', [-.25, 1.4, 1.82]], [box(.18, .14, .05), '#f4f4ea', [.25, 1.4, 1.82]]])];
  return [hatch, estate, van, tractor];
}
const CAR = [{ n: 'hatchback', top: 33, acc: 7.5, L: 2, w: .9, turn: 2.1 }, { n: 'estate car', top: 37, acc: 7, L: 2.3, w: .92, turn: 1.95 }, { n: 'van', top: 29, acc: 5.5, L: 2.6, w: 1, turn: 1.7 }, { n: 'tractor', top: 13, acc: 5, L: 1.9, w: 1.1, turn: 1.7 }];
const KEEPOUT = [[-1.6, 20, 6], [-44, -88, 7], [140.5, 62, 6], [-480, -64, 6], [975, 176, 13], [985, 172, 13]]; // left clear for chargers, the cash machine, the safehouse drive and trailers
function roomFor(x, z, h, w = 1.1) { // is there space here for a parked car, clear of buildings, walls and posts?
  const s = Math.sin(h), c = Math.cos(h); let ok = true; for (const f of [-2.7, -1.35, 0, 1.35, 2.7]) for (const l of [-w, 0, w]) if (buildingAt(x + s * f + c * l, z + c * f - s * l)) return false;
  for (const f of [-1.8, 0, 1.8]) solidG.near(x + s * f, z + c * f, 2, g => { if (ok && segDist(x + s * f, z + c * f, g) < w + .1 + (g.w || 0)) ok = false; }); return ok;
}
function parkingSpots() {
  const o = []; const free = (x, z, h) => !o.some(c => hyp(c.x - x, c.z - z) < 2.5) && !KEEPOUT.some(k => hyp(k[0] - x, k[1] - z) < k[2]) && roomFor(x, z, h);
  for (const a of areas) if (a.k === 'parking') { let b = null, bl = 0; for (let i = 0; i < a.r.length; i++) { const p = a.r[i], q = a.r[(i + 1) % a.r.length], L = hyp(q[0] - p[0], q[1] - p[1]); if (L > bl) { bl = L; b = [p, q]; } } if (bl < 6) continue; const dx = (b[1][0] - b[0][0]) / bl, dz = (b[1][1] - b[0][1]) / bl, s = inPoly(a.r, (b[0][0] + b[1][0]) / 2 + dz, (b[0][1] + b[1][1]) / 2 - dx) ? 1 : -1;
    for (let v = 2.8; v < 70; v += 8.5) for (let u = 1.8; u < bl; u += 2.7) { const x = b[0][0] + dx * u + dz * v * s, z = b[0][1] + dz * u - dx * v * s; if (R() < .42 && inPoly(a.r, x, z) && inPoly(a.r, x + dz * 2, z - dx * 2) && inPoly(a.r, x - dz * 2, z + dx * 2) && !onRoad(x, z, 1) && free(x, z, Math.atan2(dz, -dx))) o.push({ x, z, h: Math.atan2(dz, -dx) + (R() < .5 ? Math.PI : 0) }); } }
  for (const r of roads) if (r.c === 2 && paved(r)) for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], L = hyp(b[0] - a[0], b[1] - a[1]); if (L < 14 || R() > .5) continue; const g = R() < .5 ? 1 : -1, t = .3 + R() * .4, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, x = lerp(a[0], b[0], t) + dz * g * 3.75, z = lerp(a[1], b[1], t) - dx * g * 3.75; if (free(x, z, Math.atan2(dx, dz)) && !onRoad(x, z, .3)) o.push({ x, z, h: Math.atan2(dx, dz) + (g < 0 ? Math.PI : 0) }); }
  return o;
}
