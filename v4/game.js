'use strict';
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const KEY = 'small-suitcase-2', fresh = () => ({trip: 0, best: {}, at: {}, made: null, sound: true, list: freshList()});
let S = fresh();
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const phone = matchMedia('(max-width:680px)'), mid = matchMedia('(max-width:1080px)'), still = matchMedia('(prefers-reduced-motion:reduce)');
const NOTE_MAX = 5, WIDE = 9.4, TALL = 11;
let sel = null, turn = {}, cell = 50, note = '', going = null;      // going: the day in progress, or null while packing
const trip = () => S.trip === 'made' ? S.made : TRIPS[S.trip];
// where each packed thing is: {b: bag, x, y, r} or {b: 'note'}
const spots = () => S.at[S.trip] ||= Object.fromEntries((trip().pre || []).map((k, i) => [k, {b: 'me', ...pack(trip().pre, 3, 2)[k]}]));
const inside = b => Object.keys(spots()).filter(k => spots()[k].b === b);
const rot = k => spots()[k]?.r ?? turn[k] ?? 0;
const pic = (k, r) => `img/${THINGS[k].img || k}_${turns(k) === 1 ? 0 : r % 2}.webp`;

let ac;
function tone(freqs, len, vol, type = 'sine') {
  if (!S.sound) return;
  try { ac = ac || new AudioContext(); ac.resume(); freqs.forEach((f, n) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n * .06; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); }); } catch {}
}
const soft = () => tone([130], .12, .25, 'triangle'), tick = () => tone([240], .07, .12, 'triangle'), latch = () => tone([880, 600, 860], .06, .12, 'square'), glad = () => tone([523, 659], .35, .1), low = () => tone([196, 165], .3, .15, 'triangle');

// ---- fitting
function fits(k, b, x, y, r) {
  const {w: W, h: H} = BAGS[b], [w, h] = dims(k, r);
  if (x < 0 || y < 0 || x + w > W || y + h > H) return false;
  return inside(b).every(o => { if (o === k) return true; const p = spots()[o], [a, c] = dims(o, p.r); return x >= p.x + a || p.x >= x + w || y >= p.y + c || p.y >= y + h; });
}
function gap(k, b) { const {w: W, h: H} = BAGS[b], r0 = rot(k); for (let i = 0; i < turns(k); i++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fits(k, b, x, y, (r0 + i) % 2)) return {x, y, r: (r0 + i) % 2}; return null; }
function put(k, b, at) {
  if (b === 'note') { if (inside('note').filter(o => o !== k).length >= NOTE_MAX) return say('Five is plenty. Nobody reads a long note at six in the morning.'); spots()[k] = {b}; }
  else {
    const p = at || gap(k, b);
    if (p) spots()[k] = {b, ...p};
    else { const all = pack([...inside(b).filter(o => o !== k), k], BAGS[b].w, BAGS[b].h); if (!all) return say(b === 'me' ? 'There’s only room for the four things you’d turn back for.' : `The ${BAGS[b].n.toLowerCase()} is full. Something else has to move.`); for (const o in all) spots()[o] = {b, ...all[o]}; }   // shuffle the rest along
  }
  sel = null; soft(); save(); draw();
}
function takeOut(k) { delete spots()[k]; tick(); save(); draw(); }
const say = s => { note = s; low(); draw(); };

