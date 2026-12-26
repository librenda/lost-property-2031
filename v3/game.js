'use strict';
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const KEY = 'small-suitcase-1', fresh = () => ({trip: 0, best: {}, packed: {}, used: {}, marks: [], made: null, sound: true});
let S = fresh();
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} window.claude?.hot?.snapshot?.(() => S); };
const still = matchMedia('(prefers-reduced-motion:reduce)'), phone = matchMedia('(max-width:680px)');
let sel = null, turn = {}, cell = 60, fails = 0;          // the selected thing, how each is turned, square size in pixels
const trip = () => S.trip === 'made' ? S.made : TRIPS[S.trip];
const inBag = () => S.packed[S.trip] ||= {};
const pic = (k, r) => `img/${k}_${turns(k) === 1 ? 0 : r % turns(k)}.webp`;
const dims = (k, r) => r % 2 ? [ALL[k].h, ALL[k].w] : [ALL[k].w, ALL[k].h];
const rot = k => inBag()[k]?.r ?? turn[k] ?? 0;

let ac;
function tone(freqs, len, vol, type = 'sine') {
  if (!S.sound) return;
  try { ac = ac || new AudioContext(); ac.resume(); freqs.forEach((f, n) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n * .05; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); }); } catch {}
}
const soft = () => tone([130], .12, .25, 'triangle'), pick = () => tone([240], .07, .12, 'triangle'), latch = () => tone([900, 620], .06, .16, 'square'), glad = () => tone([523, 659, 784], .7, .12), low = () => tone([196, 165], .3, .16, 'triangle');

// ---- fitting
function taken(skip) { const m = new Map(); for (const [k, p] of Object.entries(inBag())) if (k !== skip) for (const [a, b] of shape(k, p.r)) m.set(`${p.x + a},${p.y + b}`, k); return m; }
function fits(k, x, y, r) { const [W, H] = trip().bag, t = taken(k); return shape(k, r).every(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < W && y + b < H && !t.has(`${x + a},${y + b}`)); }
function firstSpot(k) { const [W, H] = trip().bag, r0 = rot(k); for (let i = 0; i < turns(k); i++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fits(k, x, y, r0 + i)) return {x, y, r: (r0 + i) % turns(k)}; return null; }
function put(k, p) { inBag()[k] = p; turn[k] = p.r; sel = k; soft(); save(); draw(); }
function takeOut(k) { turn[k] = rot(k); delete inBag()[k]; pick(); save(); draw(); }
function spin(k) {
  if (turns(k) === 1) return;
  const p = inBag()[k], r = (rot(k) + 1) % turns(k);
  if (p) {
    for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1], [-2, 0], [0, -2], [-1, -1], [-3, 0], [0, -3]]) if (fits(k, p.x + dx, p.y + dy, r)) return put(k, {x: p.x + dx, y: p.y + dy, r});
    return say('There isn’t room to turn it there.');
  }
  turn[k] = r; pick(); draw();
}

