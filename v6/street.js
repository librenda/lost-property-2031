'use strict';
// The rules of the evening. Nothing here draws anything.
// c is how much of the box a thing takes in the hour it runs. One notch is one kilowatt-hour.
const THINGS = {
  lights: {n: 'every light in the house', s: 'Lights', c: .05, alt: 'I’ll sit by the one good lamp.'},
  fridge: {n: 'the fridge', s: 'Fridge', c: .1, no: 'It has to stay on, or the food goes.'},
  medfridge: {n: 'the medicine fridge', s: 'Medicine fridge', c: .1, no: 'That one can’t go off.'},
  phones: {n: 'phones on charge', s: 'Phones', c: .02, alt: 'They can wait until the sun’s up.'},
  tv: {n: 'the big screen', s: 'Big screen', c: .1, alt: 'There’s always the radio. It winds up.'},
  console: {n: 'a racing game', s: 'Racing game', c: .15, alt: 'They took it badly. They’re playing cards.'},
  music: {n: 'the record player, loud', s: 'Record player', c: .05, alt: 'I’ll play it myself, then.'},
  kettle: {n: 'a pot of tea', s: 'Kettle', c: .15, alt: 'No tea in a storm? All right.'},
  slow: {n: 'a stew in the slow cooker', s: 'Slow cooker', c: .2, alt: 'It’s nearly done. I’ll wrap it in a towel.'},
  hair: {n: 'a hair dryer', s: 'Hair dryer', c: .25, alt: 'It’ll dry on the way to work.'},
  vacuum: {n: 'the vacuum', s: 'Vacuum', c: .4, alt: 'You don’t have to tell me twice.'},
  wash: {n: 'a load of washing', s: 'Washing', c: .8, alt: 'It’ll keep until Thursday.'},
  iron: {n: 'the ironing', s: 'Iron', c: 1, alt: 'I’ll hang the uniform in the bathroom.'},
  hob: {n: 'dinner on the hob', s: 'Hob', c: 1, alt: 'Sandwiches. Nobody has complained yet.'},
  shower: {n: 'a hot shower', s: 'Hot shower', c: 1.3, alt: 'I’ll have it in the morning.'},
  oven: {n: 'the oven', s: 'Oven', c: 1.6, alt: 'I’ll bake when the sun’s out.'},
  heater: {n: 'a fan heater', s: 'Fan heater', c: 2, alt: 'I’ve got the blanket that warms just me. It’s better, really.'},
  dryer: {n: 'the tumble dryer', s: 'Tumble dryer', c: 2.4, alt: 'We’ve strung it all across the landing.'},
  tank: {n: 'the hot water tank', s: 'Hot water tank', c: 3, alt: 'There’s enough left in it for a wash.'}
};
const HOUSES = [
  {who: 'The baker', say: 'Up at four, asleep by nine.'},
  {who: 'The twins', say: 'And the two people who look after them.'},
  {who: 'The pianist', say: 'Has the coldest front room on the street.'},
  {who: 'The night nurse', say: 'Leaves late, or gets in late.'},
  {who: 'The retired pilot', say: 'Everything runs on a timer.'}
];
const HOURS = 6, FULL = 10, WIRE = 2, clock = h => `${6 + h} o’clock`;
const NIGHTS = [
  {n: 'The first storm', line: 'The big line is down until morning. Every house has a box on the wall, and a wire to next door.', seed: 1, big: 3, slack: 1.95},
  {n: 'Washing day', line: 'Everybody did the same thing this morning, and now it’s all wet.', seed: 2, big: 4, slack: 1.6, wires: 1},
  {n: 'A branch on the wire', line: 'One of the wires came down with a tree. Nothing gets past it.', seed: 3, big: 4, slack: 1.5, cut: 1, wires: 1},
  {n: 'Somebody drives home', line: 'The night nurse is on the early shift. The car has a box in it too, much bigger than the one on the wall.', seed: 4, big: 5, slack: 1.4, car: 1, wires: 1},
  {n: 'The long one', line: 'A wire is down, the boxes are low, and the car is still an hour away.', seed: 5, big: 5, slack: 1.28, cut: 1, car: 1, wires: 1, plan: 1}
];
function dice(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const n = Math.floor(r() * (i + 1)); [a[i], a[n]] = [a[n], a[i]]; } return a; };

