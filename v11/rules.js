'use strict';
// One kitchen, 2027 to 2041. What's true in each year, and so what's changed between any two. Nothing in here draws anything.
const FIRST = 2027, LAST = 2041;
// Each thing, and the years it changed. null means it isn't there.
const THINGS = {
  roof: [[2027, null], [2028, 'panels']], seat: [[2027, null], [2028, 'high chair'], [2031, 'stool'], [2038, 'own chair']], cables: [[2027, 'tangle'], [2029, null]], bin: [[2027, 'one'], [2029, 'three'], [2037, 'tub']], photo: [[2027, null], [2029, 'baby']],
  hob: [[2027, 'flame'], [2030, 'flat']], marks: [[2027, null], [2030, 1], [2035, 2], [2039, 3]], specs: [[2027, null], [2031, 'hook']], lamp: [[2027, 'shade'], [2031, 'disc']], slab: [[2027, 'phone'], [2032, null]], stick: [[2027, null], [2032, 'stick'], [2037, null]],
  router: [[2027, 'box'], [2033, null]], car: [[2027, 'car'], [2033, null]], fridge: [[2027, 'big'], [2034, 'small']], tree: [[2027, 1], [2034, 2], [2038, 3]], talkbox: [[2027, null], [2034, 'box']], calendar: [[2027, 'paper'], [2035, 'page']], robot: [[2027, null], [2035, 'robot']],
  toaster: [[2027, 'toaster'], [2036, null]], jars: [[2027, 'jars'], [2036, 'herbs']], shawl: [[2027, 'shawl'], [2037, null], [2041, 'shawl']], tap: [[2027, 'tap'], [2040, 'hot']], kettle: [[2027, 'kettle'], [2040, null]], photo2: [[2027, null], [2040, 'her']], bench: [[2027, null], [2041, 'bench']]
};
const state = (k, y) => { let v; for (const [f, s] of THINGS[k]) if (y >= f) v = s; return v; }, changed = (a, b) => Object.keys(THINGS).filter(k => state(k, a) !== state(k, b));
// Where to tap: round whatever's there in either year.
function area(k, a, b) { const bs = [a, b].filter(y => state(k, y) !== null).map(y => BOXES[y][k]).filter(Boolean); return bs.length ? [Math.min(...bs.map(q => q[0])), Math.min(...bs.map(q => q[1])), Math.max(...bs.map(q => q[2])), Math.max(...bs.map(q => q[3]))] : null; }
function hit(a, b, x, y, pad = .012) { const size = k => { const q = area(k, a, b); return (q[2] - q[0]) * (q[3] - q[1]); }; return changed(a, b).filter(k => { const q = area(k, a, b); return x > q[0] - pad && x < q[2] + pad && y > q[1] - pad * 2 && y < q[3] + pad * 2; }).sort((p, q) => size(p) - size(q))[0] || null; }
if (typeof module !== 'undefined') module.exports = {FIRST, LAST, THINGS, state, changed, area, hit};
