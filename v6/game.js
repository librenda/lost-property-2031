'use strict';
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const btn = (text, cls, f) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = f; return b; };
const KEY = 'long-evening-1', fresh = () => ({n: 0, reached: 0, best: {}, known: [], made: null, sound: true});
let S = fresh(); try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
let e, first, phase = 'intro', pick = 0, news = [], learned = [], result = null;
const own = h => HOUSES[h].who + (h === 1 ? '’' : '’s'), knows = k => S.known.includes(k), cap = s => s[0].toUpperCase() + s.slice(1);
const amount = c => { const n = Math.round(c * 10) / 10; return c < .3 ? 'hardly anything' : n === 1 ? '1 notch' : `${n} notches`; };

let ac;
function tone(freqs, len, vol, type = 'sine', gap = .09) {
  if (!S.sound) return;
  try { ac = ac || new AudioContext(); ac.resume(); freqs.forEach((f, n) => { const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + n * gap; o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .01); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len); }); } catch {}
}
const hum = () => tone([196, 262], .25, .12, 'triangle'), out = () => tone([165, 110], .5, .16, 'triangle'), bell = () => tone([392], 1.2, .1), glad = () => tone([392, 523, 659], .9, .09), tick = () => tone([330], .06, .07, 'triangle');

// ---- the picture
const EDGE = [0, 21.1, 40.8, 59.3, 78.5, 100], LINE = [16.78, 36.46, 54.88, 74.55, 94.23];
const windows = HOUSES.map((_, h) => { const d = el('div', 'win'), soft = h ? 1.4 : 0, a = EDGE[h] - soft, b = EDGE[h + 1] + (h < 4 ? 1.4 : 0), m = `linear-gradient(90deg,transparent ${a}%,#000 ${a + 2.6}%,#000 ${b - 2.6}%,transparent ${b}%)`; d.style.maskImage = d.style.webkitMaskImage = h === 0 ? `linear-gradient(90deg,#000 ${b - 2.6}%,transparent ${b}%)` : h === 4 ? `linear-gradient(90deg,transparent ${a}%,#000 ${a + 2.6}%)` : m; $('lit').append(d); return d; });
const car = el('div', 'car'); $('lit').append(car);
const lines = HOUSES.map((_, h) => { const d = el('i'); d.style.left = LINE[h] + '%'; $('lines').append(d); return d; }), broken = el('b', 'broken'); $('lines').append(broken);
const WIRES = [[20.4, 55], [40.2, 55], [59.2, 55], [78.6, 55]];
const cv = $('rain'), cx = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, drops = Array.from({length: 130}, () => [Math.random(), Math.random(), .6 + Math.random() * .7]);
function rain(t) {
  const w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== w) { cv.width = w; cv.height = h; } cx.clearRect(0, 0, w, h); cx.strokeStyle = '#cfe0ea55'; cx.lineWidth = 1; cx.beginPath();
  for (const [x, y, v] of drops) { const q = (y + t / 900 * v) % 1, X = (x - q * .06 + 1) % 1 * w, Y = q * h; cx.moveTo(X, Y); cx.lineTo(X - 1.5 * v, Y + h * .035 * v); } cx.stroke(); if (!still && phase !== 'end') requestAnimationFrame(rain);
}