// The same people do the same sort of thing every night, so getting to know them helps.
function wants(night, r) {
  const at = (from, to) => from + Math.floor(r() * (to - from + 1)), W = HOUSES.map(() => Array.from({length: HOURS}, () => [])), add = (h, k, from, long = 1) => { for (let t = from; t < Math.min(HOURS, from + long); t++) W[h][t].push(k); };
  const heavy = new Set(shuffle([0, 1, 2, 3, 4], r).slice(0, night.big)); heavy.add(2);
  add(0, 'kettle', at(0, 2)); add(0, 'oven', at(0, 1), heavy.has(0) ? 3 : 1); add(0, 'music', 0, 3); if (r() < .5) add(0, 'shower', 2);
  add(1, 'console', at(0, 1), 4); add(1, 'hob', 0); if (heavy.has(1)) add(1, 'dryer', at(1, 3), 2); else add(1, 'wash', at(1, 3)); add(1, 'phones', 4, 2); if (r() < .4) add(1, 'shower', 3);
  add(2, 'heater', at(0, 2), heavy.has(2) ? 4 : 2); add(2, 'kettle', at(1, 3)); add(2, 'tv', 4, 2);
  if (night.car) { add(3, 'vacuum', 4); add(3, 'shower', 5); add(3, 'kettle', 4); if (heavy.has(3)) add(3, 'heater', 4, 2); } else { add(3, 'iron', at(0, 1)); add(3, 'hair', 2); add(3, 'shower', at(1, 2)); if (heavy.has(3)) add(3, 'dryer', at(0, 1), 2); add(3, 'phones', 0, 2); }
  add(4, 'tv', at(0, 1), 5); add(4, 'slow', 0, 3); if (heavy.has(4)) add(4, 'tank', at(2, 4), 2); else add(4, 'hob', at(1, 2)); add(4, 'kettle', at(2, 5));
  W.forEach((w, h) => w.forEach((list, t) => { const asleep = h === 0 && t > 2, out = h === 3 && (night.car ? t < 4 : t > 3); list.unshift(h === 3 ? 'medfridge' : 'fridge'); if (!asleep && !out) list.splice(1, 0, 'lights'); }));
  return W;
}
const cost = list => list.reduce((s, k) => s + THINGS[k].c, 0);
function make(night) {
  for (let turn = 0; turn < 400; turn++) {
    const r = dice(night.seed * 1009 + turn), W = wants(night, r), cut = night.cut ? 1 + Math.floor(r() * 2) : -1, car = night.car ? 4 : -1;
    // How much the street needs if somebody asks each house for the right thing.
    const best = W.map((w, h) => dearest(w)), need = W.map((w, h) => w.reduce((s, l) => s + cost(l.filter(k => k !== best[h])), 0)), all = need.reduce((a, b) => a + b, 0) * night.slack - (night.car ? 2.5 : 0);
    const share = shuffle([.32, .26, .19, .14, .09], r), box = share.map(x => Math.min(FULL, Math.max(.6, Math.round(x * all * 10) / 10)));
    const e = {night, wants: W, box, cut, car, carBox: 6, t: 0, asked: Array(5).fill(null), sent: Array(4).fill(0), lit: [], done: false, moves: []};
    if (clever(copy(e)) === HOURS * 5 && idle(copy(e)) < 24 && (!night.wires || idle(askAll(copy(e))) < 27) && (!night.plan || even(askAll(copy(e))) < 30)) return e;
  }
  return null;
}
const copy = e => JSON.parse(JSON.stringify(e));
const dearest = w => { const sum = {}; w.flat().forEach(k => { if (!THINGS[k].no) sum[k] = (sum[k] || 0) + THINGS[k].c; }); return Object.keys(sum).sort((a, b) => sum[b] - sum[a])[0]; };
const now = (e, h, t = e.t) => (e.wants[h][t] || []).filter(k => k !== e.asked[h]);
const rest = (e, h) => { let s = 0; for (let t = e.t; t < HOURS; t++) s += cost(now(e, h, t)); return s; };
function ask(e, h, k) { if (e.asked[h] || THINGS[k].no || !e.wants[h].slice(e.t).flat().includes(k)) return false; e.asked[h] = k; return true; }
// Sends one notch next door: to is -1 or 1. Sending it straight back undoes it.
function canSend(e, h, to) { const w = to > 0 ? h : h - 1, o = h + to; if (o < 0 || o > 4) return 'end'; if (w === e.cut) return 'cut'; if (Math.abs(e.sent[w] + to) > WIRE) return 'wire'; if (e.box[h] < 1) return 'low'; if (e.box[o] > FULL - 1) return 'full'; return ''; }
function send(e, h, to) { if (canSend(e, h, to)) return false; e.sent[to > 0 ? h : h - 1] += to; e.box[h] = r2(e.box[h] - 1); e.box[h + to] = r2(e.box[h + to] + 1); return true; }
const r2 = x => Math.round(x * 100) / 100;
function hour(e) {
  const out = e.box.map((b, h) => { const run = now(e, h), c = cost(run), ok = b + 1e-9 >= c; e.box[h] = ok ? r2(b - c) : 0; return {ok, run, c}; });
  e.lit.push(out.map(o => o.ok)); e.t++; e.sent = Array(4).fill(0); if (e.t === e.car) e.box[3] = r2(e.box[3] + e.carBox); if (e.t >= HOURS) e.done = true; return out;
}
const litHours = e => e.lit.flat().filter(Boolean).length;
// Two players, used to make sure every evening can be won and isn't won by doing nothing.
function level(e, guess) {
  for (let n = 0; n < 12; n++) {
    let best = null; for (let h = 0; h < 5; h++) for (const to of [-1, 1]) if (!canSend(e, h, to)) {
      const need = x => guess(e, x), a = e.box[h] - need(h), side = to > 0 ? [h + 1, 5] : [0, h]; let gap = 0; for (let x = side[0]; x < side[1]; x++) { const w = to > 0 ? x - 1 : x; if (w === e.cut) { if (to > 0) break; gap = 0; continue; } gap += e.box[x] - need(x); }
      const near = e.box[h + to] - need(h + to), v = Math.min(a, 0) - Math.min(near, 0) - Math.min(gap, 0); if (a >= 1 && gap < -.01 && (!best || -gap + a > best.v)) best = {h, to, v: -gap + a}; }
    if (!best) break; send(e, best.h, best.to);
  }
}
function askAll(e) { e.wants.forEach((w, h) => { const k = dearest(w); if (k) ask(e, h, k); }); return e; }
function even(e) { while (!e.done) { for (let n = 0; n < 9; n++) { let best = null; for (let h = 0; h < 5; h++) for (const to of [-1, 1]) { const d = e.box[h] - e.box[h + to]; if (!canSend(e, h, to) && d >= 1.5 && (!best || d > best.d)) best = {h, to, d}; } if (!best) break; send(e, best.h, best.to); } hour(e); } return litHours(e); }
function clever(e) { askAll(e); while (!e.done) { level(e, (x, h) => rest(x, h) - (h === 3 && x.t < x.car ? x.carBox : 0)); hour(e); } return litHours(e); }
function idle(e) { while (!e.done) hour(e); return litHours(e); }
const STORMS = ['Wind from the north', 'Rain on every roof', 'Thunder by supper', 'Ice on the wires', 'The gate won’t stop banging'];
function another(seed) { const r = dice(seed), cut = r() < .45 ? 1 : 0, car = r() < .45 ? 1 : 0; return {n: STORMS[Math.floor(r() * STORMS.length)], line: [cut ? 'A wire is down.' : 'All the wires are up.', car ? 'The night nurse will be home at ten, with the car.' : 'The night nurse leaves at ten.'].join(' '), seed, big: 3 + Math.floor(r() * 3), slack: 1.22 + r() * .25, cut, car, wires: 1, plan: r() < .4, made: 1}; }
if (typeof module !== 'undefined') module.exports = {THINGS, HOUSES, NIGHTS, HOURS, make, copy, ask, send, canSend, hour, litHours, level, clever, idle, another, cost, now, rest, dice, dearest};
