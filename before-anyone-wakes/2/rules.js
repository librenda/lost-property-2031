'use strict';
// A small cleaner arranges a room at night. Then somebody walks through it in their sleep.
// The cleaner carries one thing at a time. What a thing does for the cleaner isn't what it does for the sleepwalker.
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], HELPS = {lamp: 'd', umbrella: 'w', stones: 'c'};
// R: w, h, map (rows of . floor, # wall, f furniture, d dark, w dripping, c creaky), things [[k, x, y]], walkers [{who, x, y, d, bx, by}], cat [x, y], x, y
const at = (R, x, y) => x < 0 || y < 0 || x >= R.w || y >= R.h ? '#' : R.map[y][x];
const start = R => ({x: R.x, y: R.y, hand: '', at: Object.fromEntries(R.things.map(t => [t[0], [t[1], t[2]]])), cat: R.cat || null});
const near = (p, x, y, r = 1) => !!p && Math.max(Math.abs(p[0] - x), Math.abs(p[1] - y)) <= r;
const on = (p, x, y) => !!p && p[0] === x && p[1] === y;
const thingAt = (s, x, y) => Object.keys(s.at).find(k => on(s.at[k], x, y));
const bed = (R, x, y) => R.walkers.some(w => w.bx === x && w.by === y), sleeper = (R, x, y) => R.walkers.some(w => w.x === x && w.y === y);
// Things in the hand have no place: at[k] is null.
function why(R, s, x, y) {
  const c = at(R, x, y); if (c === '#' || c === 'f') return 'wall'; if (bed(R, x, y)) return 'bed'; if (sleeper(R, x, y)) return 'sleeper'; if (on(s.cat, x, y)) return 'cat';
  for (const k in HELPS) if (c === HELPS[k] && s.hand !== k && !near(s.at[k], x, y)) return {d: 'dark', w: 'wet', c: 'creak'}[c]; return '';
}
function move(R, s, d) { const x = s.x + DX[d], y = s.y + DY[d]; return why(R, s, x, y) ? null : settle({...s, x, y}); }
function use(R, s) { const here = thingAt(s, s.x, s.y); if (!here && !s.hand) return null; const n = {...s, at: {...s.at}, hand: here || ''}; if (s.hand) n.at[s.hand] = [s.x, s.y]; if (here) n.at[here] = null; return settle(n); }
// The cat goes to the basket once nobody's in the way.
function settle(s) { const b = s.at.basket; return s.cat && b && !on(b, ...s.cat) && near(b, ...s.cat, 3) && !on(b, s.x, s.y) ? {...s, cat: b} : s; }
// Where somebody walks: straight on, and right when something's in the way. They go to a lamp if they can see it, once.
// end: bed, wet, creak, round (they go round in circles)
function walk(R, s, w) {
  let {x, y, d} = w, seen = false; const path = [[x, y]], been = new Set(), stop = (a, b) => { const c = at(R, a, b); return c === '#' || c === 'f' || on(s.cat, a, b) || !!thingAt(s, a, b) || R.walkers.some(o => o !== w && o.bx === a && o.by === b); };
  for (;;) {
    const lamp = s.at.lamp; if (lamp && !seen && (lamp[0] === x || lamp[1] === y)) { const e = lamp[0] === x ? (lamp[1] > y ? 2 : 0) : lamp[0] > x ? 1 : 3; let a = x + DX[e], b = y + DY[e]; while (!on(lamp, a, b) && !stop(a, b)) { a += DX[e]; b += DY[e]; } if (on(lamp, a, b)) { d = e; if (Math.abs(lamp[0] - x) + Math.abs(lamp[1] - y) === 1) seen = true; } }
    let n = 0; while (stop(x + DX[d], y + DY[d]) && n < 4) { d = (d + 1) % 4; n++; } if (n === 4) return {path, end: 'round'};
    const k = [x, y, d, seen].join(); if (been.has(k)) return {path, end: 'round'}; been.add(k); x += DX[d]; y += DY[d]; path.push([x, y]);
    if (x === w.bx && y === w.by) return {path, end: 'bed'}; const c = at(R, x, y); if (c === 'w' && !near(s.at.umbrella, x, y)) return {path, end: 'wet'}; if (c === 'c' && !near(s.at.stones, x, y)) return {path, end: 'creak'};
  }
}
const done = (R, s) => R.walkers.every(w => walk(R, s, w).end === 'bed');
function reach(R, s) { const m = new Map([[s.x + ',' + s.y, {s, path: []}]]), q = [m.get(s.x + ',' + s.y)]; for (const e of q) for (let d = 0; d < 4; d++) { const t = move(R, e.s, d); if (!t) continue; const k = t.x + ',' + t.y; if (!m.has(k)) { const f = {s: t, path: [...e.path, d]}; m.set(k, f); q.push(f); } } return m; }
// The fewest pick-ups and put-downs. Returns {uses, first: [x, y] of the next one, len}, or {uses: -1}, or null if it gives up.
function solve(R, from = start(R), cap = 20000) {
  const seen = new Set(), sig = (s, m) => { let lo = 1e9; for (const k of m.keys()) { const [a, b] = k.split(','); lo = Math.min(lo, +a * 50 + +b); } return [lo, s.hand, s.cat, ...Object.values(s.at).map(p => p ? p[0] * 50 + p[1] : '-')].join('|'); };
  if (done(R, from)) return {uses: 0, first: null, path: []}; let q = [{s: from, path: [], uses: 0}], n = 0;
  while (q.length) { const nx = []; for (const e of q) { const m = reach(R, e.s), g = sig(e.s, m); if (seen.has(g)) continue; seen.add(g); if (++n > cap) return null;
    for (const f of m.values()) { const t = use(R, f.s); if (!t) continue; const p = [...e.path, [f.s.x, f.s.y]]; if (done(R, t)) return {uses: e.uses + 1, first: p[0], path: p, n}; nx.push({s: t, path: p, uses: e.uses + 1}); } } q = nx; }
  return {uses: -1, n};
}
if (typeof module !== 'undefined') module.exports = {DX, DY, HELPS, at, start, near, on, thingAt, why, move, use, walk, done, reach, solve, bed, sleeper};
