// Life in town: money in the bank, getting hurt, your house, and the businesses' yards.
const CASHM = { x: 141, z: 63.6 }, HUB = { x: 96, z: -26 }, SAFE = { x: 0, z: 12 }, KENNEL = { x: 0, z: 12, h: 0 }, HPMAX = () => save.up?.includes('kitchen') ? 150 : 100;
const PRICE = { kitchen: 250, collar: 100, paint: 60 }, r2 = n => Math.round(n * 100) / 100, gbp = n => { n = r2(n); return '£' + (Number.isInteger(n) ? n : n.toFixed(2)); }, afford = n => save.cash + save.bank >= n - .001;
function pay(n) { const a = Math.min(save.cash, n); save.cash = r2(save.cash - a); save.bank = r2(save.bank - (n - a)); store(); hud(); } // pocket first, then the card
const gotSafe = () => !!save.house; // until you choose somewhere, you have no house

// ---------- built with the town: cash machine, café front, charging bays, trailer yard ----------
function lifeStatic() {
  { const e = near(0, 147.7, 65.25), m = 7.15, B = col('#1f5fa8'), D = col('#22262b'); slab(e, m - .5, m + .5, 0, 2.1, .32, B); slab(e, m - .42, m + .42, .75, 1.72, .345, D); slab(e, m - .27, m + .27, 1.22, 1.62, .36, col('#7fd0ff')); slab(e, m - .2, m + .2, .98, 1.1, .4, col('#c9ccce')); slab(e, m + .27, m + .36, 1.3, 1.36, .37, col('#58d66a')); const p = on(e, m / e.L, .34, 1.9), q = on(e, m / e.L, 1.5, 0); board(sign('CASH & DEPOSITS', '#ffffff', '#1f5fa8'), p[0], p[1], p[2], e.nx, e.nz, .96, .22); Object.assign(CASHM, { x: q[0], z: q[2] }); shopLights.push([q[0], 2.2, q[2]]); }
  { const e = near(457, -13, -95), L = e.L, G = col('#4f7d3a'), T2 = col('#5f4835'); M.at(e.p[0], e.p[1]); slab(e, .15, L - .15, 0, .5, .08, T2); slab(e, .15, L - .15, 2.35, 2.95, .12, G); face(e, [[.3, .02], [1.25, .02], [1.25, 2.2], [.3, 2.2]], .06, T2); face(e, [[.42, .9], [1.13, .9], [1.13, 2.05], [.42, 2.05]], .1, GLASS, 8, 0, .7, 1, 1); face(e, [[1.55, .62], [L - .3, .62], [L - .3, 2.2], [1.55, 2.2]], .06, WHITE); face(e, [[1.65, .72], [L - .4, .72], [L - .4, 2.1], [1.65, 2.1]], .1, GLASS, 8, 0, .5, 2, 1.4); face(e, [[L / 2 - .6, 3.7], [L / 2 + .6, 3.7], [L / 2 + .6, 4.9], [L / 2 - .6, 4.9]], .06, WHITE); face(e, [[L / 2 - .5, 3.8], [L / 2 + .5, 3.8], [L / 2 + .5, 4.8], [L / 2 - .5, 4.8]], .09, GLASS, 8, 0, .7, 1, 1);
    { const p = on(e, .5, .1, 3.3); board(sign('The Maltings Cafe', '#fdf8ea', '#4f7d3a'), p[0], p[1], p[2], e.nx, e.nz, 3.4, .48); } for (let i = 0; i < 6; i++) { const a = .2 + i * (L - .4) / 6, b = a + (L - .4) / 6, p = on(e, a / L, .1, 2.95), q = on(e, b / L, .1, 2.95), r = on(e, b / L, 1.15, 2.42), s = on(e, a / L, 1.15, 2.42), C = i % 2 ? WHITE : G; M.quad(p, q, r, s, [e.nx * .4, .9, e.nz * .4], C, [[0, 0], [1, 0], [1, 1], [0, 1]], 1, 1, 7, 0, 1); M.quad(s, r, q, p, [0, -1, 0], C, [[0, 0], [1, 0], [1, 1], [0, 1]], 1, 1, 7, 0, 1); } }
  { const X = -43.6, Z = -88, a = 0; M.at(X, Z); for (const d of [-2.8, 2.8]) { M.box(X, Z + d, a, .22, .16, 0, 1.65, col('#f2f4f5'), 7, 0, 1); M.box(X + .225, Z + d, a, .01, .12, 1.1, 1.45, col('#1c2630'), 7, 0, 1); M.box(X + .02, Z + d, a, .225, .17, .55, .68, col('#19b5a5'), 7, 0, 1); } M.box(X, Z, a, .05, .05, 0, 2.9, col('#59626a'), 7, 0, 1); const s = sign('fuuse  EV charging', '#ffffff', '#14756c'); board(s, X + .07, 2.62, Z, 1, 0, 1.9, .42); board(s, X - .07, 2.62, Z, -1, 0, 1.9, .42);
    for (const d of [-5.6, 0, 5.6]) M.quad([X + .5, .045, Z + d + .06], [X + 5.6, .045, Z + d + .06], [X + 5.6, .045, Z + d - .06], [X + .5, .045, Z + d - .06], [0, 1, 0], col('#19b5a5'), [[0, 0], [1, 0], [1, 1], [0, 1]], 1, 1, 7, 0, 1); shopLights.push([X + 1, 2.3, Z]); for (const d of [-2.8, 2.8]) block(X, Z + d, 0, .22, .16, 1.65); }
}
function block(x, z, a, hw, hl, h) { const s = Math.sin(a), c = Math.cos(a), P = [[-hw, -hl], [hw, -hl], [hw, hl], [-hw, hl]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]); for (let i = 0; i < 4; i++) addSeg(solidG, P[i], P[(i + 1) % 4], { h, t: 'w', w: .02 }); }
let safeM = null;
function buildLife() {
  const put = (g, x, z, a) => { const m = new T.Mesh(g, stdMat('refl=.12;')); m.position.set(x, 0, z); m.rotation.y = a; m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const wh = (z, w = 1.05) => [-1, 1].map(s => [cyl(.5, .5, .32, 14), '#1b1b1d', [s * w, .5, z], [0, 0, Math.PI / 2]]);
  const flat = c => merge([[box(2.5, .16, 9.6), '#4b4338', [0, 1.18, 0]], [box(2.54, .22, .12), c, [0, 1.2, 4.8]], [box(2.54, .22, .12), '#a51d22', [0, 1.2, -4.8]], ...[-1, 1].map(s => [box(.1, .26, 9.6), c, [s * 1.24, 1.06, 0]]), [box(2.5, 1.3, .1), c, [0, 1.85, 4.75]], ...wh(-3.9), ...wh(-2.7), ...[-1, 1].map(s => [box(.12, 1.1, .12), '#333', [s * .8, .55, 3.2]])]);
  const cab = merge([[box(2.4, 1.9, 2), '#c23a2c', [0, 2.05, 1.7]], [box(2.2, .8, .06), '#1a2229', [0, 2.45, 2.72]], [box(2.42, .7, 1), '#1a2229', [0, 2.45, 1.9]], [box(2.3, .45, .1), '#26282c', [0, 1.1, 2.72]], [box(1, .35, 5.4), '#26282c', [0, .85, 0]], [box(1.9, .5, 1.8), '#2f3236', [0, 1.1, -1.6]], ...wh(1.9), ...wh(-1.7), ...[-.8, .8].map(x => [box(.4, .2, .06), '#fff6d8', [x, 1.1, 2.79]])]);
  for (const [x, z, a, g, L] of [[968.6, 190, -.13, flat('#2b5c9c'), 4.9], [971, 206, -.13, flat('#d8a321'), 4.9], [994.2, 212, -.13, cab, 2.8]]) { put(g, x, z, a); block(x, z, a, 1.3, L, 2.4); }
  const tb = merge([[cyl(.42, .42, .04, 14), '#d9d4c6', [0, .74, 0]], [cyl(.04, .04, .74, 6), '#333', [0, .37, 0]], [cyl(.24, .24, .03, 10), '#333', [0, .02, 0]], ...[[-.8, 0], [.8, 0]].flatMap(([x, z]) => [[box(.4, .04, .4), '#4f7d3a', [x, .45, z]], [box(.04, .45, .4), '#4f7d3a', [x * 1.24, .68, z]], [box(.05, .45, .05), '#333', [x, .22, z]]])]); for (const [x, z] of [[-15.4, -93.6], [-15.8, -97.4]]) { put(tb, x, z, 1.5); block(x, z, 0, .4, .8, .8); }
  safeM = new T.Mesh(new T.RingGeometry(.75, .95, 28), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .8, depthWrite: false })); safeM.rotation.x = -Math.PI / 2; safeM.position.set(SAFE.x, .06, SAFE.z); scene.add(safeM); const b = safeM.clone(); b.material = safeM.material.clone(); b.material.color.set('#4fb4ff'); b.position.set(CASHM.x, .06, CASHM.z); scene.add(b);
  const p = shopAt['Banking Hub']; if (p) Object.assign(HUB, { x: p[0], z: p[1] }); buildDog();
}