// ---- drawing
function sprite(k, r, c) { const [w, h] = dims(k, r), im = el('img'); im.src = pic(k, r); im.alt = ''; im.draggable = false; im.style.cssText = `width:${(w + .6) * c}px;height:${(h + .6) * c}px;left:${-.3 * c}px;top:${-.3 * c}px`; return im; }
function thing(k, c) {
  const r = rot(k), [w, h] = dims(k, r), b = el('button', 'thing' + (sel === k ? ' on' : '')); b.style.width = w * c + 'px'; b.style.height = h * c + 'px'; b.dataset.k = k; b.setAttribute('aria-label', THINGS[k].n); b.setAttribute('aria-pressed', sel === k);
  b.append(sprite(k, r, c)); b.onpointerdown = e => grab(e, k, b); b.onclick = e => { if (e.detail === 0) choose(k); }; return b;
}
function drawBags() {
  const room = phone.matches ? innerWidth - 12 : mid.matches ? innerWidth * .5 : innerWidth * .44;
  cell = Math.max(33, Math.floor(Math.min(room / WIDE, phone.matches ? 60 : (innerHeight - 96) / TALL, 74)));
  const box = $('bags'), t = trip(); box.style.width = WIDE * cell + 'px'; box.style.height = TALL * cell + 'px'; box.replaceChildren();
  for (const [b, B] of Object.entries(BAGS)) {
    const away = going && b === 'case' && going.d.held, d = el('div', 'bag' + (going ? ' shut' : '') + (away ? ' away' : '')), im = el('img'); d.id = 'bag-' + b; d.style.cssText = `left:${B.x * cell}px;top:${B.y * cell}px;width:${B.w * cell}px;height:${B.h * cell}px`;
    im.src = `img/${b}_${going ? 'shut' : 'open'}.webp`; im.alt = ''; im.draggable = false; im.style.cssText = `width:${(B.w + 2) * cell}px;height:${(B.h + 2) * cell}px;left:${-cell}px;top:${-cell}px`; d.append(im);
    const hit = el(going ? 'button' : 'div', 'hit'); if (going) { hit.setAttribute('aria-label', B.n); hit.disabled = !going.ask || going.tried.includes(b); if (going.tried.includes(b)) hit.className += ' no'; hit.onclick = () => guess(b); } else hit.onclick = () => { if (sel && spots()[sel]?.b !== b) put(sel, b); }; d.append(hit);
    if (!going) { for (let n = 0; n < B.w * B.h; n++) { const i = el('i'); i.style.cssText = `left:${n % B.w * cell}px;top:${(n / B.w | 0) * cell}px;width:${cell}px;height:${cell}px`; d.append(i); } for (const k of inside(b)) { const p = spots()[k], o = thing(k, cell); o.style.left = p.x * cell + 'px'; o.style.top = p.y * cell + 'px'; d.append(o); } }
    if (going?.found?.b === b) { const f = sprite(going.found.k, 0, cell * 1.25), h = el('div', 'found'); h.append(f); const [w, q] = dims(going.found.k, 0); h.style.cssText = `width:${w * cell * 1.25}px;height:${q * cell * 1.25}px;left:${(B.w - w * 1.25) / 2 * cell}px;top:${(B.h - q * 1.25) / 2 * cell}px`; f.style.left = f.style.top = -.375 * cell + 'px'; d.append(h); }
    const tag = el('span', 'tag', away ? 'Not here' : B.n); tag.style.left = (b === 'case' ? .9 : B.w / 2) * cell + 'px'; tag.style.top = (B.h + (b === 'me' ? .5 : .24)) * cell + 'px'; d.append(tag); box.append(d);
  }
  if (t.note && !going) { const n = el('div'); n.id = 'note'; n.style.cssText = `left:${.25 * cell}px;top:${4 * cell}px;width:${3.75 * cell}px;min-height:${1.5 * cell}px;font-size:${Math.max(14, Math.min(19, cell * .4))}px`; n.append(el('b', '', 'On the front door:')); for (const k of inside('note')) { const b = el('button', '', THINGS[k].n); b.dataset.k = k; b.setAttribute('aria-label', `${THINGS[k].n}, on the note`); b.onclick = e => { e.stopPropagation(); choose(k); }; n.append(b); } n.onclick = () => { if (sel) put(sel, 'note'); }; box.append(n); }
}
function draw() {
  const t = trip(), focus = document.activeElement?.dataset?.k; $('play').classList.toggle('going', !!going); drawBags(); going ? moment() : info(); ticket();
  if (going) return $('tray').replaceChildren();
  const rest = t.items.filter(k => !spots()[k]), x = $('tray').scrollLeft, lay = c => $('tray').replaceChildren(...rest.map(k => thing(k, c)));
  if (phone.matches) lay(38); else { let c = Math.min(cell, 60); do lay(c); while ((c -= 4) >= 34 && $('tray').getBoundingClientRect().bottom + scrollY > innerHeight - 8); }
  if (!rest.length) $('tray').append(el('p', '', 'Everything has a place.')); if (phone.matches) $('tray').append(goButton()); $('tray').scrollLeft = x;
  if (focus) document.querySelector(`[data-k=${focus}]`)?.focus({preventScroll: true});
}
function info() {
  const k = sel, box = $('info'), t = trip(), p = s => el('p', '', s);
  if (!k) { const first = S.trip === 0 && !Object.keys(spots()).length; box.hidden = phone.matches && !note && !first; box.replaceChildren(p(note || 'Drag things into a bag, or tap one to read about it.')); if (!phone.matches) box.append(p('Ask of each thing: when will I need it next?')); note = ''; return; }
  box.hidden = false; const row = el('div', 'row'), here = spots()[k]?.b, btn = (s, c, f) => { const b = el('button', c, s); b.onclick = f; row.append(b); };
  for (const [b, B] of Object.entries(BAGS)) if (b !== here) btn(B.n, 'main', () => put(k, b));
  if (t.note && here !== 'note') btn('Door note', 'main', () => put(k, 'note')); if (here) btn('Take it out', 'paper', () => takeOut(k));
  box.replaceChildren(p(THINGS[k].t), ...(t.note && THINGS[k].use ? [el('p', 'where', 'Still in use in the morning.')] : []), ...(note ? [el('p', 'bad', note)] : []), row); note = '';
}
function choose(k) {
  sel = sel === k ? null : k; tick(); draw();
}
function ticket() {
  const t = trip(), box = $('ticket'); box.replaceChildren(el('h2', '', t.to), el('p', 'when', t.when));
  if (!going) {
    box.append(...t.brief.map(s => el('p', '', s))); if (!phone.matches) box.append(goButton());
  } else { const ul = el('ul', 'day'); t.day.slice(0, going.i + 1).forEach((m, i) => { const li = el('li', i === going.i ? 'now' : ''); li.append(el('b', '', m.t), document.createTextNode(m.p)); if (going.cost[i]) li.append(el('span', 'cost', ` +${going.cost[i]} min`)); ul.append(li); }); box.append(ul); }
  const nav = [...TRIPS.map((q, i) => [i, String(i + 1), q.to]), ['made', 'Any trip', 'A made-up trip']];
  $('trips').replaceChildren(...nav.map(([i, s, name]) => { const b = el('button', S.best[i] !== undefined ? 'done' : '', s); b.setAttribute('aria-label', name); if (S.trip === i) b.setAttribute('aria-current', 'true'); b.disabled = i === 'made' ? S.best[TRIPS.length - 1] === undefined : i > 0 && S.best[i - 1] === undefined; b.onclick = () => i === 'made' ? make() : start(i); return b; }));
}
function goButton() { const left = trip().items.filter(k => !spots()[k]), go = el('button', 'main' + (left.length ? ' wait' : ''), trip().note ? 'Go to bed' : 'Close the bags'); go.id = 'go'; go.onclick = () => leave(left); return go; }
function start(i) { S.trip = i; sel = null; going = null; turn = {}; note = ''; show('play'); save(); $('tray').scrollLeft = 0; draw(); scrollTo(0, 0); }
function make() { S.made = anyTrip(); S.at.made = undefined; delete S.at.made; start('made'); }

