'use strict';
// The air over one valley. Distances are in fields, heights in tens of metres, time in seconds. Nothing in here draws anything.
const W = 20, H = 12, SPEED = 1, SINK = 1.5, TOP = 16, RING = .6, WIDE = 1.15, LIFT = 5, DT = 1 / 30;
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// up: where air rises, and how you can tell: cloud, birds, field, or roofs. from/to: when it starts and stops (seconds).
// old: a cloud whose air has stopped. low: places that pull you down.
const strength = (u, t) => { const a = u.from ?? -99, b = u.to ?? 1e9; return t < a || t > b ? 0 : Math.min(1, (t - a) / 4 + .0, (b - t) / 5); };
function air(D, x, y, t) { let v = 0; for (const u of D.up) { const d = Math.hypot(u.x - x, u.y - y); if (d < WIDE) v = Math.max(v, (u.s || 1) * strength(u, t) * (1 - .45 * d / WIDE)); } let low = 0; for (const l of D.low) if (((x - l.x) / l.w) ** 2 + ((y - l.y) / l.h) ** 2 < 1) low = Math.max(low, l.s || 1.4); return v * LIFT - low; }
const start = D => ({x: D.from.x, y: D.from.y, a: 0, z: D.z || 9, t: 0, left: D.towns.map((_, i) => i), goal: {x: D.from.x, y: D.from.y}, landed: 0, wait: 0, v: 0, safe: null});
// One small step. The wing flies to the mark and then circles it. If it comes down, it goes back to the last place it left a letter.
function step(D, F, dt = DT) {
  if (F.wait > 0) { F.wait -= dt; if (F.wait <= 0) { const k = F.safe || start(D); Object.assign(F, {x: k.x, y: k.y, a: k.a, z: 9, t: k.t, left: [...k.left], goal: {x: k.x, y: k.y}, wait: 0}); } return; }
  const dx = F.goal.x - F.x, dy = F.goal.y - F.y, d = Math.hypot(dx, dy); let want = Math.atan2(dy, dx); if (d < RING * 1.9) want += Math.PI / 2 * Math.max(0, Math.min(1.25, (RING * 1.9 - d) / (RING * .9)));
  let q = want - F.a; q = Math.atan2(Math.sin(q), Math.cos(q)); const turn = Math.max(-2.6, Math.min(2.6, q * 6)); F.a += turn * dt; F.turn = turn; F.x += Math.cos(F.a) * SPEED * dt; F.y += Math.sin(F.a) * SPEED * dt; F.t += dt;
  F.v = air(D, F.x, F.y, F.t) - SINK; F.z = Math.min(TOP, F.z + F.v * dt);
  let hit = false; F.left = F.left.filter(i => { if (far(D.towns[i], F) > .85) return true; F.got = i; hit = true; return false; }); if (hit) F.safe = {x: F.x, y: F.y, a: F.a, t: F.t, left: [...F.left]};
  if (F.z <= 0) { F.z = 0; F.landed++; F.wait = 2.5; }
}
const reach = F => F.z / SINK * SPEED, done = F => !F.left.length;
// ---- the days
const Cl = (x, y, o) => ({x, y, sign: 'cloud', ...o}), Bi = (x, y, o) => ({x, y, sign: 'birds', ...o}), Gr = (x, y, o) => ({x, y, sign: 'field', ...o}), T = (x, y) => ({x, y}), L = (x, y, w, h) => ({x, y, w, h});
const DAYS = [
  {name: 'The first round', learn: 'Under a fat white cloud, the air goes up.', from: T(2.5, 9), towns: [T(15.5, 3.6)], up: [Cl(7, 7)], old: [], low: []},
  {name: 'Something’s circling', learn: 'Birds circle where they don’t have to flap.', from: T(2.5, 3), towns: [T(11, 10), T(17.5, 3.5)], up: [Bi(6.5, 5.5), Cl(14, 7.5)], old: [], low: []},
  {name: 'A clear sky', learn: 'Dark, dry, ploughed ground heats the air above it.', from: T(17.5, 9.5), towns: [T(9, 2), T(2.5, 9)], up: [Gr(13.4, 7.2), Gr(6, 5)], old: [], low: [], plain: [T(15, 3.5), T(8, 9.5), T(3, 1.8)]},
  {name: 'Yesterday’s clouds', learn: 'A ragged grey cloud has finished. There’s nothing under it any more.', from: T(2.5, 6), towns: [T(10.5, 10), T(17.5, 2.5)], up: [Cl(7, 7.8), Bi(14, 7.5)], old: [T(7.2, 3.4), T(12.8, 4), T(16, 9.5)], low: []},
  {name: 'The lake', learn: 'Cold water pulls you down. The long way round is shorter.', from: T(2.5, 9.5), towns: [T(17, 9), T(7.5, 2.6)], up: [Cl(4.6, 5.4), Bi(12.6, 4)], old: [T(9.6, 8)], low: [L(10, 8.7, 4.4, 2.4)]},
  {name: 'They don’t last', learn: 'Clouds grow, and then they fall apart. Use them while they’re fat.', from: T(2.5, 2.5), towns: [T(8, 10), T(13, 2), T(17.5, 9)], up: [Cl(6, 5.5, {to: 32}), Cl(10.8, 6.6, {from: 12, to: 66}), Cl(15.2, 5.2, {from: 30, to: 120}), Bi(4.2, 8.2, {from: 40})], old: [T(13.5, 9.8)], low: []},
  {name: 'The long round', learn: 'Everything you know, and a lot of post.', from: T(10, 6), towns: [T(2.5, 2.5), T(3, 10), T(17.5, 10), T(17, 2.2)], up: [Cl(6.5, 4.2, {to: 110}), Gr(6, 8.4), Bi(14, 8.2), Cl(13.6, 3.6, {from: 25})], old: [T(9.8, 2.4), T(10.2, 10.2)], low: [L(10, 8.6, 1.9, 1.2)]}
];
// Any other day. Everything with a sign that works really works, and everything else doesn't.
function another(seed) {
  const r = rand(seed * 6151 + 3), pts = []; const spot = (gap, m = 1.6) => { for (let i = 0; i < 400; i++) { const p = T(m + r() * (W - 2 * m), m + r() * (H - 2 * m)); if (pts.every(q => far(p, q) > gap + (q.g || 0))) { pts.push(p); return p; } } return null; };
  const from = spot(3), low = []; if (r() < .6) { const l = spot(4, 4); if (l) { l.g = 1.2; low.push(L(l.x, l.y, 1.7 + r() * 1.3, 1.2 + r())); } }
  const towns = Array.from({length: 3 + (r() < .5)}, () => spot(3.4)).filter(Boolean), up = []; for (let i = 0; i < 5; i++) { const p = spot(2.3); if (!p) continue; const k = ['cloud', 'birds', 'field'][Math.floor(r() * 3)], u = {...p, sign: k}; if (k === 'cloud' && r() < .6) { if (r() < .5) u.to = 50 + r() * 50; else u.from = 15 + r() * 30; } up.push(u); }
  const old = []; for (let i = 0; i < 3; i++) { const p = spot(2.5); if (p) old.push(p); } return {name: 'Another day', learn: '', seed, from, towns, up, old, low, plain: old.length > 2 ? [old.pop()] : []};
}
// How much height a straight line costs, lake and all.
function drop(D, a, b) { const d = far(a, b), n = Math.max(1, Math.ceil(d / .25)); let c = 0; for (let i = 0; i < n; i++) { const f = (i + .5) / n, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f; c += (SINK + (D.low.some(l => ((x - l.x) / l.w) ** 2 + ((y - l.y) / l.h) ** 2 < 1) ? 1.4 : 0)) * d / n / SPEED; } return c; }
// The quickest way round that never touches the ground. Used for the hint, and to check that every day can be done.
function plan(D, F, spare = 1.6) {
  const N = [...D.towns.map((p, i) => ({x: p.x, y: p.y, town: i})), ...D.up.map(u => ({x: u.x, y: u.y, u}))], open = [{x: F.x, y: F.y, z: F.z, t: F.t, left: F.left, way: []}], seen = {};
  for (let n = 0; n < 1500 && open.length; n++) { let b = 0; open.forEach((q, i) => { if (q.t < open[b].t) b = i; }); const s = open.splice(b, 1)[0]; if (!s.left.length) return s; const key = [s.x, s.y, s.left.join(''), Math.floor(s.z), Math.floor(s.t / 20)].join(); if (seen[key]) continue; seen[key] = 1;
    for (const m of N) { if (m.town !== undefined && !s.left.includes(m.town)) continue; const c = drop(D, s, m); if (s.z - c < spare) continue; let t = s.t + far(s, m) / SPEED, z = s.z - c; if (t > 240) continue;
      if (m.u) { const u = m.u; if (u.from !== undefined && t < u.from + 3) continue; const climb = (TOP - .6 - z) / 2.1 + 1; if (climb < 2) continue; t += climb; if (u.to !== undefined && t > u.to - 4) continue; z = TOP - .6; open.push({x: m.x, y: m.y, z, t, left: s.left, way: [...s.way, m]}); }
      else open.push({x: m.x, y: m.y, z, t, left: s.left.filter(i => i !== m.town), way: [...s.way, m]}); } }
  return null;
}
const gone = (D, t) => [...D.old, ...D.up.filter(u => u.sign === 'cloud' && u.to !== undefined && t > u.to - 1)];
if (typeof module !== 'undefined') module.exports = {W, H, SPEED, SINK, TOP, RING, WIDE, LIFT, DT, rand, far, strength, air, start, step, reach, done, drop, plan, DAYS, another, gone};