// ---------- the bank ----------
function bankMenu(hub) {
  const c = save.cash, b = save.bank, o = [], mv = (n, t) => () => { save.cash = r2(save.cash - n); save.bank = r2(save.bank + n); store(); hud(); chime(); toast(n > 0 ? `${gbp(n)} paid in` : `${gbp(-n)} taken out`, `${gbp(save.bank)} in the bank, ${gbp(save.cash)} on you.`); if (t) bankMenu(hub); };
  if (c > 0) o.push({ t: `Pay in everything, ${gbp(c)}`, s: 'Safe if you get hurt', f: mv(c) }); if (c > 50) o.push({ t: 'Pay in £50', f: mv(50) }); for (const n of [20, 100]) if (b >= n) o.push({ t: `Take out ${gbp(n)}`, f: mv(-n) }); if (b > 0 && b !== 20 && b !== 100) o.push({ t: `Take out everything, ${gbp(b)}`, f: mv(-b) }); o.push({ t: 'Finish' });
  talk([[hub ? 'Banking Hub' : 'Cash machine', `You have ${gbp(c)} on you and ${gbp(b)} in the bank. Money in the bank is safe. Cash you are carrying can get lost if you are badly hurt.`]], null, o);
}

// ---------- getting hurt ----------
let hurtT = -99, hurtF = 0, downed = null;
function hurt(n, why) {
  if (state !== 'play' || n < 1) return; save.hp = Math.max(0, save.hp - n); hurtT = time; hurtF = Math.min(1, .35 + n / 60); hud(); if (save.hp <= 0) { downed = why || ' '; return; } if (n > 14 && why) toast('That hurt', why, 2.5);
}
function blackout(why) {
  const lost = save.cash; job = null; path = null; way = null; save.cash = 0; save.hp = Math.round(HPMAX() * .6); tod = (tod + 8) % 24; if (P.car) leave(); dogHome(); hudJob(); const s = gotSafe(); travel(s ? SAFE.x : 0, s ? SAFE.z : 12); if (s) goIn(true); hud(); store(); hurtF = 0;
  talk([['', `Everything goes black.${why ? ' ' + why : ''}`], ['', `${s ? 'You wake up on your own sofa. Somebody kind saw you home.' : 'You wake up on the High Street. Somebody kind sat with you.'} ${lost ? `The ${gbp(lost)} you were carrying is gone.` : 'You had no cash on you to lose.'}${save.bank ? ` The ${gbp(save.bank)} in the bank is safe.` : ''}`]]);
}