// ---- drawing
function sprite(k, r, c) { const [w, h] = dims(k, r), im = el('img'); im.src = pic(k, r); im.alt = ''; im.draggable = false; im.style.cssText = `width:${(w + .6) * c}px;height:${(h + .6) * c}px;left:${-.3 * c}px;top:${-.3 * c}px`; return im; }
function thing(k, c) {
  const r = rot(k), [w, h] = dims(k, r), b = el('button', 'thing' + (OWN[k] ? ' own' : '') + (sel === k ? ' on' : ''));
  b.style.width = w * c + 'px'; b.style.height = h * c + 'px'; b.dataset.k = k; b.setAttribute('aria-label', ALL[k].text); b.setAttribute('aria-pressed', sel === k);
  b.append(sprite(k, r, c)); b.onpointerdown = e => grab(e, k, b); b.onclick = e => { if (e.detail === 0) choose(k); };
  return b;
}
function measure() {
  const [W, H] = trip().bag, wide = $('middle').clientWidth, tall = phone.matches ? 1e4 : innerHeight - 190;
  cell = Math.floor(Math.max(36, Math.min(wide / (W + 1.05), tall / (H + 1.35), 104)));
}
function draw(focus = document.activeElement?.dataset?.k) {
  const t = trip(), [W, H] = t.bag; measure();
  const bag = $('bag'), m = .52 * cell; bag.style.width = W * cell + 'px'; bag.style.height = H * cell + 'px'; bag.style.margin = `${m}px ${m}px ${.85 * cell}px`;
  const im = $('case'), src = `img/bag${W}${H}.webp`; if (im.getAttribute('src') !== src) im.src = src;
  im.style.cssText = `width:${(W + 2) * cell}px;height:${(H + 2) * cell}px;left:${-cell}px;top:${-cell}px;max-width:none`;
  $('cells').replaceChildren(...Array.from({length: W * H}, (_, n) => { const i = el('i'); i.style.cssText = `left:${n % W * cell}px;top:${(n / W | 0) * cell}px;width:${cell}px;height:${cell}px`; return i; }));
  $('inside').replaceChildren(...Object.entries(inBag()).sort(([a], [b]) => a < b ? -1 : 1).map(([k, p]) => { const b = thing(k, cell); b.style.left = p.x * cell + 'px'; b.style.top = p.y * cell + 'px'; return b; }));
  info(); const x = $('tray').scrollLeft, rest = [...t.own, ...Object.keys(THINGS)].filter(k => !inBag()[k]);
  const lay = c => $('tray').replaceChildren(...rest.map(k => thing(k, c)));
  if (phone.matches) lay(33);
  else { rest.sort((a, b) => dims(b, rot(b))[1] - dims(a, rot(a))[1]); let c = 52; do lay(c); while ((c -= 3) >= 32 && $('tray').getBoundingClientRect().bottom + scrollY > innerHeight - 8); }
  $('tray').scrollLeft = x;
  const left = t.own.filter(k => !inBag()[k]); $('close').classList.toggle('wait', left.length > 0);
  $('hint').hidden = fails < 2;
  if (focus) document.querySelector(`.thing[data-k=${focus}]`)?.focus({preventScroll: true});
}
let note = '';
const say = s => { note = s; info(); };
function info() {
  const box = $('info'), k = sel, t = trip();
  box.hidden = phone.matches && !k && !note && (S.trip !== 0 || Object.keys(inBag()).length > 0);
  if (!k) { box.replaceChildren(el('p', '', note || 'Drag things into the suitcase, or tap one to read about it.')); if (!phone.matches) box.append(el('p', '', 'Work out what this trip needs. If there is nowhere to plug in, some things won’t last without help.')); note = ''; return; }
  const p = el('p', '', ALL[k].text), row = el('div', 'row'), a = el('button', 'main', inBag()[k] ? 'Take it out' : 'Put it in'), kids = [p];
  if (THINGS[k]?.days) { const q = el('p'); q.append(el('strong', '', `Runs ${THINGS[k].days} night${THINGS[k].days > 1 ? 's' : ''} on a charge.`)); kids.push(q); }
  if (note) kids.push(el('p', '', note)); note = '';
  a.id = 'put'; a.onclick = () => { if (inBag()[k]) return takeOut(k); const s = firstSpot(k); s ? put(k, s) : say('There is no gap that shape. Move something first.'); };
  row.append(a); if (turns(k) > 1) { const b = el('button', 'paper', 'Turn it'); b.id = 'turnit'; b.onclick = () => spin(k); row.append(b); }
  box.replaceChildren(...kids, row);
}
function choose(k) {
  sel = sel === k ? null : k; pick(); draw(k);
  if (!phone.matches || !sel) return;
  const b = $('case').getBoundingClientRect(), dock = $('things').getBoundingClientRect().top;   // keep the suitcase in sight above the tray
  if (b.top < 0 || b.bottom > dock) scrollBy({top: Math.min(b.top, b.bottom - dock), behavior: still.matches ? 'auto' : 'smooth'});
}
function ticket() {
  const t = trip(), f = el('ul', 'facts'), L = el('div', 'letters');
  for (const s of [`${t.nights} nights`, t.sun ? 'Sunny' : 'Cloudy', t.sockets ? 'Somewhere to plug in' : 'Nowhere to plug in']) f.append(el('li', '', s));
  L.append(el('p', 'letter', t.say), ...t.needs.map(n => el('p', 'letter', NEEDS[n].ask)), el('p', 'sign', t.who));
  $('ticket').replaceChildren(el('h2', '', t.to), f, L);
  $('trips').replaceChildren(...TRIPS.map((q, i) => { const b = el('button', S.best[i] !== undefined ? 'done' : '', String(i + 1)); b.setAttribute('aria-label', `Trip ${i + 1}, ${q.to}`); if (S.trip === i) b.setAttribute('aria-current', 'true'); b.disabled = i > 0 && S.best[i - 1] === undefined && S.best[i] === undefined; b.onclick = () => go(i); return b; }));
}
function go(i) { S.trip = i; sel = null; fails = 0; turn = {}; $('end').hidden = true; $('play').hidden = false; save(); ticket(); $('tray').scrollLeft = 0; draw(null); scrollTo(0, 0); }

