'use strict';
// Six Saturdays in the village hall. Three hours each. Nothing in here draws anything.
const KINDS = ['swap', 'clean', 'join', 'place'], COMING = [3, 4, 4, 5, 5, 6], HOURS = 3, LAST = 6, TABLES = 8;
// Where things can go wrong, by kind of fault.
const FAULTS = {
  lamp: {swap: ['cell', 'light', 'board'], clean: ['contact', 'switch'], join: ['join'], place: ['']}, page: {swap: ['cell', 'light', 'board'], clean: ['contact', 'switch'], join: ['join'], place: ['']},
  stone: {swap: ['cell', 'coil'], clean: ['contact', 'switch'], join: ['join'], place: ['']}, box: {swap: ['cell', 'speaker', 'board'], clean: ['contact', 'switch'], join: ['join'], place: ['']}, nose: {swap: ['cell', 'board'], clean: ['fan', 'switch'], join: ['join'], place: ['']}
};
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function make(seed) {
  const r = rand(seed * 7919 + 11), people = []; let bag = [], objs = [], faces = mix(Array.from({length: COMING.reduce((a, b) => a + b)}, (_, i) => i), r);
  COMING.forEach((n, d) => { for (let i = 0; i < n; i++) { if (!bag.length) bag = mix(KINDS, r); if (!objs.length) objs = mix(Object.keys(FAULTS), r); const kind = bag.pop(), o = objs.pop(), f = FAULTS[o][kind]; people.push({i: people.length, face: faces[people.length], day: d + 1, o, kind, part: f[Math.floor(r() * f.length)], line: r(), vague: d > 1 && r() < .35, asked: false, known: false, state: 'later', by: null, helped: 0}); } });
  const S = {seed, day: 1, hour: 1, people, pairs: [], asks: 1, log: [], over: false}; arrive(S); return S;
}
const YOU = -1;
function arrive(S) { for (const p of S.people) if (p.day === S.day && p.state === 'later') p.state = 'wait'; }
const waiting = S => S.people.filter(p => p.state === 'wait'), menders = S => [...(S.day < LAST ? [YOU] : []), ...S.people.filter(p => p.state === 'mender').map(p => p.i)];
const pairOf = (S, h) => S.pairs.find(q => q.h === h), free = (S, h) => menders(S).includes(h) && !pairOf(S, h);
const canShow = S => S.hour < HOURS && S.people.filter(p => p.state === 'mender').length + S.pairs.filter(q => q.show).length < TABLES - 1;
function sit(S, v, h, show) { if (S.people[v].state !== 'wait' || !free(S, h) || show && !canShow(S)) return false; S.people[v].state = 'sat'; S.pairs.push({v, h, show: !!show, t: 0}); return true; }
function unsit(S, v) { const q = S.pairs.find(q => q.v === v && !q.t); if (!q) return; S.pairs = S.pairs.filter(z => z !== q); S.people[v].state = 'wait'; }
const ask = (S, v) => { if (!S.asks || S.people[v].asked || !S.people[v].vague) return false; S.asks--; S.people[v].asked = true; return true; };
const knows = (S, h, kind) => h === YOU || S.people[h].kind === kind;
// One hour goes by. mine: whether you found the trouble at your own table.
function hour(S, mine = true) {
  const news = [], keep = [];
  for (const q of S.pairs) { const p = S.people[q.v], ok = q.t > 0 || (q.h === YOU ? mine : knows(S, q.h, p.kind)); q.t++;
    if (!ok) { p.state = 'wait'; p.known = true; news.push({...q, what: 'missed'}); }
    else if (q.show && q.t < 2) { p.known = true; keep.push(q); news.push({...q, what: 'half'}); }
    else { p.by = q.h; p.known = true; p.on = S.day; if (q.h !== YOU) S.people[q.h].helped++; p.state = q.show ? 'mender' : 'home'; news.push({...q, what: q.show ? 'learnt' : 'mended'}); } }
  S.pairs = keep; S.hour++; S.asks = 1;
  if (S.hour > HOURS) { S.hour = 1; S.day++; if (S.day > LAST) S.over = true; else arrive(S); }
  S.log = news; return news;
}
const mended = S => S.people.filter(p => p.by !== null).length;
if (typeof module !== 'undefined') module.exports = {KINDS, COMING, HOURS, LAST, YOU, FAULTS, make, waiting, menders, pairOf, free, canShow, sit, unsit, ask, knows, hour, mended, rand, mix};