// ---------- your house ----------
function upMenu() {
  const o = [], buy = (k, t, s) => { if (save.up.includes(k)) return; o.push({ t: `${t}, ${gbp(PRICE[k])}`, s, f: () => { if (!afford(PRICE[k])) { toast(`That costs ${gbp(PRICE[k])}`, `You have ${gbp(save.cash + save.bank)} altogether.`); return; } pay(PRICE[k]); save.up.push(k); if (k === 'kitchen') { save.hp = HPMAX(); homeM.geometry.dispose(); homeM.geometry = homeGeo(); levelRoom(homeM, true); } store(); hud(); chime(); toast(t, s); } }); }; buy('kitchen', 'Put in a proper kitchen', 'Your health goes up to 150'); if (gotPet()) buy('collar', `A smart new collar for ${petName()}`, 'Sweet peas get sniffed out from much further off');
  o.push({ t: `Respray your car, ${gbp(PRICE.paint)}`, f: () => { const C = [['Pink', '#ff5c9e'], ['Black', '#17191d'], ['White', '#f1f1ee'], ['Racing green', '#1f4a35'], ['Gold', '#c79a3a'], ['Electric blue', '#1d62d6']]; talk([['', 'What colour?']], null, [...C.map(([n, c]) => ({ t: n, f: () => { if (!afford(PRICE.paint)) { toast(`That costs ${gbp(PRICE.paint)}`, `You have ${gbp(save.cash + save.bank)} altogether.`); return; } pay(PRICE.paint); paintCar(c); store(); toast('Freshly sprayed', n === 'Pink' ? 'Impossible to lose in a car park.' : 'It suits it.'); } })), { t: 'Never mind' }]); } }, { t: 'Leave it for now' });
  talk([['', 'What needs doing? You can pay in cash or by card.']], null, o);
}
function paintCar(c) { save.carC = c; cars[0].col = c; cars[0].rgb = null; }

