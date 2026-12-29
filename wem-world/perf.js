'use strict';
// Performance: keeps the frame rate steady by easing quality down and, unlike before, back up; and an optional monitor.
// Monitor: add ?perf to the address, or press F8. G.perf() in the console returns the slowest places seen so far.

// ---------- draw nothing for nothing: groups with no members on show are skipped before any set-up work ----------
let crowdIM = null;
function skipEmpty() {
  if (state === 'load') return; lookSight(); if (!crowdIM) { crowdIM = []; scene.traverse(o => { if (o.isInstancedMesh && !o.frustumCulled) crowdIM.push(o); }); }
  for (const m of crowdIM) m.layers.mask = m.count ? 1 : 0;
}

// ---------- out of sight: people, cars, sheep and peas well outside the view are not drawn (they carry on moving) ----------
const viewCone = { x: 0, z: 0, fx: 0, fz: 1, k: -2, drawn: 9, all: false };
function lookSight() { // the view, widened by 20 degrees each side so nothing appears late when you turn
  const e = cam.matrixWorld.elements, l = hyp(e[8], e[10]); viewCone.x = cam.position.x; viewCone.z = cam.position.z; if (viewCone.all || l < .5) { viewCone.k = -2; return; } viewCone.fx = -e[8] / l; viewCone.fz = -e[10] / l; viewCone.k = Math.cos(Math.min(3.1, Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) / l + .35));
}
const inSight = (x, z, near) => { const dx = x - viewCone.x, dz = z - viewCone.z, d = hyp(dx, dz); return d < near || (dx * viewCone.fx + dz * viewCone.fz) >= d * viewCone.k; }; // anything near still counts, for its shadow
function turned20() { const a = Math.atan2(viewCone.fx, viewCone.fz); if (Math.abs(ang(a - viewCone.drawn)) < .17) return false; viewCone.drawn = a; return true; }

// ---------- quality steps, cheapest loss first ----------
const QUAL = [{ r: 9 }, { r: 1.25 }, { r: 1.25, bloom: 0 }, { r: 1, bloom: 0 }, { r: 1, bloom: 0, grass: 0 }, { r: 1, bloom: 0, grass: 0, sun: 0 }, { r: .85, bloom: 0, grass: 0, sun: 0 }]; // the picture itself is softened last and least, because it blurs cars and lettering
const qual = { l: 0, t: 0, n: 0, good: 0, upAt: -1e9, hold: 0, wait: 30000 };
const fullRes = () => Math.min(devicePixelRatio, TOUCH ? 1.5 : 2) * OPT.res / 100;
function setQuality(l) {
  const q = QUAL[qual.l = l], r = Math.min(fullRes(), q.r), aa = OPT.aa === 2 && !l ? 4 : 0, s = OPT.sh > 0 && q.sun !== 0; post.bloom = !!OPT.glow && q.bloom !== 0; grassIM.visible = !!OPT.grass && q.grass !== 0; if (sun.castShadow !== s) sun.castShadow = s; post.final.uniforms.fx.value = OPT.aa ? 1 : 0;
  const px = Math.abs(renderer.getPixelRatio() - r) > .001; if (px) { post.aa = aa; renderer.setPixelRatio(r); size(); } else if ((post.aa || 0) !== aa) { post.aa = aa; sizePost(); }
}
const sameLook = (a, b) => { const f = fullRes(), A = QUAL[a], B = QUAL[b]; return Math.min(f, A.r) === Math.min(f, B.r) && !(OPT.aa === 2 && !a !== !b) && (!OPT.glow || A.bloom === B.bloom) && (!OPT.grass || A.grass === B.grass) && (!OPT.sh || A.sun === B.sun); };
function stepQuality(raw, now) { // looks at the average over about two seconds, so one hitch never costs any quality
  if (raw > 400) { qual.t = qual.n = 0; return; } qual.t += raw; qual.n++; if (qual.t < 1800 || qual.n < 20) return; const avg = qual.t / qual.n; qual.t = qual.n = 0;
  if (avg > (state === 'title' ? 60 : 37)) { qual.good = 0; let l = qual.l; while (l < QUAL.length - 1 && sameLook(l, l + 1)) l++; if (l < QUAL.length - 1) { if (now - qual.upAt < 15000) { qual.hold = now + qual.wait; qual.wait = Math.min(240000, qual.wait * 2); } setQuality(l + 1); } }
  else if (avg < (state === 'title' ? 42 : 25) && qual.l > 0 && now > qual.hold) { if (++qual.good >= 4) { qual.good = 0; let l = qual.l - 1; while (l > 0 && sameLook(l, qual.l)) l--; qual.upAt = now; setQuality(l); } } else qual.good = 0;
}

// ---------- monitor ----------
const mon = { on: false, f: [], s: [], d: [], places: new Map(), el: null, t: 0, calls: 0, tris: 0 };
function monitor(on) {
  if (on === mon.on) return; mon.on = on; if (!mon.el) { mon.el = document.createElement('pre'); mon.el.style.cssText = `position:fixed;left:8px;${innerWidth < 700 ? 'top:200px' : 'bottom:8px'};`+'margin:0;padding:8px 10px;background:#000b;color:#cfe;font:11px/1.45 monospace;z-index:99;pointer-events:none;border-radius:6px'; document.body.append(mon.el); } mon.el.hidden = !on;
  if (on) { mon.step = window.step; mon.draw = window.draw; renderer.info.autoReset = false; window.step = dt => { const t = performance.now(); mon.step(dt); mon.s.push(performance.now() - t); }; window.draw = () => { renderer.info.reset(); const t = performance.now(); mon.draw(); mon.d.push(performance.now() - t); mon.calls = renderer.info.render.calls; mon.tris = renderer.info.render.triangles; }; }
  else { window.step = mon.step; window.draw = mon.draw; renderer.info.autoReset = true; }
}
function stepMonitor(raw, now) {
  if (!mon.on || raw > 2000) return; mon.f.push(raw); if (now - mon.t < 1000) return; mon.t = now; const q = (a, p) => a.length ? a.sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : 0, med = q(mon.f, .5), p95 = q(mon.f, .95), avg = mon.f.reduce((a, b) => a + b, 0) / mon.f.length, w = streetName || 'Wem', o = mon.places.get(w) || { place: w, worst: 0, typical: 0, draws: 0 }; if (p95 > o.worst) { o.worst = Math.round(p95); o.typical = Math.round(med); o.draws = mon.calls; mon.places.set(w, o); }
  const near = l => l.filter(c => hyp(c.x - P.x, c.z - P.z) < 165).length, i = renderer.info, h = performance.memory;
  mon.el.textContent = `${(1000 / avg).toFixed(0)} fps   frame ${med.toFixed(0)} ms, worst ${p95.toFixed(0)} ms\ngame logic ${q(mon.s, .5).toFixed(1)} ms   drawing set-up ${q(mon.d, .5).toFixed(1)} ms\ndraws ${mon.calls}   triangles ${(mon.tris / 1000).toFixed(0)}k\npeople ${near(peds)}   cars ${near(cars)}   loose objects ${near(props)}\nshapes ${i.memory.geometries}   pictures ${i.memory.textures}   street squares ${TILES.size}\nmemory ${h ? (h.usedJSHeapSize / 1e6).toFixed(0) + ' MB' : 'not reported'}   quality step ${qual.l} of ${QUAL.length - 1}   size ${renderer.getPixelRatio().toFixed(2)}`; mon.f = []; mon.s = []; mon.d = [];
}
addEventListener('keydown', e => { if (e.code === 'F8') { e.preventDefault(); monitor(!mon.on); } });