// ---- dragging
let drag = null;
function grab(e, k, b) {
  if (e.button) return;
  const box = b.getBoundingClientRect(), r = rot(k), [w, h] = dims(k, r);
  drag = {k, r, b, id: e.pointerId, x: e.clientX, y: e.clientY, fx: (e.clientX - box.left) / box.width * w, fy: (e.clientY - box.top) / box.height * h, touch: e.pointerType === 'touch', from: inBag()[k], live: false};
}
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.live) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.live = true; drag.b.classList.add('lifted'); drag.fly = el('div'); drag.fly.id = 'fly'; document.body.append(drag.fly); wear(); pick(); }
  drag.cx = e.clientX; drag.cy = e.clientY; hover();
});
function wear() { drag.fly.replaceChildren(sprite(drag.k, drag.r, cell)); }
function hover() {
  const {k, r} = drag, lift = drag.touch ? cell * .7 : 0, [w, h] = dims(k, r), left = drag.cx - Math.min(drag.fx, w) * cell, top = drag.cy - Math.min(drag.fy, h) * cell - lift, b = $('bag').getBoundingClientRect(), [W, H] = trip().bag;
  drag.fly.style.transform = `translate(${left}px,${top}px)`;
  const x = Math.round((left - b.left) / cell), y = Math.round((top - b.top) / cell), over = x > -w && y > -h && x < W && y < H, ok = over && fits(k, x, y, r);
  drag.at = over ? {x, y, r, ok} : null;
  const on = over ? new Set(shape(k, r).map(([a, c]) => `${x + a},${y + c}`)) : new Set();
  [...$('cells').children].forEach((i, n) => { const hit = on.has(`${n % W},${n / W | 0}`); i.className = hit ? ok ? 'yes' : 'no' : ''; });
}
function drop(e, cancelled) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null; d.fly?.remove(); d.b.classList.remove('lifted'); [...$('cells').children].forEach(i => { i.className = ''; });
  if (cancelled) return;
  if (!d.live) return choose(d.k);
  turn[d.k] = d.r; sel = d.k;
  if (d.at?.ok) return put(d.k, {x: d.at.x, y: d.at.y, r: d.r});
  if (d.from && !d.at) return takeOut(d.k);
  if (d.from) turn[d.k] = d.from.r; if (d.at) note = 'It doesn’t fit there.'; draw(null);
}
addEventListener('pointerup', e => drop(e)); addEventListener('pointercancel', e => drop(e, true));
$('cells').onclick = e => {
  if (!sel || inBag()[sel]) return;
  const b = $('bag').getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / cell), y = Math.floor((e.clientY - b.top) / cell), r = rot(sel);
  for (const [a, c] of shape(sel, r)) if (fits(sel, x - a, y - c, r)) return put(sel, {x: x - a, y: y - c, r});
  say('It doesn’t fit there.');
};
addEventListener('keydown', e => {
  if ($('card').open) return;
  if (e.key === 'r' || e.key === 'R') { if (drag?.live) { drag.r = (drag.r + 1) % turns(drag.k); wear(); hover(); } else if (sel) spin(sel); }
  const d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key], p = sel && inBag()[sel];
  if (d && p && document.activeElement?.dataset?.k === sel) { e.preventDefault(); if (fits(sel, p.x + d[0], p.y + d[1], p.r)) put(sel, {x: p.x + d[0], y: p.y + d[1], r: p.r}); }
});