// ---- drawing the evening
const dark = h => e.t > 0 && !e.lit[e.t - 1][h];
const homeCar = () => e.car > 0 && e.t >= e.car;
function start(n) { S.n = n; const night = n === 'made' ? S.made : NIGHTS[n]; first = make(night); e = copy(first); phase = 'intro'; pick = 2; news = []; learned = []; result = null; draw(); requestAnimationFrame(rain); }
function draw() {
  save(); document.body.dataset.phase = phase; $('sound').textContent = S.sound ? 'Sound on' : 'Sound off'; $('time').textContent = phase === 'intro' ? '' : e.done ? 'Midnight' : cap(clock(e.t));
  windows.forEach((d, h) => { d.style.opacity = dark(h) ? 0 : 1; }); car.style.opacity = homeCar() ? 1 : 0;
  lines.forEach((d, h) => { d.style.setProperty('--full', Math.min(1, e.box[h] / FULL)); }); broken.hidden = e.cut < 0; if (e.cut >= 0) { broken.style.left = WIRES[e.cut][0] + '%'; broken.style.top = WIRES[e.cut][1] + '%'; }
  drawHouses(); ({intro: drawIntro, play: drawPlay, end: drawEnd})[phase](); drawBook();
}
function gauge(h) {
  const g = el('span', 'gauge'), size = Math.max(FULL, e.box[h]), use = phase === 'play' ? cost(now(e, h).filter(knows)) : 0, fill = el('i', 'fill'), next = el('i', 'next'); fill.style.width = e.box[h] / size * 100 + '%'; const take = Math.min(use, e.box[h]); next.style.left = (e.box[h] - take) / size * 100 + '%'; next.style.width = take / size * 100 + '%'; g.append(fill, next); for (let i = 1; i < FULL; i++) { const n = el('s'); n.style.left = i * 10 + '%'; g.append(n); } return g;
}
function drawHouses() {
  const box = $('houses'); box.replaceChildren();
  HOUSES.forEach((H, h) => {
    const b = btn('', 'house' + (dark(h) ? ' dark' : ''), () => { pick = h; tick(); draw(); }), use = phase === 'play' ? cost(now(e, h).filter(knows)) : 0, short = phase === 'play' && use > e.box[h] + 1e-9;
    if (phase === 'play') b.setAttribute('aria-pressed', pick === h); else b.disabled = true; const name = el('span', 'who'); name.append(el('span', 'the', 'The '), el('span', 'nm', H.who.split(' ').at(-1))); b.append(name, gauge(h), el('span', 'left', short ? 'Too low' : String(Math.round(e.box[h] * 10) / 10))); if (short) b.classList.add('short'); b.setAttribute('aria-label', `${H.who}, ${Math.round(e.box[h] * 10) / 10} notches left${dark(h) ? ', dark' : ''}${short ? ', not enough for this hour' : ''}`); box.append(b);
  });
}
const p = (text, cls) => el('p', cls, text), card = (...k) => $('card').replaceChildren(...k.filter(Boolean)), row = (...b) => { const r = el('div', 'row'); r.append(...b.filter(Boolean)); return r; };
function nights() {
  const n = el('nav'); n.setAttribute('aria-label', 'Nights');
  NIGHTS.forEach((x, i) => { const b = btn(String(i + 1), S.best[i] === 30 ? 'done' : '', () => start(i)); b.setAttribute('aria-label', `Night ${i + 1}, ${x.n}`); if (S.n === i) b.setAttribute('aria-current', 'true'); b.disabled = i > S.reached; n.append(b); });
  const b = btn('Another storm', '', storm); if (S.n === 'made') b.setAttribute('aria-current', 'true'); b.disabled = S.reached < NIGHTS.length; n.append(b); return n;
}
function storm() { let s = Date.now() % 1e9 | 0; do { S.made = another(s++); } while (!make(S.made)); start('made'); }
function drawIntro() {
  const N = e.night, new_ = !Object.keys(S.best).length;
  card(el('h2', '', N.n), p(N.line), new_ ? p('Keep all five houses lit until midnight. You can send power next door, and you can ask each house to give up one thing for the night. Only one, so make it count.') : null, new_ ? p('A notch on a box is one kilowatt-hour. Nobody has told you what uses the most. You’ll find out by watching.', 'soft') : null, row(btn('Start at six', 'main', () => { phase = 'play'; bell(); draw(); })), nights());
}
function drawPlay() {
  const H = HOUSES[pick], list = [...new Set(e.wants[pick].slice(e.t).flat())], ul = el('ul', 'wants'), gone = e.asked[pick];
  for (const k of list) {
    const T = THINGS[k], hours = e.wants[pick].map((w, t) => t >= e.t && w.includes(k) ? t : -1).filter(t => t >= 0), li = el('li', k === gone ? 'gone' : ''), a = el('span', 'what'), isNow = hours[0] === e.t;
    a.append(el('b', '', T.s), el('small', isNow ? 'on' : '', when(hours))); li.append(a, use(k));
    if (k === gone) li.append(p(`“${T.alt}”`, 'quote')); else if (!gone && !T.no) { const b = btn('Ask', 'ask', () => { ask(e, pick, k); hum(); draw(); }); b.setAttribute('aria-label', `Ask them to give up the ${T.s.toLowerCase()} tonight`); li.append(b); } ul.append(li);
  }
  if (gone && !list.includes(gone)) { const li = el('li', 'gone'); li.append(el('span', 'what', THINGS[gone].s), p(`“${THINGS[gone].alt}”`, 'quote')); ul.append(li); }
  const near = [-1, 1].map(to => { const o = pick + to; if (o < 0 || o > 4) return null; const why = canSend(e, pick, to), name = `the ${HOUSES[o].who.split(' ').at(-1)}`, b = btn('', 'send', () => { if (send(e, pick, to)) { hum(); draw(); } }); b.append(el('b', '', to < 0 ? `← Send 1 to ${name}` : `Send 1 to ${name} →`)); const w = to > 0 ? pick : pick - 1, used = e.sent[w] * to; b.append(el('small', '', why === 'cut' ? 'The wire is down' : why === 'wire' ? 'That’s all it carries this hour' : why === 'low' ? 'Less than 1 left here' : why === 'full' ? 'Their box is full' : used > 0 ? `${used} sent, 1 more can go` : used < 0 ? 'Sends one back' : 'The wire carries 2 an hour')); b.disabled = !!why; return b; }).filter(Boolean), sends = el('div', 'sends'); sends.append(...near);
  const head = el('div', 'head'); head.append(el('h2', '', H.who), p(gone ? 'They’ve given up one thing tonight.' : 'You can ask them to give up one thing tonight.', 'soft'));
  const told = el('div', 'news'); for (const [c, s] of news) told.append(p(s, c));
  card(news.length ? told : null, head, ul, sends, btn(e.t === HOURS - 1 ? 'Let the last hour go by' : `Let the hour go by, until ${clock(e.t + 1).replace(' o’clock', '')}`, 'main go', pass));
}
const when = t => { const names = t.map(x => x === e.t ? 'now' : String(6 + x)); if (t.length === 1) return t[0] === e.t ? 'On now' : `At ${6 + t[0]}`; const run = t.every((x, i) => !i || x === t[i - 1] + 1); return run && t.length > 2 ? `${t[0] === e.t ? 'Now' : 'From ' + (6 + t[0])} until ${7 + t.at(-1)}` : cap((t[0] === e.t ? '' : 'at ') + names.join(' and ')); };
function use(k) { const c = THINGS[k].c, u = el('span', 'use'), bar = el('i'); if (!knows(k)) { u.append(el('em', '', 'Not known yet')); return u; } bar.style.width = Math.max(1.5, c / 3 * 100) + '%'; const b = el('span', 'bar'); b.append(bar); u.append(b, el('em', '', c < .3 ? 'Hardly anything' : amount(c) + ' an hour')); return u; }
function pass() {
  const t = e.t, was = e.box.slice(), prev = HOUSES.map((_, h) => dark(h)), got = hour(e); news = []; learned = [];
  got.forEach((o, h) => { if (o.ok) for (const k of o.run) if (!knows(k)) { S.known.push(k); learned.push([k, h]); } });
  got.forEach((o, h) => { if (o.ok) { if (prev[h]) news.push(['good', `${own(h)} windows are lit again.`]); return; } const top = [...o.run].sort((a, b) => THINGS[b].c - THINGS[a].c)[0]; if (!knows(top)) { S.known.push(top); learned.push([top, h]); } news.push(['bad', `${own(h)} house went dark. ${was[h] < .05 ? 'The box was empty.' : `They needed ${amount(o.c)}${THINGS[top].c >= .3 ? `, most of it for the ${THINGS[top].s.toLowerCase()}` : ''}, and had ${amount(was[h])}.`}`]); });
  const big = learned.filter(([k]) => THINGS[k].c >= .3).sort((a, b) => THINGS[b[0]].c - THINGS[a[0]].c), small = learned.filter(([k]) => THINGS[k].c < .3);
  for (const [k, h] of big.slice(0, 2)) news.push(['learn', `${own(h)} ${THINGS[k].s.toLowerCase()} took ${amount(THINGS[k].c)}.`]);
  if (small.length && t < 2) news.push(['learn', `${cap(small.slice(0, 3).map(([k]) => THINGS[k].s.toLowerCase()).join(', '))}: hardly anything.`]);
  if (e.t === e.car && !e.done) { news.unshift(['good', 'The night nurse is home, and plugs the car into the house. That’s 6 more notches.']); pick = 3; }
  got.some(o => !o.ok) ? out() : bell(); if (e.done) finish(); draw(); scrollTo(0, 0);
}
function finish() {
  phase = 'end'; const n = litHours(e), id = S.n, saved = first.wants.map((w, h) => { const sum = k => k ? w.flat().filter(x => x === k).length * THINGS[k].c : 0, best = dearest(w); return {h, k: e.asked[h], s: sum(e.asked[h]), best, b: sum(best)}; }); result = {n, saved};
  e.wants.flat(2).forEach(k => { if (!knows(k)) S.known.push(k); }); const was = S.best[id] || 0; if (id !== 'made') { S.best[id] = Math.max(was, n); if (n >= 24) S.reached = Math.max(S.reached, id + 1); } if (n === 30) glad();
}
function drawEnd() {
  const n = result.n, ul = el('ul', 'saved'), made = S.n === 'made', on = made || S.reached > S.n;
  for (const {h, k, s, best, b} of result.saved) { const li = el('li'), who = HOUSES[h].who; li.append(el('b', '', who), el('span', '', k ? `Gave up the ${THINGS[k].s.toLowerCase()}. ${s < .3 ? 'It saved hardly anything.' : `It saved ${amount(s)}.`}` : 'You didn’t ask for anything.'), k !== best && b - s > .5 ? el('span', 'better', `The ${THINGS[best].s.toLowerCase()} would have saved ${amount(b)}.`) : ''); ul.append(li); }
  const text = n === 30 ? 'Every window on the street was lit until midnight.' : n >= 24 ? 'The street got through it, with a few dark windows.' : 'A lot of it was spent in the dark. You know more about these houses now than you did at six.';
  card(el('h2', '', n === 30 ? 'All of it, lit' : `${n} of 30 hours lit`), p(text), el('h3', '', 'What each house gave up'), ul, !on ? p('Keep 24 hours lit to move on to the next night.', 'soft') : null,
    row(on ? btn(made ? 'Another storm' : S.n + 1 < NIGHTS.length ? 'Next night' : 'Another storm', 'main', () => { made || S.n + 1 >= NIGHTS.length ? storm() : start(S.n + 1); scrollTo(0, 0); }) : null, btn('Try this night again', on ? 'paper' : 'main', () => { start(S.n); scrollTo(0, 0); })), nights());
}
function drawBook() {
  const b = $('book'), ks = [...S.known].sort((x, y) => THINGS[y].c - THINGS[x].c); b.hidden = phase === 'intro' && !ks.length; const ul = el('ul'); for (const k of ks) { const li = el('li', learned.some(l => l[0] === k) ? 'new' : ''); li.append(el('b', '', THINGS[k].s), use(k)); ul.append(li); }
  b.replaceChildren(el('h2', '', 'What you’ve learned'), ks.length ? ul : p('Nothing yet. It fills in as the hours go by.', 'soft'), phase === 'end' ? p('It’s much the same at home. The things that make heat take the most, and light takes very little.') : '');
}
$('sound').onclick = () => { S.sound = !S.sound; draw(); tick(); };
if (S.n === 'made' && !S.made || typeof S.n === 'number' && (S.n > S.reached || !NIGHTS[S.n])) S.n = 0;
start(S.n);
