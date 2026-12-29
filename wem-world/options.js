'use strict';
// Player settings: graphics, sound, look speed and keys. Kept apart from the saved game, so a new game never resets them.
// Loaded early, because the surface pictures need to know their size before anything is built.
const OPTKEY = 'wem-world-settings';
const WEAK = matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory || 8) <= 4; // phones, tablets and small laptops
const SHARP = devicePixelRatio > 1;
const PRESETS = { // each one is a full set of the graphics choices below
  low: { res: SHARP ? 70 : 85, sh: 0, tex: 0, view: 0, aa: 1, glow: 0, grass: 0 },
  medium: { res: 100, sh: 1, tex: 1, view: 1, aa: 1, glow: 1, grass: 1 },
  high: { res: 100, sh: 2, tex: 2, view: 2, aa: 1, glow: 1, grass: 1 },
  ultra: { res: SHARP ? 100 : 125, sh: 3, tex: 3, view: 3, aa: 2, glow: 1, grass: 1 } };
const VIEWD = [{ tree: 200, det: 36, car: 34, far: 700 }, { tree: 270, det: 44, car: 40, far: 1050 }, { tree: 330, det: 58, car: 46, far: 1050 }, { tree: 450, det: 72, car: 62, far: 1500 }]; // metres: full trees, brickwork detail, full cars, simple trees
const SHADOW = [1024, 1024, 1536, 2048], TEXQ = [[512, 1], [512, 4], [1024, 8], [1024, 16]]; // shadow sheet size; picture size and how sharp it stays at a slant
const OPTFRESH = old => { const pre = old.gfx === 'low' ? 'low' : WEAK ? 'medium' : 'high'; return { pre, ...PRESETS[pre], auto: 1, vol: 50, ms: 100, cs: 100, inv: 0, keys: {} }; };
const OPT = (() => { let old = {}, o = {}; try { old = JSON.parse(localStorage.getItem('wem-world-1') || '{}'); o = JSON.parse(localStorage.getItem(OPTKEY) || '{}'); } catch (e) { /* storage may be blocked */ } return Object.assign(OPTFRESH(old), o); })();
const saveOpt = () => { try { localStorage.setItem(OPTKEY, JSON.stringify(OPT)); } catch (e) { /* play on without saving */ } };
const viewD = () => VIEWD[OPT.view] || VIEWD[2];

// ---------- keys: the game thinks in its own standard keys, and this turns the key you pressed into one of those ----------
const BINDS = [['KeyW', 'Forward'], ['KeyS', 'Back, or brake'], ['KeyA', 'Left'], ['KeyD', 'Right'], ['ShiftLeft', 'Run'], ['Space', 'Jump, or handbrake'], ['KeyE', 'Use, talk, get in or out'], ['KeyV', 'Choose a vehicle'], ['KeyM', 'Map'], ['KeyC', 'Change camera'], ['KeyX', 'Turn off waypoint'], ['KeyR', 'Call or send home your pet'], ['KeyH', 'Horn'], ['Comma', 'Left indicator'], ['Period', 'Right indicator'], ['KeyT', 'Skip three hours'], ['KeyP', 'Pause']];
const boundTo = k => OPT.keys[k] || k;
function keyOf(code) { for (const [k] of BINDS) if (boundTo(k) === code) return k; return BINDS.some(([k]) => k === code) ? '' : code; }
const keyNice = c => ({ Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', AltLeft: 'Alt', AltRight: 'Right Alt', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', Backslash: '\\', IntlBackslash: '\\', Enter: 'Enter', Backspace: 'Backspace', CapsLock: 'Caps Lock' })[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
const keyName = k => keyNice(boundTo(k));
const canBind = c => c && !/^(Escape|Tab|F\d+|Arrow|Meta|Control|ContextMenu|Unidentified)/.test(c);
function bindKey(k, code) { // if another action already has that key, the two swap
  const was = boundTo(k), other = BINDS.find(([o]) => o !== k && boundTo(o) === code); OPT.keys[k] = code; if (other) OPT.keys[other[0]] = was; for (const [o] of BINDS) if (OPT.keys[o] === o) delete OPT.keys[o]; saveOpt(); return other;
}
const moveKeys = () => ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(keyName).join(' ');
function keyText(t) { // messages are written with the standard keys. If you have changed any, they name yours
  if (!t || TOUCH || !Object.keys(OPT.keys).length) return t;
  return t.replace(/\bW A S D\b/, moveKeys).replace(/\bA and D\b/, () => `${keyName('KeyA')} and ${keyName('KeyD')}`).replace(/\b([Pp]ress|[Hh]old|or|,) ([EVWM])\b/g, (m, a, k) => `${a} ${keyName('Key' + k)}`).replace(/\b([HR]) (rings|sends)\b/g, (m, k, v) => `${keyName('Key' + k)} ${v}`).replace(/, M for/, () => `, ${keyName('KeyM')} for`).replace(/\bSpace (changes|leaps)/, (m, v) => `${keyName('Space')} ${v}`);
}
