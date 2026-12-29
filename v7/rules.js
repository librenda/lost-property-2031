'use strict';
// How the helper follows its cards. Nothing here draws anything.
// A routine is a list of cards [action, condition]. It runs from the top, over and over, until the job's done.
const N = 6, STEPS = 90, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const ACTIONS = {
  step: {n: 'Go one step', s: 'one step'},
  until: {n: 'Go until something’s in the way', s: 'until something’s in the way'},
  left: {n: 'Turn left', s: 'turn left'},
  right: {n: 'Turn right', s: 'turn right'}
};
const WHEN = {
  '': {n: 'Always'}, blocked: {n: 'If something’s in the way'}, clear: {n: 'If the way is clear'}, rug: {n: 'If it’s on a rug'}, full: {n: 'If it’s carrying something'}, empty: {n: 'If its tray is empty'}
};
// A room: x, y, d (0 up, 1 right, 2 down, 3 left), solid and rug as sets of cells, things to fetch, and where they go.
const cell = (x, y) => y * N + x;
function enter(room) { const h = {x: room.x, y: room.y, d: room.d, has: 0, left: room.things.slice(), given: 0, at: 0, going: false, t: 0, done: false, stuck: false}; arrive(room, h); return h; }
const ahead = (room, h) => { const x = h.x + DX[h.d], y = h.y + DY[h.d]; return x < 0 || y < 0 || x >= N || y >= N || room.solid.includes(cell(x, y)); };
function arrive(room, h) {
  const c = cell(h.x, h.y), i = h.left.indexOf(c); h.did = '';
  if (i >= 0) { h.left.splice(i, 1); h.has++; h.did = 'take'; }
  if (c === room.goal && h.has) { h.given += h.has; h.has = 0; h.did = 'give'; if (!h.left.length) h.done = true; }
}
const holds = (room, h, w) => w === '' || (w === 'blocked' ? ahead(room, h) : w === 'clear' ? !ahead(room, h) : w === 'rug' ? room.rug.includes(cell(h.x, h.y)) : w === 'full' ? h.has > 0 : h.has === 0);
// One moment of time. Cards that don't apply are skipped and take no time.
function tick(room, h, cards) {
  if (h.done || h.stuck) return h; if (++h.t > STEPS) { h.stuck = true; return h; }
  // Exactly where it's been before, doing exactly what it did before: it'll go round for ever.
  const now = [h.x, h.y, h.d, h.at % (cards.length || 1), h.going, h.has, h.left.length].join(); (h.been = h.been || {}); if (h.been[now] > 1) { h.stuck = h.round = true; return h; } h.been[now] = (h.been[now] || 0) + 1;
  h.did = ''; h.bump = false;
  if (h.going) { move(room, h); if (h.done) return h; if (ahead(room, h)) { h.going = false; h.at++; } return h; }
  for (let n = 0; n <= cards.length; n++) {
    if (h.at >= cards.length) h.at = 0; const [a, w] = cards[h.at];
    if (!holds(room, h, w)) { h.at++; continue; }
    h.on = h.at;
    if (a === 'left' || a === 'right') { h.d = (h.d + (a === 'left' ? 3 : 1)) % 4; h.at++; return h; }
    if (ahead(room, h)) { h.bump = true; h.at++; return h; }
    if (a === 'step') { move(room, h); h.at++; return h; }
    h.going = true; move(room, h); if (ahead(room, h)) { h.going = false; h.at++; } return h;
  }
  h.stuck = true; h.idle = true; return h;
}
function move(room, h) { h.x += DX[h.d]; h.y += DY[h.d]; arrive(room, h); }
function run(room, cards) { const h = enter(room); while (!h.done && !h.stuck) tick(room, h, cards); return h; }
const works = (room, cards) => run(room, cards).done;

