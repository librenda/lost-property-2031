'use strict';
// A small street in winter. Eight people, three trips a day each. You put things out, one a day, and people stop at the ones they want.
// Two people who stop at the same time, at the same thing or at things side by side, get talking.
const W = 9, H = 7, DAYS = 6, PARTS = ['Morning', 'Afternoon', 'Evening'];
const THINGS = {bench: {n: 'warm bench', a: 'a warm bench', does: 'sit'}, water: {n: 'water post', a: 'a water post', does: 'water'}, tree: {n: 'charging tree', a: 'a charging tree', does: 'charge'}, shelf: {n: 'swap shelf', a: 'a swap shelf', does: 'swap'}, tools: {n: 'tool wall', a: 'a tool wall', does: 'mend'}, pot: {n: 'shared pot', a: 'a shared pot', does: 'eat'}, floor: {n: 'bouncy floor', a: 'a bouncy floor', does: 'play'}};
const WANTS = {sit: 'a sit-down', water: 'some water', charge: 'a charge', swap: 'something to read', mend: 'to mend something', eat: 'something hot', play: 'to jump about'};
const KEYS = Object.keys(THINGS), rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Homes along the top and bottom. Places in the street itself: they can't be built on.
const HOMES = [[0, 0], [2, 0], [5, 0], [8, 0], [0, 6], [3, 6], [6, 6], [8, 6]], PLACES = {tram: [0, 3], shop: [8, 3], garden: [4, 1], school: [4, 5]};
const WHO = ['edda', 'bo', 'nana', 'ravi', 'kit', 'lena', 'omar', 'june'];
const k = (x, y) => x + ',' + y;
function make(seed) {
  const r = rand(seed * 101 + 7), P = Object.keys(PLACES), homes = mix(HOMES, r), people = WHO.map((id, i) => { const [a, b] = mix(P, r), w = mix(Object.keys(WANTS), r); return {id, home: homes[i], stops: [homes[i], PLACES[a], PLACES[b], homes[i]], names: [a, b], wants: [w[0], w[1], w[2]]}; });
  const taken = new Set([...HOMES, ...Object.values(PLACES)].map(p => p.join())), trees = []; while (trees.length < 4) { const x = Math.floor(r() * W), y = 1 + Math.floor(r() * (H - 2)); if (!taken.has(k(x, y)) && !(y === 3)) { taken.add(k(x, y)); trees.push([x, y]); } }
  const S = {seed, people, trees, things: [], day: 1, know: {}, bag: 0, r: seed}; S.solid = new Set([...trees].map(p => p.join())); S.taken = taken; S.paths = people.map(q => [0, 1, 2].map(i => path(S, q.stops[i], q.stops[i + 1]))); S.offer = offer(S); return S;
}
// The shortest way, going along the street before turning off it.
function path(S, a, b) { const q = [[...a]], from = {[a.join()]: null}, homes = new Set(HOMES.map(p => p.join())); for (const [x, y] of q) { if (x === b[0] && y === b[1]) break; for (const [dx, dy] of (y === 0 || y === 6 ? [[0, 1], [0, -1], [1, 0], [-1, 0]] : [[1, 0], [-1, 0], [0, 1], [0, -1]])) { const u = x + dx, v = y + dy, z = k(u, v); if (u < 0 || v < 0 || u >= W || v >= H || z in from || S.solid.has(z) || homes.has(z) && z !== b.join()) continue; from[z] = [x, y]; q.push([u, v]); } } const o = []; for (let p = b; p; p = from[p.join()]) o.unshift(p); return o; }
const free = (S, x, y) => x >= 0 && y >= 0 && x < W && y < H && !S.taken.has(k(x, y)) && !S.things.some(t => t.x === x && t.y === y);
// Three to choose from. It leans towards things people still want.
function offer(S) { const r = rand(S.seed * 13 + S.day * 71), n = {}; S.people.forEach(p => p.wants.forEach(w => n[w] = (n[w] || 0) + 1)); return mix(KEYS, r).slice(0, 3); }
// Where somebody stops on one trip: the nearest thing that does what they want, on their way or right beside it.
function stop(S, i, part, things = S.things) { const want = S.people[i].wants[part], P = S.paths[i][part]; for (let j = 0; j < P.length; j++) { const t = things.find(t => THINGS[t.kind].does === want && Math.abs(t.x - P[j][0]) + Math.abs(t.y - P[j][1]) <= 1); if (t) return {t, j}; } return null; }
function day(S, things = S.things) { const meets = [], stops = []; for (let part = 0; part < 3; part++) { const a = S.people.map((_, i) => stop(S, i, part, things)); stops.push(a); for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (a[i] && a[j] && Math.max(Math.abs(a[i].t.x - a[j].t.x), Math.abs(a[i].t.y - a[j].t.y)) <= 1) meets.push([i, j, part]); } return {meets, stops}; }
const pair = (i, j) => i < j ? i + '-' + j : j + '-' + i;
// Say hello once and you nod. Twice, and you know each other.
function place(S, kind, x, y) { const n = {...S, things: [...S.things, {kind, x, y}], know: {...S.know}, day: S.day + 1}; const d = day(n); for (const [i, j] of d.meets) n.know[pair(i, j)] = (n.know[pair(i, j)] || 0) + 1; n.offer = offer(n); n.last = d; return n; }
const knows = (S, i, j) => (S.know[pair(i, j)] || 0) >= 2;
function tables(S) { const g = S.people.map((_, i) => i); for (let n = 0; n < 8; n++) for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (knows(S, i, j)) g[i] = g[j] = Math.min(g[i], g[j]); const o = {}; g.forEach((q, i) => (o[q] = o[q] || []).push(i)); return Object.values(o).sort((a, b) => b.length - a.length); }
const over = S => S.day > DAYS;
if (typeof module !== 'undefined') module.exports = {W, H, DAYS, THINGS, KEYS, make, path, free, offer, stop, day, place, knows, tables, over, pair, rand, WHO, HOMES, PLACES};