// ---------- every moment ----------
function stepLife(dt) {
  if (downed) { const w = downed; downed = null; return blackout(w); }
  if (time - hurtT > 8 && save.hp < HPMAX()) { const a = Math.floor(save.hp); save.hp = Math.min(HPMAX(), save.hp + dt * .9); if (Math.floor(save.hp) !== a) hud(); } hurtF = Math.max(0, hurtF - dt * 1.3); const e = $('hurt'), o = Math.max(hurtF, save.hp < 30 ? .28 + Math.sin(time * 4) * .08 : 0); if (e._o !== o) { e._o = o; e.style.opacity = o; }
  const f = P.car; if (!f && !P.home && P.y < 1 && time - hurtT > 1.2) for (const c of cars) if ((c.mode === 'ai' || c.mode === 'cop' || c.slide) && Math.abs(c.x - P.x) < 4 && Math.abs(c.z - P.z) < 4) { const v = c.slide ? hyp(c.bvx || 0, c.bvz || 0) : Math.abs(c.v), s = Math.sin(c.h), q = Math.cos(c.h), rx = P.x - c.x, rz = P.z - c.z, C = CAR[c.type]; if (v > 3.5 && Math.abs(rx * s + rz * q) < C.L + .5 && Math.abs(rx * q - rz * s) < C.w + .4) { P.vx = s * v; P.vz = q * v; P.vy = 2.5; P.y = .02; thud(.5, 300, .2); hurt(v * 5, 'You were hit by a car.'); break; } }
  safeM.visible = gotSafe() && !P.home; stepPacks(dt); if (hit.KeyR && gotPet()) { if (dog.mode === 'with') dogDismiss(); else dogJoin(); } stepDog(dt);
}
function lifePrompt() { // [words, action], or nothing
  if (P.home) return P.sit ? null : homePrompt();
  if (P.car || P.sit) return null; if (hyp(CASHM.x - P.x, CASHM.z - P.z) < 1.8) return ['Use the cash machine', () => bankMenu(false)]; if (hyp(HUB.x - P.x, HUB.z - P.z) < 2.2) return ['Go into the Banking Hub', () => bankMenu(true)]; if (gotSafe() && hyp(SAFE.x - P.x, SAFE.z - P.z) < 2.4) return ['Go into your house', () => goIn()]; if (P.y < .3) { const d = nearDoor(1.3); if (d) return [`Go into ${d.say}`, () => enterShop(d)]; const h = nearHouse(); if (h) return [gotSafe() ? 'Move in here' : 'Make this your home', () => houseMenu(h)]; } return null;
}