function dice(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ALL = Object.keys(ACTIONS).flatMap(a => Object.keys(WHEN).filter(w => !(w === 'blocked' && (a === 'step' || a === 'until')) && !(w === 'clear' && (a === 'step' || a === 'until'))).map(w => [a, w]));
// Every routine up to a length that works in all these rooms.
function solve(rooms, len, most = 1e9) {
  const out = []; const go = c => { if (c.length) { if (rooms.every(r => works(r, c))) out.push(c.slice()); } if (c.length < len && out.length < most) for (const k of ALL) { c.push(k); go(c); c.pop(); } }; go([]); return out;
}
// A room where this routine does the job, after a fair number of moves.
function room(cards, r, o) {
  for (let n = 0; n < 600; n++) {
    const pick = m => Math.floor(r() * m), used = new Set(), free = () => { let c; do c = pick(N * N); while (used.has(c)); used.add(c); return c; };
    const s = free(), R = {x: s % N, y: Math.floor(s / N), d: o.d ?? pick(4), solid: [], rug: [], things: [], goal: 0};
    for (let i = 0, m = o.solid[0] + pick(o.solid[1] - o.solid[0] + 1); i < m; i++) R.solid.push(free());
    for (let i = 0; i < (o.rug || 0); i++) R.rug.push(free());
    // Walk it through empty, then put the things and the place they go somewhere it passes.
    const h = enter({...R, goal: -1}), seen = []; for (let t = 0; t < 45 && !h.stuck; t++) { tick({...R, goal: -1}, h, cards); const c = cell(h.x, h.y); if (c !== s && !seen.includes(c) && !R.rug.includes(c)) seen.push(c); }
    if (seen.length < o.far) continue;
    if (o.after) { R.things = [seen[pick(Math.max(1, seen.length - 2))]]; const h2 = enter({...R, goal: -1}), later = []; for (let t = 0; t < 60 && !h2.stuck; t++) { tick({...R, goal: -1}, h2, cards); const c = cell(h2.x, h2.y); if (h2.has && c !== R.things[0] && c !== s && !later.includes(c) && !R.rug.includes(c)) later.push(c); } if (later.length < 2) continue; R.goal = later[Math.max(1, later.length - 1 - pick(2))]; }
    else { const g = o.far - 1 + pick(seen.length - o.far + 1); R.goal = seen[g]; const before = seen.slice(0, g); if (before.length < o.things) continue; for (let i = 0; i < o.things; i++) R.things.push(before.splice(pick(before.length), 1)[0]); }
    if (R.goal === undefined) continue; const e = run(R, cards); if (e.done && e.t >= o.far && e.t < 60) return R;
  }
  return null;
}
// Three mornings anyone can see, and a fourth that nobody has.
function make(cards, seed, o) {
  const r = dice(seed);
  for (let turn = 0; turn < 60; turn++) {
    const pool = Array.from({length: 9}, () => room(cards, r, o)).filter(Boolean); if (pool.length < 6) continue;
    const three = pool.slice(0, 3); if (new Set(three.map(x => cell(x.x, x.y))).size < 2) continue;
    if (cards.length > 1 && solve(three, Math.min(2, cards.length - 1), 1).length) continue;
    const near = solve(three, Math.min(3, cards.length), 400); if (cards.length === 3 && near.some(c => c.length < 3)) continue;
    let best = null; for (const x of pool.slice(3)) { const f = near.filter(c => !works(x, c)).length; if (!best || f > best.f) best = {x, f}; }
    if (o.trap && !best.f && turn < 50) continue;
    return {rooms: [...three, best.x], cards, near: near.length, fail: best.f};
  }
  return null;
}
// The mornings after that. How often does a routine get there?
function month(cards, L) { const r = dice(L.seed + 4242), out = []; for (let i = 0; out.length < 30 && i < 60; i++) { const x = room(L.cards, r, L.o); if (x) out.push(x); } return out.map(x => ({room: x, ok: works(x, cards)})); }
if (typeof module !== 'undefined') module.exports = {N, ACTIONS, WHEN, enter, tick, run, works, solve, room, make, month, dice, ALL, ahead, cell};