// ---- closing the case
const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
async function photograph() {
  const cv = $('photo'), c = cv.getContext('2d'), [W, H] = trip().bag, u = Math.min(1200 / (W + 1.6), 800 / (H + 1.6)), ox = (1200 - W * u) / 2, oy = (800 - H * u) / 2 - .15 * u, all = Object.entries(inBag());
  const [floor, bag, ...pics] = await Promise.all([load('img/boards.webp'), load(`img/bag${W}${H}.webp`), ...all.map(([k, p]) => load(pic(k, p.r)))]);
  if (floor) c.drawImage(floor, 200, 200, 1200, 800, 0, 0, 1200, 800);
  if (bag) c.drawImage(bag, ox - u, oy - u, (W + 2) * u, (H + 2) * u);
  all.forEach(([k, p], n) => { const [w, h] = dims(k, p.r); if (pics[n]) c.drawImage(pics[n], ox + (p.x - .3) * u, oy + (p.y - .3) * u, (w + .6) * u, (h + .6) * u); });
}
$('close').onclick = async () => {
  const t = trip(), missing = t.own.filter(k => !inBag()[k]);
  if (missing.length) { sel = missing[0]; low(); note = 'This has to come. Find it a place first.'; return draw(null); }
  latch(); const kit = Object.keys(inBag()), v = judge(t, kit), [W, H] = t.bag, spare = W * H - kit.reduce((s, k) => s + size(k), 0);
  await photograph();
  $('lines').replaceChildren(...t.needs.map(n => el('li', v.needs[n] === 'ok' ? '' : 'bad', NEEDS[n][v.needs[n]])));
  const good = t.needs.filter(n => v.needs[n] === 'ok').length, b = $('cardbuttons'); b.replaceChildren();
  const btn = (s, c, f) => { const x = el('button', c, s); x.onclick = f; b.append(x); return x; };
  if (v.all) {
    const top = solve(t)[0].spare, had = S.best[S.trip]; if (S.trip !== 'made') { S.best[S.trip] = Math.max(had ?? -1, spare); }
    if (had === undefined || S.trip === 'made') for (const k of kit) if (THINGS[k]) S.used[k] = (S.used[k] || 0) + 1;
    $('cardname').textContent = `${t.who} is home again`;
    $('room').textContent = spare >= top ? `${spare ? `You left ${spare} square${spare > 1 ? 's' : ''} empty` : 'You filled every square'}. Nobody could have packed it lighter.` : `You left ${spare || 'no'} square${spare === 1 ? '' : 's'} empty. There is a way to leave ${top}.`;
    const next = S.trip === 'made' ? 'made' : S.trip + 1;
    btn(next === 'made' ? 'Another trip' : next < TRIPS.length ? 'Next trip' : 'Unpack', 'main', () => { $('card').close(); next === 'made' ? make() : next < TRIPS.length ? go(next) : finish(); });
    btn('Pack it again', 'paper', () => $('card').close()); setTimeout(glad, 180); fails = 0;
  } else {
    fails++; $('cardname').textContent = good ? `${t.who} wrote from the road` : `${t.who} is not pleased`;
    $('room').textContent = Object.values(v.needs).includes('flat') ? 'Something ran out of charge. Count the nights, and look at the weather.' : 'Something that would have helped stayed behind.';
    btn('Pack it again', 'main', () => $('card').close()); setTimeout(low, 180);
  }
  save(); $('card').showModal(); $('card').scrollTop = 0; b.firstChild.focus({preventScroll: true}); ticket();
};
$('card').addEventListener('close', () => { if (!$('play').hidden) draw(null); });
$('empty').onclick = () => { S.packed[S.trip] = {}; sel = null; pick(); save(); draw(null); };
$('hint').onclick = () => {
  const have = Object.keys(inBag()).filter(k => THINGS[k]), ways = solve(trip(), 40).sort((a, b) => b.kit.filter(k => have.includes(k)).length - a.kit.filter(k => have.includes(k)).length), kit = ways[0].kit;
  const want = kit.find(k => !have.includes(k)), extra = have.find(k => !kit.includes(k));
  if (want && !(extra && !firstSpot(want))) { sel = want; note = 'This would help.'; }
  else if (extra) { sel = extra; note = 'You can manage without this one.'; }
  else { S.packed[S.trip] = {...ways[0].at}; note = 'Like this. Everything fits if you turn a few things.'; sel = null; save(); }
  draw(null); const b = sel && document.querySelector(`.thing[data-k=${sel}]`); if (b) { b.classList.add('glow'); if (!inBag()[sel]) b.scrollIntoView({block: 'nearest', inline: 'center', behavior: still.matches ? 'auto' : 'smooth'}); }
};
function make() { S.made = madeUp(); S.packed.made = {}; go('made'); }

