// Realistic townspeople: every other passer-by. ?people=all makes it everyone, ?people=0 goes back to the plain figures.
// Models and movements: Microsoft Rocketbox (MIT, see people/LICENSE-Rocketbox.md). Loaded after fx.js, before wemhigh.js.
const REAL = (m => !m ? 1 : m[1] === '0' ? 0 : m[1] === 'all' ? 2 : 1)(/[?&]people(?:=(\w+))?(?=&|$)/.exec(location.search));
const FOLK = [], realP = []; // the three models; the passers-by who use them
// Outfits: [top, bottoms, hair, skin] as colour multipliers for each model; null keeps the photographed colour.
const OUTFIT = [
  [[null, null, null, 1], ['#5d7ea6', '#4a4338', '#d8d8dc', .97], ['#7c9268', '#3c4250', '#8a7258', 1], ['#a65a52', '#6a6458', '#f0f0f2', .93], ['#8d8d92', '#2f3440', '#5a4634', .74]],
  [[null, null, null, 1], ['#4f8a86', '#33384a', '#6a4a30', .97], ['#a8506a', '#5a5248', '#c9b48c', 1], ['#c9a35a', '#39424e', '#3a2c22', .72], ['#6d6a9c', '#2c2d33', '#b0b0b4', .95]],
  [[null, null, null, 1], ['#8a2f38', '#3a4152', '#4a3524', 1], ['#3f6b52', '#5b5a58', '#a87f4c', .97], ['#c4c6ca', '#27313f', '#2a211b', .62], ['#c98a3c', '#30323a', '#1f1a17', .8]]];
