'use strict';
// You found something. What do you write on the notice, and what do you keep back? Nothing in here draws anything.
const KEYS = ['colour', 'place', 'mark', 'inside'];
// How usual each answer is in this town, commonest first. What's usual is easy to guess.
const SHARE = {colour: [.6, .3, .1], place: [.34, .2, .14, .1, .08, .06, .05, .03], mark: [.34, .22, .14, .1, .08, .06, .04, .02], inside: [.5, .28, .16, .06]};
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const draw1 = (k, r) => { let q = r(), i = 0; while (i < SHARE[k].length - 1 && (q -= SHARE[k][i]) > 0) i++; return i; };
const usual = (k, v) => SHARE[k][v] >= .28 ? 2 : SHARE[k][v] >= .1 ? 1 : 0;   // 2 lots, 1 a few, 0 hardly any
// Each day brings one new trouble. others: people who've lost one like it. bad: chancers. out: details the whole town knows already. vague: owners forget.
const DAYS = [
  {others: 9, bad: 0, ask: 5, out: 0, vague: 0}, {others: 7, bad: 2, ask: 5, out: 0, vague: 0}, {others: 8, bad: 3, ask: 6, out: 0, vague: 0},
  {others: 8, bad: 2, ask: 6, out: 0, vague: .5}, {others: 9, bad: 3, ask: 6, out: 1, vague: 0}, {others: 10, bad: 4, ask: 6, out: 1, vague: .35}
];
const KINDS = ['umbrella', 'reader', 'ring', 'slate', 'buds', 'shell', 'glasses', 'book', 'box', 'key'], EACH = 3;
function found(seed, day, n) {   // one thing, and everybody who's lost one like it
  const r = rand(seed * 9973 + day * 131 + n * 17 + 5), L = DAYS[Math.min(day, DAYS.length) - 1], f = {}; for (const k of KEYS) f[k] = draw1(k, r);
  if (KEYS.every(k => usual(k, f[k]) === 2)) f.mark = 3 + Math.floor(r() * 4); if (KEYS.every(k => usual(k, f[k]) === 0)) f.colour = 0;
  const out = mix(KEYS, r).slice(0, L.out), lose = (own) => { const g = {}; for (const k of KEYS) g[k] = own ? f[k] : draw1(k, r); const no = r() < L.vague ? [r() < .6 ? 'mark' : r() < .5 ? 'inside' : 'place'] : []; return {own, bad: false, f: g, no, said: {}, r: r()}; };
  const all = [lose(true)]; while (all.length < L.others + 1) { const p = lose(false); if (KEYS.some(k => p.f[k] !== f[k])) all.push(p); }
  for (let i = 0; i < L.bad; i++) { const g = {}; for (const k of KEYS) { const q = r(); g[k] = q < .55 ? 0 : q < .85 ? 1 : 2; } all.push({own: false, bad: true, f: g, no: r() < .25 ? [r() < .5 ? 'mark' : 'inside'] : [], said: {}, r: r()}); }
  return {kind: null, f, out, all: mix(all, r), notice: null, line: [], ask: L.ask, asked: 0, gave: undefined};
}
function week(seed) { const r = rand(seed * 77 + 1); let bag = []; const T = []; for (let d = 1; d <= DAYS.length; d++) for (let n = 0; n < EACH; n++) { if (!bag.length) bag = mix(KINDS, r); const t = found(seed, d, n); t.kind = bag.pop(); t.day = d; T.push(t); } return {seed, i: 0, T}; }
// Put the notice up. Whoever it could be comes, and so does anybody who fancies their luck. They've all read it.
function post(t, show) { t.notice = [...show]; const told = [...new Set([...show, ...t.out])]; t.line = t.all.filter(p => p.bad || show.every(k => p.no.includes(k) || p.f[k] === t.f[k])); for (const p of t.line) if (p.bad) for (const k of told) { p.f[k] = t.f[k]; p.no = p.no.filter(q => q !== k); } return t.line; }
function ask(t, i, k) { const p = t.line[i]; if (t.asked >= t.ask || p.said[k] !== undefined) return; t.asked++; p.said[k] = p.no.includes(k) ? -1 : p.f[k]; return p.said[k]; }
const fits = (t, p) => Object.keys(p.said).every(k => p.said[k] === -1 || p.said[k] === t.f[k]), wrong = (t, p) => !fits(t, p);
// How likely somebody is to be the owner, from what's been said. Only for hints and for checking the game by computer.
function odds(t, p) { if (wrong(t, p)) return 0; let w = 1; for (const k in p.said) { const known = t.notice.includes(k) || t.out.includes(k); w *= p.said[k] === -1 ? .5 : known ? 1 : 1 / (SHARE[k][t.f[k]] + .05); } return w; }
function give(t, i) { t.gave = i; return i === null ? 'kept' : t.line[i].own ? 'home' : 'wrong'; }
if (typeof module !== 'undefined') module.exports = {KEYS, SHARE, DAYS, KINDS, rand, mix, usual, found, week, post, ask, fits, wrong, odds, give};
