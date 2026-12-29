'use strict';
const KEY = 'three-mornings-1', $ = i => document.getElementById(i);
let S = {at: 0, open: 0, done: {}, kept: {}, met: false, sound: true, houses: 0}; try { Object.assign(S, JSON.parse(localStorage[KEY] || '{}')); } catch {}
const save = () => { try { localStorage[KEY] = JSON.stringify(S); } catch {} };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const btn = (x, c, f) => { const b = el('button', c, x); b.onclick = f; return b; };
let L, M, rooms, cards, phase, tries, hint, open, runs, timer, fast = false, told, extra;
// ---- pictures
const pics = {}, SHEET = ['h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'cat', 'mat', 'rug', 'chair', 'stool', 'plant', 'basket', 'box', 'mug', 'post', 'sock', 'glasses'], STUFF = ['chair', 'stool', 'plant', 'basket', 'box', 'cat'];
for (const n of ['floor', 'things']) { pics[n] = new Image(); pics[n].onload = () => paint(); pics[n].src = `img/${n}.webp`; }
function put(g, W, name, x, y, up = 0, k = 1) { const u = W / 6.5, i = SHEET.indexOf(name), sx = (x + .75) * u, sy = (2.8 - (2.5 - y) * .788 - up) * u, s = 2 * u * k; g.drawImage(pics.things, i % 10 * 256, (i / 10 | 0) * 256, 256, 256, sx - s / 2, sy - .234 * u * k - s / 2, s, s); }
const stuff = (room, c, i) => { const v = (c * 7 + room.x * 5 + room.goal + i) % 11; return STUFF[v === 10 && i ? 5 : v % 5]; };
function draw(cv, room, h, p) {
  if (!pics.floor.complete || !pics.things.complete || !pics.things.naturalWidth) return;
  const W = Math.round(cv.clientWidth * Math.min(3, devicePixelRatio || 1)) || 600; if (cv.width !== W) { cv.width = W; cv.height = Math.round(W * 684 / 832); }
  const g = cv.getContext('2d'), u = W / 6.5; g.imageSmoothingQuality = 'high'; g.drawImage(pics.floor, 0, 0, W, cv.height);
  g.fillStyle = '#6b431c1c'; for (let c = 0; c < 36; c++) if ((c % N + (c / N | 0)) % 2) g.fillRect((c % N + .25) * u, (2.8 - (3 - (c / N | 0)) * .788) * u, u, .788 * u);
  const f = h.from || h, e = p < .5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p), x = f.x + (h.x - f.x) * e, y = f.y + (h.y - f.y) * e;
  for (const c of room.rug) put(g, W, 'rug', c % N, c / N | 0); put(g, W, 'mat', room.goal % N, room.goal / N | 0);
  const all = room.solid.map((c, i) => [stuff(room, c, i), c % N, c / N | 0]); for (const c of (p < .6 && f.left ? f.left : h.left)) all.push([L.thing, c % N, c / N | 0]);
  const turn = ((h.d - f.d + 5) % 4) - 1, half = Math.round((f.d + turn * e) * 2), dir = ((2 - half) % 8 + 8) % 8; all.push(['h' + dir, x, y + .01, 1]);
  all.sort((a, b) => a[2] - b[2]);
  for (const [n, a, b, me] of all) { put(g, W, n, a, b); if (me) { const has = p < .6 ? f.has : h.has; if (has) put(g, W, L.thing, a, b, .37, .85); if (h.bump && p < .7) { g.strokeStyle = '#b9472c'; g.lineWidth = u * .06; const q = [0, 1, 0, -1][h.d], r = [-1, 0, 1, 0][h.d]; g.beginPath(); g.arc((x + .75 + q * .45) * u, (2.8 - (2.5 - y) * .788 - .1 + r * .35) * u, u * .14, 0, 7); g.stroke(); } } }
  if (h.done) { g.strokeStyle = '#fff'; g.lineWidth = u * .09; g.beginPath(); let Y; const X = (room.goal % N + .75) * u; Y = (2.8 - (2.5 - (room.goal / N | 0)) * .788 - .95) * u; Y = Math.max(.25 * u, Y); g.moveTo(X - .16 * u, Y); g.lineTo(X - .04 * u, Y + .13 * u); g.lineTo(X + .2 * u, Y - .15 * u); g.stroke(); g.strokeStyle = '#2f6d43'; g.lineWidth = u * .05; g.stroke(); }
}
function paint(p = 1) { if (rooms) document.querySelectorAll('#rooms canvas').forEach((c, i) => shown(i) && draw(c, rooms[i], runs[i] || enter(rooms[i]), p)); }
// ---- sound
let ac; function note(f, t = .12, v = .05, w = 0) { if (!S.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + w; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + t); } catch {} }
// ---- the screen
const shown = i => i < 3 || open;
const words = ([a, w]) => (w ? WHEN[w].n + ', ' + ACTIONS[a].n.toLowerCase() : ACTIONS[a].n);
function caption(i) {
  const h = runs[i]; if (!shown(i)) return 'Tomorrow';
  if (!h) return i === 3 ? (extra ? 'One it missed' : 'The new morning') : ['The first morning', 'The second morning', 'The third morning'][i];
  if (h.done) return L.thing === 'sock' ? 'All three, home' : 'It got there'; if (h.idle) return 'It stopped. None of the cards fit here'; if (h.stuck) return 'Going round in circles';
  if (h.bump) return 'Something’s in the way'; return h.on === undefined ? 'Ready' : words(cards[h.on]);
}
function makeRooms() {
  const box = $('rooms'); box.replaceChildren(...[0, 1, 2, 3].map(i => { const f = el('figure'), c = el('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Morning ${i + 1}, a small room seen from above`); const p = el('figcaption'); p.append(el('span', 'dot n' + i, i + 1), el('span', 'txt')); f.append(c, p); if (i === 3) { const v = el('div', 'veil'); v.append(el('b', '', 'Tomorrow'), el('span', '', 'You won’t see this one until the other three work.')); f.append(v); } return f; }));
}
function show() {
  document.body.dataset.phase = phase; $('where').textContent = L.free ? `Another house: ${L.name}` : `${L.day}: ${L.name.toLowerCase()}`; $('sound').textContent = S.sound ? 'Sound on' : 'Sound off';
  document.querySelectorAll('#rooms figure').forEach((f, i) => { const h = runs[i]; f.className = (shown(i) ? '' : 'shut ') + (h && h.done ? 'ok' : h && h.stuck ? 'no' : ''); f.querySelector('.txt').textContent = caption(i); const v = f.querySelector('.veil'); if (v) v.hidden = shown(i), v.style.display = shown(i) ? 'none' : ''; });
  const list = $('list'), busy = phase === 'run'; list.replaceChildren(...cards.map(([a, w], n) => {
    const li = el('li'), d = el('div'), on = [0, 1, 2, 3].filter(i => runs[i] && !runs[i].done && (busy || phase === 'fail') && runs[i].on === n); if (on.length) li.className = 'on';
    if (L.when.length) { const s = el('select'); s.setAttribute('aria-label', `When card ${n + 1} applies`); for (const k of ['', ...L.when]) { if ((a === 'step' || a === 'until') && (k === 'blocked' || k === 'clear')) continue; const o = el('option', '', WHEN[k].n); o.value = k; s.append(o); } s.value = w; s.disabled = busy; s.onchange = () => { cards[n] = [a, s.value]; changed(); }; d.append(s); }
    d.append(el('b', '', ACTIONS[a].n)); const at = el('span', 'at'); at.append(...on.map(i => el('span', 'dot n' + i, i + 1))); d.append(at);
    const up = btn('↑', 'x', () => { [cards[n - 1], cards[n]] = [cards[n], cards[n - 1]]; changed(); }), x = btn('×', 'x', () => { cards.splice(n, 1); changed(); }); up.setAttribute('aria-label', `Move card ${n + 1} up`); x.setAttribute('aria-label', `Take out card ${n + 1}`); up.disabled = busy || !n; x.disabled = busy; li.append(d, up, x); return li;
  })); if (!cards.length) list.append(el('li', 'empty', 'No cards yet. Tap one below to add it.'));
  $('loop').textContent = cards.length ? `Then it goes back to the top. ${cards.length < L.slots ? `There’s room for ${L.slots - cards.length} more.` : 'That’s all the room there is.'}` : '';
  $('add').replaceChildren(...L.acts.map(a => { const b = btn(ACTIONS[a].n, '', () => { cards.push([a, '']); note(320 + cards.length * 30, .07); changed(); }); b.disabled = busy || cards.length >= L.slots; return b; }));
  const go = $('go'); go.replaceChildren(); if (busy) go.append(btn('Stop', 'main', stop), btn(fast ? 'Slower' : 'Faster', 'line', () => { fast = !fast; show(); }));
  else if (phase !== 'won' && (cards.length || innerWidth > 760)) { const b = btn(phase === 'step' ? 'Carry on' : open ? 'Try all four' : 'Try all three', 'main', start); b.disabled = !cards.length; const o = btn('One move', 'line', one); o.disabled = !cards.length; go.append(b, o, btn('A hint', 'line', () => { hint = Math.min(3, hint + 1); show(); $('say').scrollIntoView({block: 'nearest'}); })); }
  talk(); paint();
}
function talk() {
  const s = $('say'); s.replaceChildren(); const p = (t, c) => s.append(el('p', c, t));
  if (phase === 'won') return won(s, p);
  if (phase === 'fail') { s.append(el('h2', '', told === 'new' ? 'Not on a morning like this' : 'Not every morning')); p(told === 'new' ? 'Your routine worked on the three mornings you could see, and not on this one. You can look at it now. Find one routine for all four.' : why()); }
  else if (!L.free && L === WEEK[0] && !S.done[0]) { p('You’re staying with your gran for a week. Her new helper, a tray on wheels, only follows cards: from the top, over and over.'); p('The room is different every morning. Find one set of cards that brings the tea to her slippers in all of them.'); }
  else { s.append(el('h2', '', L.name)); p(L.say); p(L.thing === 'sock' ? 'It has to pick up all three and get to the slippers.' : `It has to pick up the ${{mug: 'tea', post: 'post', glasses: 'glasses'}[L.thing]} and get to the slippers.`, 'quiet'); }
  if (hint) p(L.idea, 'hint'); if (hint > 1) p(`${L.cards.length === 1 ? 'One card is' : ['', '', 'Two cards are', 'Three cards are', 'Four cards are'][L.cards.length] || 'These are'} enough: ${[...new Set(L.cards.map(c => ACTIONS[c[0]].n.toLowerCase()))].join(', ')}.`); if (hint > 2) { p('One answer, from the top: ' + L.cards.map(words).join('. ') + '.'); s.lastChild.style.fontWeight = 700; }
}
function why() {
  const bad = runs.map((h, i) => h && h.stuck ? i : -1).filter(i => i >= 0), good = runs.filter(h => h && h.done).length, n = bad.map(i => i + 1), list = n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n.at(-1) : n[0];
  const h = runs[bad[0]], end = h.idle ? 'it came to a stop, because none of the cards fit' : h.has && L.thing !== 'sock' ? 'it picked it up, then went round in circles' : 'it went round in circles';
  return `${good ? `It got there on ${good} of them. ` : ''}On ${bad.length > 1 ? 'mornings' : 'morning'} ${list} ${end}. ${good ? 'What’s different about that room?' : 'Watch where it goes wrong first.'}`;
}
const changed = () => { runs = []; phase = 'plan'; save(); keep(); show(); };
const keep = () => { if (!L.free) { S.kept[S.at] = cards; save(); } };
// ---- running
const ids = () => told === 'open' ? [3] : [0, 1, 2, ...(open ? [3] : [])];
function begin() { clearTimeout(timer); runs = []; for (const i of ids()) runs[i] = enter(rooms[i]); tries++; }
function start() { if (phase !== 'step') { told = ''; begin(); } phase = 'run'; show(); go(); if (innerWidth < 761) $('rooms').scrollIntoView({block: 'start', behavior: 'smooth'}); }
function one() { if (phase !== 'step') { told = ''; begin(); phase = 'step'; } advance(); show(); slide(160, () => settle()); }
function stop() { clearTimeout(timer); runs = []; phase = 'plan'; told = ''; show(); }
function advance() { for (const i of ids()) { const h = runs[i]; if (h.done || h.stuck) { h.from = null; continue; } h.from = {x: h.x, y: h.y, d: h.d, has: h.has, left: h.left.slice()}; tick(rooms[i], h, cards); if (h.did === 'take') { note(660); } if (h.done) { note(520, .2); note(780, .3, .05, .1); } if (h.stuck) note(170, .25); } }
function slide(ms, then) { const t0 = performance.now(), me = runs; const f = t => { if (runs !== me) return; const p = Math.min(1, (t - t0) / ms); paint(p); p < 1 ? requestAnimationFrame(f) : (runs.forEach(h => h && (h.from = null)), then()); }; requestAnimationFrame(f); }
function settle() { if (runs.every(h => !h || h.done || h.stuck)) { finish(); return true; } }
function go() { if (phase !== 'run') return; advance(); show(); slide(fast ? 70 : 230, () => { if (!settle()) timer = setTimeout(go, fast ? 0 : 60); }); }
function finish() {
  const bad = runs.some(h => h && h.stuck);
  if (told === 'open') { if (bad) { told = 'new'; phase = 'fail'; } else return win(); return show(); }
  if (bad) { phase = 'fail'; return show(); }
  if (open) return win();
  // All three work: now the one nobody's seen.
  open = true; told = 'open'; phase = 'run'; const keepRuns = runs; runs = keepRuns.slice(); runs[3] = enter(rooms[3]); show(); timer = setTimeout(go, 900);
}
const same = () => JSON.stringify(cards) === JSON.stringify(L.cards);
let after; function win() { phase = 'won'; after = month(cards, L); const ok = after.filter(x => x.ok).length; if (!L.free) { const b = S.done[S.at]; if (!b || ok > b.ok || (ok === b.ok && cards.length < b.n)) S.done[S.at] = {ok, n: cards.length, own: !same()}; S.open = Math.max(S.open, Math.min(WEEK.length - 1, S.at + 1)); } else S.houses++; keep(); save(); [523, 659, 784].forEach((f, i) => note(f, .3, .05, i * .12)); show(); $('say').scrollIntoView({block: 'nearest', behavior: 'smooth'}); }
function won(s, p) {
  const ok = after.filter(x => x.ok).length, last = !L.free && S.at === WEEK.length - 1;
  s.append(el('h2', '', last ? 'It’ll manage' : 'It works, even on a morning it hadn’t seen')); p(same() ? L.won : `You found your own way. One we had in mind: “${L.cards.map(words).join('. ')}.”`);
  const m = el('div', 'month'); m.setAttribute('aria-hidden', 'true'); m.append(...after.map(x => el('i', x.ok ? '' : 'miss'))); s.append(m);
  p(ok === 30 ? 'We tried it on 30 more mornings. It got there every time.' : `We tried it on 30 more mornings. It got there on ${ok}.`, 'quiet');
  if (cards.length > L.cards.length) p(`You used ${cards.length} cards. It can be done with ${L.cards.length}.`, 'quiet');
  if (last) p('Gran rings on Tuesday. She’s moved the chairs, the plants and the cat, and the tea still came.');
  const b = el('div', 'btns'); if (last) b.append(btn('Try another house', 'main', () => load(null))); else b.append(L.free ? btn('Another house', 'main', () => load(null)) : btn('Next morning', 'main', () => load(S.at + 1)));
  const miss = after.find(x => !x.ok); if (miss) b.append(btn('Show me one it missed', 'line', () => { rooms[3] = miss.room; extra = true; open = true; runs = []; phase = 'plan'; told = ''; show(); $('rooms').scrollIntoView({block: 'nearest'}); }));
  if (cards.length > L.cards.length) b.append(btn('Make it shorter', 'line', () => { runs = []; phase = 'plan'; show(); })); s.append(b);
}
// ---- the week
function load(n) {
  clearTimeout(timer); if (n === null) L = house((Date.now() ^ S.houses * 7919) >>> 4 & 0xffffff); else { S.at = n; L = WEEK[n]; }
  M = null; for (let k = 0; k < 9 && !M; k++) { M = make(L.cards, L.seed + k, L.o); } if (!M) return load(n === null ? null : 0);
  rooms = M.rooms.slice(); cards = L.free ? [] : (S.kept[n] || []).slice(); runs = []; phase = 'plan'; tries = hint = 0; open = false; told = ''; extra = false; save(); show(); scrollTo(0, 0);
}
$('days').onclick = () => {
  const d = $('box'), ol = el('ol'); d.replaceChildren(el('h2', '', 'Your week at Gran’s'), ol);
  WEEK.forEach((w, i) => { const li = el('li'), b = S.done[i]; li.append(el('b', '', `${w.day}: ${w.name.toLowerCase()}`)); li.append(el('p', '', b ? `${b.own ? 'You found your own way.' : w.won} ${b.ok} of 30 mornings, ${b.n} ${b.n === 1 ? 'card' : 'cards'}.` : i <= S.open ? 'You’re here.' : 'Not yet.')); if (i <= S.open) li.append(btn(b ? 'Play again' : 'Play', 'soft', () => { d.close(); load(i); })); ol.append(li); });
  const b = el('div', 'btns'); b.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:16px'; const h = btn('Another house', 'line', () => { d.close(); load(null); }); h.disabled = !S.done[3]; b.append(h, btn('Close', 'main', () => d.close()));
  if (!S.done[3]) d.append(el('p', '', 'Other houses open once you’ve finished Thursday.')); d.append(b); d.showModal();
};
$('sound').onclick = () => { S.sound = !S.sound; save(); show(); };
addEventListener('resize', () => paint());
makeRooms(); load(Math.min(S.at || 0, WEEK.length - 1));