function folkMat(map, cut, [a, b, h, k]) { // one outfit: recolours cloth and hair but leaves faces and hands alone
  const m = patch(new T.MeshLambertMaterial({ map, color: new T.Color(1.2, 1.2, 1.2), alphaTest: cut ? .45 : 0, side: cut ? T.DoubleSide : T.FrontSide }), [['vec3', 'LP', 1]], 'v_LP=position;',
    `vec3 b0=diffuseColor.rgb;float lum=dot(b0,vec3(.3,.59,.11)),sk=smoothstep(1.22,1.45,b0.r/(b0.g+.002))*smoothstep(1.08,1.25,b0.g/(b0.b+.002))*smoothstep(.05,.12,lum)*(1.-smoothstep(2.6,3.4,b0.r/(b0.g+.002)));
    if(v_LP.y>1.42){if(uHair.r>=0.&&v_LP.y>1.5)diffuseColor.rgb=mix(mix(b0,uHair*(lum*2.4+.02),.8),b0,sk);}else if(v_LP.y>.93){if(uTop.r>=0.)diffuseColor.rgb=mix(mix(b0,uTop*(lum*1.7+.03),.85),b0,sk);}else if(v_LP.y>.11&&uLeg.r>=0.)diffuseColor.rgb=mix(mix(b0,uLeg*(lum*1.7+.03),.85),b0,sk);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(uTone,uTone*uTone*(.4+.6*uTone)+(1.-uTone)*.35,uTone*uTone*uTone+(1.-uTone)*.2),sk);refl=.03*sk;`), base = m.onBeforeCompile;
  const u = c => ({ value: c ? col(c) : new T.Color(-1, -1, -1) }), U = { uTopC: u(a), uLegC: u(b), uHairC: u(h), uTone: { value: k } };
  m.onBeforeCompile = s => { base(s); Object.assign(s.uniforms, U); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTopC,uLegC,uHairC;uniform float uTone;').replace(/uTop\.r|uTop\*/g, q => q.replace('uTop', 'uTopC')).replace(/uLeg\.r|uLeg\*/g, q => q.replace('uLeg', 'uLegC')).replace(/uHair\.r|uHair\*/g, q => q.replace('uHair', 'uHairC')); }; return m;
}
async function loadPeople() {
  if (!REAL) return;
  try {
    const { GLTFLoader } = await import('./lib/GLTFLoader.js'), L = new GLTFLoader(), small = matchMedia('(pointer:coarse)').matches;
    FOLK.push(...await Promise.all([1, 2, 3].map(async i => {
      const [g, img] = await Promise.all([L.loadAsync(`people/p${i}.glb?v=67`), new T.ImageLoader().loadAsync(`people/p${i}.webp?v=67`)]);
      let src = img; if (small) { src = document.createElement('canvas'); src.width = img.width / 2; src.height = img.height / 2; src.getContext('2d').drawImage(img, 0, 0, src.width, src.height); }
      const map = new T.Texture(src); map.flipY = false; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; map.needsUpdate = true; once(map);
      const lod = []; let sk; g.scene.updateMatrixWorld(true); g.scene.traverse(m => { if (m.isSkinnedMesh) { lod[+m.name.slice(3)] = m.geometry; sk = m.skeleton; } });
      const B = sk.bones, par = B.map(b => B.indexOf(b.parent)), up = par.map(p => new T.Vector3(0, 1, 0).applyQuaternion(p < 0 ? bq.identity() : B[p].getWorldQuaternion(bq).invert())), out = par.map(p => new T.Vector3(0, 0, 1).applyQuaternion(p < 0 ? bq.identity() : B[p].getWorldQuaternion(bq).invert()));
      const clip = n => { const c = g.animations.find(a => a.name === n), q = B.map(b => c.tracks.find(t => t.name === b.name + '.quaternion').values), p = c.tracks.find(t => t.name.endsWith('.position')); return { q, p: p.values, n: p.times.length, d: c.duration }; };
      return { lod, B, par, up, out, inv: sk.boneInverses, walk: clip('walk'), idle: clip('idle'), stride: g.scene.userData.stride || g.scene.children[0]?.userData.stride || 1.5, ix: n => B.findIndex(b => b.name === n), side: par.map(p => new T.Vector3(1, 0, 0).applyQuaternion(p < 0 ? bq.identity() : B[p].getWorldQuaternion(bq).invert())), role: [0, 1, 3][i - 1], mats: OUTFIT[i - 1].map(v => folkMat(map, i === 2, v)) };
    })));
  } catch (e) { FOLK.length = 0; console.warn('Realistic people did not load, using the usual ones.', e); }
}
function castReal() { // give passers-by a body from the three models
  if (!FOLK.length) return; for (let i = 1, k = 0; i <= NP; i++) { if (REAL < 2 && i % 2 !== 1) continue; const n = k++, F = FOLK[n % FOLK.length], bones = F.B.map(b => { const c = new T.Bone(); c.position.copy(b.position); return c; }); let top; bones.forEach((b, j) => { if (F.par[j] < 0) top = b; else bones[F.par[j]].add(b); });
    const m = new T.SkinnedMesh(F.lod[2], F.mats[Math.floor(n / FOLK.length) % F.mats.length]); m.add(top); m.bindMode = 'attached'; m.bind(new T.Skeleton(bones, F.inv), new T.Matrix4()); m.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.25); m.receiveShadow = true; m.visible = false; scene.add(m); const p = peds[i]; p.real = { m, F, bones, run: Math.random() * 9, w: 0, wv: 0, neck: F.ix('Bip01_Neck'), head: F.ix('Bip01_Head'), ua: F.ix('Bip01_R_UpperArm'), fa: F.ix('Bip01_R_Forearm'), ub: F.ix('Bip01_L_UpperArm'), fb: F.ix('Bip01_L_Forearm'), hand: F.ix('Bip01_R_Hand'), ta: F.ix('Bip01_R_Thigh'), tb: F.ix('Bip01_L_Thigh'), ca: F.ix('Bip01_R_Calf'), cb: F.ix('Bip01_L_Calf'), sit: 0, ge: 0, ph: 0, br: 0, wide: .95 + ((n * 7) % 5) * .028 }; p.s = [.97, 1.03, .94, 1.0, 1.06][(n * 3) % 5] * (n % 3 === 1 ? .98 : 1); realP.push(p.real); }
}
const rq = new T.Quaternion(), rq2 = new T.Quaternion(), rq3 = new T.Quaternion();
function clipAt(c, j, f, q) { const a = Math.floor(f) % c.n * 4, b = (Math.floor(f) + 1) % c.n * 4, t = f - Math.floor(f), v = c.q[j], s = v[a] * v[b] + v[a + 1] * v[b + 1] + v[a + 2] * v[b + 2] + v[a + 3] * v[b + 3] < 0 ? -t : t; return q.set(v[a] * (1 - t) + v[b] * s, v[a + 1] * (1 - t) + v[b + 1] * s, v[a + 2] * (1 - t) + v[b + 2] * s, v[a + 3] * (1 - t) + v[b + 3] * s).normalize(); }
function poseReal(p) {
  const o = p.real, F = o.F, m = o.m, D = hyp(p.x - cam.position.x, p.z - cam.position.z), ease = clamp(p.v / .55, 0, 1), W = F.walk, I = F.idle, fw = (o.run / F.stride % 1) * W.n, fi = ((time + p.i * .7) / I.d % 1) * I.n; o.w = ease * ease * (3 - 2 * ease); o.wv += ((p.wave > 0 ? 1 : 0) - o.wv) * .12;
  m.visible = true; m.castShadow = D < 40; m.geometry = F.lod[D < 6 ? 0 : D < 24 ? 1 : 2]; m.position.set(p.x, p.y, p.z); m.rotation.y = p.h; m.scale.set(p.s * o.wide, p.s, p.s * o.wide); const wet = p.br && rain > .35 && !p.in, tw = (k, on) => o[k] += ((on ? 1 : 0) - o[k]) * .09; tw('sit', p.sit); tw('ge', p.talking); tw('ph', p.phone && !wet); tw('br', wet); const far = D > 34 && (tick + p.i) % 2; if (far && o.set) { hold(o, p); return; } o.set = 1;
  for (let j = 0; j < o.bones.length; j++) { const q = o.bones[j].quaternion; if (o.w <= 0) clipAt(I, j, fi, q); else { clipAt(W, j, fw, q); if (o.w < 1) { clipAt(I, j, fi, rq); q.slerp(rq, 1 - o.w); } } }
  for (const j of [o.neck, o.head]) o.bones[j].quaternion.premultiply(rq.setFromAxisAngle(F.up[j], p.look * .5)).premultiply(rq2.setFromAxisAngle(F.side[j], o.ph * .3 + (p.talking ? Math.sin(time * 2.7 + p.i) * .05 : 0)));
  if (o.wv > .02) { o.bones[o.ua].quaternion.premultiply(rq.setFromAxisAngle(F.out[o.ua], -1.3 * o.wv)); o.bones[o.fa].quaternion.premultiply(rq.setFromAxisAngle(F.out[o.fa], (-1.45 + Math.sin(time * 9) * .3) * o.wv)); }
  const turn = (j, a, w) => { if (j >= 0 && Math.abs(w) > .004) o.bones[j].quaternion.premultiply(rq.setFromAxisAngle(F[a][j], w)); }, hush = 1 - o.w, bend = (j, w, y = 0) => { if (j < 0 || Math.abs(w) + Math.abs(y) < .004) return; rq2.identity(); for (let k = F.par[j]; k >= 0; k = F.par[k]) rq2.premultiply(o.bones[k].quaternion); rq2.invert(); if (y) o.bones[j].quaternion.premultiply(rq.setFromAxisAngle(ax3.set(0, 1, 0).applyQuaternion(rq2), y)); o.bones[j].quaternion.premultiply(rq.setFromAxisAngle(ax3.set(1, 0, 0).applyQuaternion(rq2), w)); }; // bend: forwards or inwards as seen by the person, however the joint above is turned
  if (o.sit > .01) { turn(o.ta, 'side', -1.45 * o.sit); turn(o.tb, 'side', -1.4 * o.sit); turn(o.ca, 'side', 1.4 * o.sit); turn(o.cb, 'side', 1.32 * o.sit); bend(o.ua, -.45 * o.sit); bend(o.ub, -.45 * o.sit); bend(o.fa, -.55 * o.sit); bend(o.fb, -.55 * o.sit); }
  if (o.ge > .01) { const a = time * 2.3 + p.i, g = o.ge * hush; bend(o.ua, -(.28 + .16 * Math.sin(a)) * g); bend(o.fa, -(.95 + .4 * Math.sin(a * 1.31)) * g); bend(o.ub, -(.18 + .14 * Math.sin(a * .83 + 2)) * g); bend(o.fb, -(.7 + .4 * Math.sin(a * .97 + 1)) * g); }
  if (o.ph > .01) { bend(o.ua, -.55 * o.ph); bend(o.fa, -1.55 * o.ph, .5 * o.ph); } if (o.br > .01) { bend(o.ua, -.5 * o.br); bend(o.fa, -1.7 * o.br, .3 * o.br); }
  const at = (c, f, k) => { const a = Math.floor(f) % c.n, b = (a + 1) % c.n; return lerp(c.p[a * 3 + k], c.p[b * 3 + k], f % 1); }; o.bones[0].position.set(lerp(at(I, fi, 0), at(W, fw, 0), o.w), lerp(at(I, fi, 1), at(W, fw, 1), o.w) - .43 * o.sit, lerp(at(I, fi, 2), at(W, fw, 2), o.w) - .06 * o.sit); hold(o, p);
}
const ax3 = new T.Vector3(); let phoneIM = null; const hv = new T.Vector3(), hm = new T.Matrix4(), ho = new T.Object3D(); let phones = 0;
function hold(o, p) { // whatever is in their hand: an umbrella or a phone
  if ((o.br < .5 && o.ph < .5) || o.hand < 0) return; o.m.updateMatrixWorld(); hv.setFromMatrixPosition(o.bones[o.hand].matrixWorld); const s = Math.sin(p.h), c = Math.cos(p.h);
  if (o.br > .5) { const M = PT.brolly, n = pn.brolly, b = p.i * 3, a = M.instanceColor.array; if (n >= M.instanceMatrix.count) return; pn.brolly++; ho.position.set(hv.x + s * .06, hv.y + .34, hv.z + c * .06); ho.rotation.set(.1, p.h, .05, 'YXZ'); ho.updateMatrix(); M.setMatrixAt(n, ho.matrix); for (let i = 0; i < 3; i++) a[n * 3 + i] = M.base[b + i]; }
  else if (phones < 8) { phoneIM ||= (() => { const m = new T.InstancedMesh(box(.072, .148, .009), new T.MeshLambertMaterial({ color: '#14161a', emissive: '#6f8fb8', emissiveIntensity: .25 }), 8); m.frustumCulled = false; scene.add(m); return m; })(); ho.position.set(hv.x + s * .07, hv.y + .05, hv.z + c * .07); ho.rotation.set(-.75, p.h, 0, 'YXZ'); ho.updateMatrix(); phoneIM.setMatrixAt(phones++, ho.matrix); }
}
if (REAL) {
  const build0 = buildPeople, clear0 = clearPeople, gait0 = gait, person0 = posePerson;
  buildPeople = () => { build0(); castReal(); };
  clearPeople = () => { if (phoneIM) { phoneIM.count = phones; phoneIM.visible = phones > 0; phoneIM.instanceMatrix.needsUpdate = true; } phones = 0; clear0(); for (const o of realP) o.m.visible = false; };
  gait = (p, v, dt) => { gait0(p, v, dt); if (p.real) p.real.run += p.v * dt / p.s; };
  posePerson = (p, hide) => { if (!p.real) return person0(p, hide); if (!hide) poseReal(p); };
}