// ---- dragging
let drag = null;
function grab(e, k, b) {
  if (e.button) return; const q = b.getBoundingClientRect(), r = rot(k), [w, h] = dims(k, r);
  drag = {k, r, b, id: e.pointerId, x: e.clientX, y: e.clientY, fx: (e.clientX - q.left) / q.width, fy: (e.clientY - q.top) / q.height, touch: e.pointerType === 'touch', from: spots()[k], live: false};
}
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.live) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.live = true; drag.b.classList.add('lifted'); drag.fly = el('div'); drag.fly.id = 'fly'; document.body.append(drag.fly); wear(); tick(); }
  drag.cx = e.clientX; drag.cy = e.clientY; hover();
});
function wear() { drag.fly.replaceChildren(sprite(drag.k, drag.r, cell)); }
const clear = () => { document.querySelectorAll('.bag i').forEach(i => { i.className = ''; }); if ($('note')) $('note').className = ''; };
function hover() {
  const {k, r} = drag, [w, h] = dims(k, r), left = drag.cx - drag.fx * w * cell, top = drag.cy - drag.fy * h * cell - (drag.touch ? cell * .7 : 0), mx = left + w * cell / 2, my = top + h * cell / 2;
  drag.fly.style.transform = `translate(${left}px,${top}px)`; clear(); drag.to = null;
  const n = $('note')?.getBoundingClientRect(); if (n && mx > n.left - 9 && mx < n.right + 9 && my > n.top - 9 && my < n.bottom + 9) { drag.to = {b: 'note'}; $('note').className = 'yes'; return; }
  for (const [b, B] of Object.entries(BAGS)) {
    const q = $('bag-' + b).getBoundingClientRect(), m = cell * .45; if (mx < q.left - m || mx > q.right + m || my < q.top - m || my > q.bottom + m) continue;
    const x = Math.max(0, Math.min(B.w - w, Math.round((left - q.left) / cell))), y = Math.max(0, Math.min(B.h - h, Math.round((top - q.top) / cell))), ok = fits(k, b, x, y, r); drag.to = {b, at: ok ? {x, y, r} : null};
    const c = document.querySelectorAll(`#bag-${b} i`); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const s = c[(y + j) * B.w + x + i]; if (s && x + i < B.w) s.className = ok ? 'yes' : 'no'; }
  }
}
function drop(e, cancelled) {
  if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; d.fly?.remove(); d.b.classList.remove('lifted'); clear();
  if (cancelled) return; if (!d.live) return choose(d.k);
  if (d.to) { turn[d.k] = d.r; sel = null; return put(d.k, d.to.b, d.to.at); }
  if (d.from) takeOut(d.k);
}
addEventListener('pointerup', e => drop(e)); addEventListener('pointercancel', e => drop(e, true));
addEventListener('keydown', e => { if ((e.key === 'r' || e.key === 'R') && drag?.live && turns(drag.k) > 1) { drag.r = 1 - drag.r; wear(); hover(); } });