// ---- after the last trip
const WANT = {reader: 'the page that turns into any book', slate: 'the wide page you can write on', buds: 'the two stones that let us talk', glasses: 'the glasses that write down what people say', ring: 'the ring that warns you a day early', bottle: 'the bottle that makes a stream safe', stone: 'the stone that keeps a bed warm', jacket: 'the coat that warms itself', lamp: 'the lamp that bends to where you look', box: 'the box that answers without a signal', nose: 'the nose that checks a plate for you', suncloth: 'the cloth that drinks sunlight', crank: 'the little winding wheel', cell: 'the spare charge', book: 'the red book', umbrella: 'the umbrella'};
function finish() {
  S.trip = TRIPS.length - 1; $('play').hidden = true; $('end').hidden = false;
  const box = el('div'), m = el('div', 'marks'), row = el('div', 'row'), copy = el('button', 'main', 'Copy my list'), more = el('button', 'main', 'Make up a trip'), again = el('button', 'paper', 'Start over');
  const look = () => { copy.hidden = !S.marks.length; };
  for (const [k] of Object.entries(S.used).filter(([k]) => WANT[k]).sort((a, b) => b[1] - a[1])) {
    const b = el('button'), im = el('img'); im.src = pic(k, 0); im.alt = ''; b.append(im, el('span', '', WANT[k][0].toUpperCase() + WANT[k].slice(1))); b.dataset.k = k; b.setAttribute('aria-pressed', S.marks.includes(k));
    b.onclick = () => { S.marks = S.marks.includes(k) ? S.marks.filter(x => x !== k) : [...S.marks, k]; b.setAttribute('aria-pressed', S.marks.includes(k)); pick(); look(); save(); }; m.append(b);
  }
  copy.onclick = async () => { const s = 'In my suitcase, a few years from now: ' + S.marks.map(k => WANT[k]).join('; ') + '.'; try { await navigator.clipboard.writeText(s); copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy my list'; }, 1800); } catch { copy.replaceWith(el('p', '', s)); } };
  more.onclick = make; again.onclick = () => { S = {...fresh(), sound: S.sound}; go(0); };
  row.append(more, copy, again); look(); box.append(el('h2', '', 'Everyone is home'), el('p', '', 'These are the things you sent with them, most travelled first. Which would you keep in your own suitcase? Tap the ones you want.'), m, row); $('end').replaceChildren(box); save(); ticket(); scrollTo(0, 0);
}
const soundLook = () => { $('sound').textContent = S.sound ? 'Sound on' : 'Sound off'; };
$('sound').onclick = () => { S.sound = !S.sound; soundLook(); save(); pick(); };
let was = innerWidth; addEventListener('resize', () => { if (phone.matches && innerWidth === was) return; was = innerWidth; if (!$('play').hidden && !drag) draw(null); });
function start(d) { if (d && d.packed) Object.assign(S, d); if (S.trip === 'made' && !S.made) S.trip = 0; soundLook(); go(S.trip); }
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start();
