'use strict';
// A small cleaner, awake at night. It carries one thing at a time.
// Every thing does its job around whoever carries it, and around wherever it's put down.
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
// What's in the way: d dark, w dripping, c a creaky board. What deals with it: a lamp, an umbrella, the hush stones.
const HELPS = {lamp: 'd', umbrella: 'w', stones: 'c'};
// Some things have a second job. basket: the cat goes and sleeps on it. keys: open the cupboard. bank: starts the shutter.
const at = (R, x, y) => x < 0 || y < 0 || x >= R.w || y >= R.h ? '#' : R.map[y][x] === 'f' ? '#' : R.map[y][x];
function start(R) { return {x: R.x, y: R.y, hand: '', at: Object.fromEntries(R.things.map(t => [t[0], t[1] + ',' + t[2]])), cat: R.cat ? R.cat.join() : '', open: '', moves: 0}; }
const key = s => [s.x, s.y, s.hand, s.cat, s.open, ...Object.values(s.at)].join('|');
const clone = s => ({...s, at: {...s.at}});
const near = (a, x, y, r = 1) => { if (!a || a === 'hand') return false; const [p, q] = a.split(',').map(Number); return Math.max(Math.abs(p - x), Math.abs(q - y)) <= r; };
const thingAt = (s, x, y) => Object.keys(s.at).find(k => s.at[k] === x + ',' + y);
// Is this square safe, with things where they are now?
function safe(R, s, x, y) { const c = at(R, x, y); for (const k in HELPS) if (c === HELPS[k]) return s.hand === k || k in s.at && near(s.at[k], x, y); return true; }
function shut(R, s, x, y) { const c = at(R, x, y); return c === 'L' && !s.open.includes('L') || c === 'M' && !powered(R, s) || c === 'P' && !pressed(R, s); }
const cells = (R, c) => { const o = []; R.map.forEach((r, y) => [...r].forEach((q, x) => { if (q === c) o.push([x, y]); })); return o; };
const powered = (R, s) => cells(R, 's').some(([x, y]) => s.at.bank === x + ',' + y);
const pressed = (R, s) => cells(R, 'p').some(([x, y]) => thingAt(s, x, y) || s.x === x && s.y === y || s.cat === x + ',' + y);
function why(R, s, x, y) {
  const c = at(R, x, y); if (c === '#') return 'wall'; if (s.cat === x + ',' + y) return 'cat';
  if (c === 'L' && !s.open.includes('L')) return s.hand === 'keys' ? '' : 'locked'; if (shut(R, s, x, y)) return c === 'M' ? 'shutter' : 'gate';
  return safe(R, s, x, y) ? '' : {d: 'dark', w: 'wet', c: 'creak'}[c];
}
// One step. Returns the new night, or null if it can't be done.
function move(R, s, d) { const x = s.x + DX[d], y = s.y + DY[d]; if (why(R, s, x, y)) return null; const n = clone(s); n.x = x; n.y = y; n.moves++; if (at(R, x, y) === 'L' && !n.open.includes('L')) n.open += 'L'; return settle(R, n); }
// Pick up, put down or swap, right where it stands.
function use(R, s) {
  const here = thingAt(s, s.x, s.y), n = clone(s); if (!here && !s.hand) return null; const p = s.x + ',' + s.y; if ('#LMP'.includes(at(R, s.x, s.y))) return null;
  if (s.hand) n.at[s.hand] = p; if (here) n.at[here] = 'hand'; n.hand = here || ''; n.moves++;
  // It has to be able to stay where it is without the thing it just put down in its hands. It can: the thing is right beside it.
  return settle(R, n);
}
// The cat goes to the basket if it's within three squares and there's nobody carrying it.
function settle(R, n) { if (n.cat && n.at.basket && n.at.basket !== 'hand' && n.cat !== n.at.basket && near(n.at.basket, ...n.cat.split(',').map(Number), 3)) { const [x, y] = n.at.basket.split(','); if (!(n.x === +x && n.y === +y)) n.cat = n.at.basket; } return n; }
const done = (R, s) => R.want.every(([k, x, y]) => s.at[k] === x + ',' + y);
// Everywhere it can roll to without picking anything up, and how to get there.
function reach(R, s) { const m = new Map([[s.x + ',' + s.y, {s, path: []}]]), q = [m.get(s.x + ',' + s.y)]; for (const e of q) for (let d = 0; d < 4; d++) { const t = move(R, e.s, d); if (!t) continue; const k = t.x + ',' + t.y; if (!m.has(k)) { const f = {s: t, path: [...e.path, d]}; m.set(k, f); q.push(f); } } return m; }
// The fewest times it has to pick up or put down. Only looks at places where putting something down could matter.
function solve(R, from = start(R), cap = 15000) {
  const good = new Set(R.want.map(w => w[1] + ',' + w[2])); R.map.forEach((r, y) => [...r].forEach((c, x) => { if ('ps'.includes(c) || (y === 1 || y === 4) && 'dwc'.includes(c) && r[x - 1] === c && r[x + 1] === c) good.add(x + ',' + y); })); if (R.cat) for (const [a, b] of [[3, 0], [2, 1], [-3, 0], [-2, -1]]) if (at(R, R.cat[0] - a, R.cat[1] - b) === '.') good.add(R.cat[0] - a + ',' + (R.cat[1] - b));
  const sig = (s, m) => [[...m.keys()].sort()[0], s.hand, s.cat, s.open, ...Object.values(s.at)].join('|'), a = from, seen = new Set(); let q = [{s: a, path: [], uses: 0}], n = 0;
  for (; q.length;) { const nx = []; q.sort((a, b) => a.path.length - b.path.length); for (const e of q) { if (done(R, e.s)) return {len: e.path.length, uses: e.uses, path: e.path, states: n}; const m = reach(R, e.s), g = sig(e.s, m); if (seen.has(g)) continue; seen.add(g); if (++n > cap) return null;
    for (const [k, f] of m) { const [x, y] = k.split(',').map(Number); if (!thingAt(f.s, x, y) && !(e.s.hand && good.has(k))) continue; const t = use(R, f.s); if (t) nx.push({s: t, path: [...e.path, ...f.path, 'use'], uses: e.uses + 1}); } } q = nx; }
  return {len: -1, states: n};
}
if (typeof module !== 'undefined') module.exports = {start, move, use, done, solve, reach, why, at, key, HELPS, DX, DY, thingAt, powered, pressed, near, cells, safe};