// ---- the day
function leave(left) {
  const t = trip();
  if (left.length && !going) return dialog('Leave these behind?', [el('p', '', `Your ${left.map(k => THINGS[k].n).join(', ').replace(/, ([^,]*)$/, ' and $1')} ${left.length > 1 || ['cards', 'keys', 'glasses', 'clothes', 'shirts', 'shoes', 'buds', 'liquids'].includes(left[0]) ? 'aren’t' : 'isn’t'} packed${t.note ? ' or on the note' : ''}.`)], [['Keep packing', 'main'], ['Go anyway', 'paper', depart]]);
  depart();
}
function depart() {
  const at = Object.fromEntries(trip().items.map(k => [k, spots()[k]?.b || 'out'])); latch(); sel = null; going = {d: begin(at), i: -1, cost: {}, tried: []}; next(); scrollTo(0, 0);
}
function next() {
  const g = going, t = trip(); g.i++; g.tried = []; g.said = []; g.ask = null; g.found = null; if (g.i >= t.day.length) return home();
  const m = t.day[g.i], was = g.d.lost; if (m.back) g.d.held = false; if (m.do) { g.said = happen(g.d, m.do, t.items); g.said.some(s => s[0] === 'bad') ? low() : tick(); } g.ask = m.ask || null; count(was); draw();
}
const count = was => { const x = going.d.lost - was; if (x) going.cost[going.i] = (going.cost[going.i] || 0) + x; };
function guess(where) {
  const g = going, was = g.d.lost, a = answer(g.d, g.ask, where); count(was); g.said = g.said.filter(s => !s[2]).concat([[a.cls, a.text, 1]]); if (a.right) { if (where !== 'out' && !(where === 'case' && g.d.held)) g.found = {k: g.ask, b: where}; g.ask = null; a.cls === 'good' ? glad() : low(); } else { g.tried.push(where); low(); } draw(); $('info').querySelector('button:not(:disabled)')?.focus({preventScroll: true});
}
function moment() {
  const g = going, m = trip().day[g.i], box = $('info'), row = el('div', 'row'), btn = (s, c, f, off) => { const b = el('button', c, s); b.onclick = f; b.disabled = !!off; row.append(b); }; box.hidden = false;
  if (g.ask) { for (const [b, B] of Object.entries(BAGS)) btn(B.n, 'paper', () => guess(b), g.tried.includes(b)); btn('Not with me', 'paper', () => guess('out'), g.tried.includes('out')); } else btn('Go on', 'main', next);
  box.replaceChildren(el('p', 'where', `${m.t}, ${m.p[0].toLowerCase() + m.p.slice(1)}`), el('h2', '', m.s), ...g.said.map(([c, s]) => el('p', c, s)), ...(g.ask ? [el('p', '', `Where ${/s$/.test(THINGS[g.ask].n) ? 'are' : 'is'} your ${THINGS[g.ask].n}?`)] : []), row);
}
function home() {
  const g = going, t = trip(), lost = g.d.lost, had = S.best[S.trip]; S.best[S.trip] = Math.min(had ?? 1e9, lost); save(); going.i = t.day.length - 1; draw();
  const body = [], ul = el('ul', 'slips'); g.d.trouble.sort((a, b) => b.m - a.m).slice(0, 5).forEach(x => { const li = el('li'), n = THINGS[x.k].n, h = THINGS[x.k].home, was = spots()[x.k]?.b; li.append(el('span', '', `${n[0].toUpperCase() + n.slice(1)}. ${t.note && THINGS[x.k].use ? was === 'note' ? 'In the ' + BAGS[h].n.toLowerCase() + ', off the note.' : 'On the note, next time.' : was === h ? h === 'me' ? 'On you all along.' : `In the ${BAGS[h].n.toLowerCase()} all along.` : h === 'me' ? 'On you, always.' : `${BAGS[h].n}, next time.`}`), el('b', '', `${x.m} min`)); ul.append(li); });
  if (lost) body.push(el('p', '', 'Here’s where the time went.'), ul); else body.push(el('p', '', 'You never had to look for anything. That’s the whole trick.'));
  const h = el('div', 'habit'); h.append(el('strong', '', t.habit), document.createTextNode(t.why)); body.push(h);
  const n = S.trip === 'made' ? null : S.trip + 1, over = () => { going = null; draw(); };
  dialog(lost ? `You lost ${lost >= 60 ? `${Math.floor(lost / 60)} h ${lost % 60 ? lost % 60 + ' min' : ''}`.trim() : lost + ' minutes'}` : 'You lost no time at all', body, [
    ...(n !== null && n < TRIPS.length ? [['Next trip', 'main', () => start(n)]] : [['Make my packing list', 'main', openList], ['Another trip', 'paper', make]]), ['Pack this one again', 'paper', over]], over);
  lost ? 0 : tone([523, 659, 784], .7, .12);
}
function dialog(title, body, buttons, onclose) {
  const d = $('card'); let picked = false; $('cardname').textContent = title; $('cardbody').replaceChildren(...body);
  $('cardbuttons').replaceChildren(...buttons.map(([s, c, f]) => { const b = el('button', c, s); b.onclick = () => { picked = true; d.close(); f?.(); }; return b; })); d.onclose = () => { if (!picked) onclose?.(); }; d.showModal(); d.scrollTop = 0;
}
// ---- the real list
const show = id => { $('play').hidden = id !== 'play'; $('list').hidden = id !== 'list'; $('mylist').textContent = id === 'list' ? 'Back to the game' : 'My packing list'; };
function openList() { going = null; show('list'); drawList(S.list, {el, save, box: $('list'), back: () => start(S.trip)}); scrollTo(0, 0); }
$('mylist').onclick = () => $('list').hidden ? openList() : start(S.trip);
const soundLook = () => { $('sound').textContent = S.sound ? 'Sound on' : 'Sound off'; };
$('sound').onclick = () => { S.sound = !S.sound; soundLook(); save(); tick(); };
let was = innerWidth; addEventListener('resize', () => { if (phone.matches && innerWidth === was) return; was = innerWidth; if (!$('play').hidden && !drag) draw(); });
if (S.trip === 'made' && !S.made) S.trip = 0;
soundLook(); start(S.trip);
