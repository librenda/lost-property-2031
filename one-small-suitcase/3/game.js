'use strict';
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const KEY = 'small-suitcase-3', fresh = () => ({n: 0, reached: 0, made: null, habits: [], best: {}, back: [], sound: true, list: freshList()});
let S = fresh(); try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
let phase = 'intro', J, dropped = null, at = {}, hand = null, g = null, note = '', end = null, offer = [];
const pic = (k, r = 0) => `../../v4/img/${THINGS[k].img || k}_${turns(k) === 1 ? 0 : r % 2}.webp`;
const its = k => THINGS[k].many ? 'them' : 'it', cap = s => s[0].toUpperCase() + s.slice(1);
const names = ks => ks.map(k => THINGS[k].n).join(', ').replace(/, ([^,]*)$/, ' and $1');

let ac;
function tone(freqs, len, vol, type = 'sine', gap = .06) {
  if (!S.sound) return;
  try { ac = ac || new AudioContext(); ac.resume(); freqs.forEach((f, n) => { const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + n * gap; o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .005); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len); }); } catch {}
}
const soft = () => tone([130], .12, .25, 'triangle'), tick = () => tone([240], .07, .12, 'triangle'), low = () => tone([196, 165], .3, .15, 'triangle'), glad = () => tone([523, 659], .35, .1), latch = () => tone([880, 600, 860], .06, .1, 'square');

// ---- pictures
function sprite(k, r, c) { const [w, h] = dims(k, r), d = el('span', 'sprite'), im = el('img'); d.style.cssText = `width:${w * c}px;height:${h * c}px`; im.src = pic(k, r); im.alt = ''; im.draggable = false; im.style.cssText = `width:${(w + .6) * c}px;height:${(h + .6) * c}px;left:${-.3 * c}px;top:${-.3 * c}px`; d.append(im); return d; }
function layout(kit, b) { const {w: W, h: H} = BAGS[b]; for (let n = 0; ; n++) { const p = pack(kit, W + n, Math.floor(H * (W + n) / W)); if (p) return {p, s: W / (W + n)}; } }
const btn = (text, cls, f) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = f; return b; };
const SPOTS = [[2.0, 2.2], [8.0, 2.2], [2.0, 6.7], [8.0, 6.7]].map(([x, y]) => [(x + 1) / 12 * 100, y / 9 * 100]);
let shown = '';
function draw() {
  save(); document.body.dataset.phase = phase; $('sound').textContent = S.sound ? 'Sound on' : 'Sound off';
  ({intro: drawIntro, pack: drawPack, go: drawGo, end: drawEnd})[phase]();
}
function stage(key, src, alt) {
  const v = $('view'); v.className = shown === key ? '' : 'on'; shown = key; v.replaceChildren(); const im = el('img', 'back'); im.src = src; im.alt = alt || ''; v.append(im); return v;
}
function card(...kids) { $('card').replaceChildren(...kids.filter(Boolean)); }
const p = (text, cls) => el('p', cls, text), row = (...b) => { const r = el('div', 'row'); r.append(...b.filter(Boolean)); return r; };

// ---- choosing a journey
function drawIntro() {
  J = S.n === 'made' ? S.made : JOURNEYS[S.n]; const v = stage('bed', '../../v4/img/bed.webp'), way = el('ol', 'way');
  for (const id of J.way) { const li = el('li'), im = el('img'); im.src = `img/${id}.webp`; im.alt = ''; li.append(im, el('span', '', PLACES[id].n)); way.append(li); } v.append(way);
  $('bags').replaceChildren();
  const first = S.n === 0 && !Object.keys(S.best).length, back = S.back.length ? p(`Your ${names(S.back)} came back in an envelope from a lost property window. Somebody had written “lucky” on it.`, 'good') : null;
  card(el('h2', '', J.to), p(J.line), back, first ? p('Pack three bags. You’ll need things from them all day, and each time you’ll choose where to put them down. Then you’ll have to leave in a hurry.') : null, S.habits.length ? p('Your habits: ' + S.habits.map(h => HABITS[h].n.toLowerCase()).join(', ') + '.', 'soft') : null, row(btn('Start packing', 'main', () => { latch(); at = {}; hand = null; phase = 'pack'; draw(); })), journeys());
}
function journeys() {
  const n = el('nav'); n.setAttribute('aria-label', 'Journeys');
  JOURNEYS.forEach((j, i) => { const b = btn(String(i + 1), S.best[i] ? 'done' : '', () => { S.n = i; phase = 'intro'; draw(); }); b.setAttribute('aria-label', `Journey ${i + 1}, ${j.to}`); if (S.n === i) b.setAttribute('aria-current', 'true'); b.disabled = i > S.reached; n.append(b); });
  const b = btn('Anywhere', '', anywhere); if (S.n === 'made') b.setAttribute('aria-current', 'true'); b.disabled = S.reached < JOURNEYS.length; n.append(b); return n;
}
function anywhere() { S.made = anyJourney(Date.now() % 1e9 | 0); S.n = 'made'; phase = 'intro'; end = null; draw(); }

// ---- packing: one thing at a time, straight into a bag
const inPack = b => plan(J).items.filter(k => at[k] === b);
function drawPack() {
  const items = plan(J).items, left = items.filter(k => !at[k]); if (!hand) hand = left[0] || null; const v = stage('bed', '../../v4/img/bed.webp');
  if (hand) { const h = el('div', 'inhand'); h.append(sprite(hand, 0, unit() * 1.5)); v.append(h); } else v.append(el('p', 'ahead', 'Everything has a place.'));
  drawBags(b => packInto(b), b => inPack(b), true);
  const T = hand && THINGS[hand];
  card(T ? el('h2', '', `Your ${T.n}`) : el('h2', '', 'Ready?'), T ? p(T.t) : ahead(), note ? p(note, 'bad') : null,
    T ? p(`Which bag? ${left.length > 1 ? `${left.length} things to go.` : 'Last one.'}`, 'soft') : p('Tap a thing in a bag to move it.', 'soft'),
    T ? ahead(true) : row(btn('Close the bags', 'main', () => { latch(); phase = 'go'; g = begin(J, at, S.habits); draw(); scrollTo(0, 0); }))); note = '';
}
function ahead(small) { const d = el('details', 'plan'), s = el('summary', '', 'What’s ahead'), u = el('ul'); for (const x of plan(J).days) { const li = el('li'); li.append(el('b', '', PLACES[x.id].n + ': '), x.ahead.join(', ') + '.'); u.append(li); } d.append(s, u); d.open = !small || planOpen; d.ontoggle = () => { if (small) planOpen = d.open; }; return d; }
let planOpen = false;
function packInto(b) {
  if (!hand) return; if (b === 'me' && size(hand) > 3) { note = `Your ${THINGS[hand].n} won’t go in a pocket.`; low(); return draw(); }
  if (inPack(b).length >= BAGS[b].holds) { note = b === 'me' ? 'You can only wear four things.' : `The ${BAGS[b].n.toLowerCase()} is full.`; low(); return draw(); }
  at[hand] = b; hand = null; soft(); draw();
}
const unit = () => $('view').clientWidth / 12;
function drawBags(tap, kit, open, dead = []) {
  const box = $('bags'); box.replaceChildren();
  for (const [b, B] of Object.entries(BAGS)) {
    const wrap = el('div', 'bag ' + b), hit = el('button', 'hit'), im = el('img', 'art'), ks = kit ? kit(b) : null, held = g && phase === 'go' && b === 'case' && g.held;
    im.src = `../../v4/img/${b}_${open ? 'open' : 'shut'}.webp`; im.alt = ''; hit.type = 'button'; hit.append(im); hit.onclick = () => tap(b); hit.disabled = dead.includes(b) || held; if (held) wrap.classList.add('away');
    const tag = el('span', 'tag', held ? 'In the hold' : B.n); if (ks) tag.append(el('small', '', `${ks.length} of ${B.holds}`)); hit.append(tag); wrap.append(hit); box.append(wrap);
    if (open && ks.length) { const w = hit.clientWidth, c = w / (B.w + 2), L = layout(ks, b); for (const k of ks) { const q = L.p[k], t = btn('', 'thing', () => { if (hand && hand !== k) return packInto(b); delete at[k]; hand = k; tick(); draw(); }), u = c * L.s; t.setAttribute('aria-label', `${THINGS[k].n}, in ${B.n.toLowerCase()}`); t.style.cssText = `left:${c + q.x * u}px;top:${c + q.y * u}px`; t.append(sprite(k, q.r, u)); wrap.append(t); } }
  }
}

// ---- the day
function minutes() { const d = el('p', 'mins'), n = g.min; d.append(el('b', '', n < 0 ? 'Late' : String(n)), n < 0 ? '' : n === 1 ? ' minute left' : ' minutes left'); return d; }
function drawGo() {
  if (g.done) { finish(); return; }
  const P = here(g), v = stage(P.n + g.n, `img/${g.days[g.n].id}.webp`, P.n), b = beat(g), asking = b && b.ask && !g.hand, placing = !!g.hand;
  P.spots.forEach((s, i) => {
    const h = btn('', 'spot', () => tapSpot(i)), [x, y] = SPOTS[i], known = onSpot(g, i).filter(k => !g.leaving && (g.seen[k] ?? -9) >= g.i); h.style.left = x + '%'; h.style.top = y + '%'; h.setAttribute('aria-label', cap(s));
    const inner = el('span', 'on'); for (const k of known) { const s = sprite(k, 0, unit() * (known.length > 2 ? .62 : .95)); if (k === dropped) s.classList.add('down'); inner.append(s); } h.append(inner, el('span', 'name', cap(s).replace(/^The /, '').replace(/^./, c => c.toUpperCase())));
    if (asking) h.disabled = g.tried.includes(i); else if (placing) h.disabled = !room(g, g.hand, i); else if (g.leaving) h.disabled = g.looked.includes(i) || g.min < 0 && !g.free.look; else h.disabled = true; if (!h.disabled) h.classList.add('live'); v.append(h);
  });
  dropped = null;
  drawBags(tapBag, null, false, asking ? g.tried : placing ? Object.keys(BAGS).filter(x => !room(g, g.hand, x)) : Object.keys(BAGS));
  const said = g.said.map(([c, s]) => p(s, c)), place = el('p', 'place', `${P.n}`);
  if (g.leaving) return card(place, el('h2', '', P.call), minutes(), ...said, p(g.min < 0 && !g.free.look ? 'There’s no time to look any more.' : g.free.look ? 'Did you leave anything? The first look takes no time.' : 'Did you leave anything? Each look takes a minute.'), row(btn('Go', 'main', go)));
  const top = [place, minutes()];
  if (g.i === 0 && !g.hand && !g.tried.length) top.push(p('Ahead: ' + g.days[g.n].ahead.join(', ') + '.', 'soft'));
  if (b.out) { const ks = b.put; return card(...top, ...said, el('h2', '', b.s), p(ks.length ? `You put your ${names(ks)} down ${on(P.spots[b.at])}.` : 'But you haven’t got anything to put down.'), row(btn('Go on', 'main', () => { goOn(g); tick(); draw(); }))); }
  const k = b.ask, T = THINGS[k];
  if (placing) { const c = el('div', 'holding'), t = el('div'); c.append(sprite(k, 0, 34)); t.append(el('h2', '', `Where ${T.many ? 'do' : 'does'} your ${T.n} go now?`), p('Will you need ' + its(k) + ' again before you leave?', 'soft')); c.append(t); return card(place, minutes(), c, p('Putting ' + its(k) + ' down here takes no time. The day bag takes a minute, and the suitcase takes two.', 'fine')); }
  card(...top, ...said, el('h2', '', b.s), p(`Where ${T.many ? 'are' : 'is'} your ${T.n}?`), row(btn('Not with me', 'paper', () => { const r = without(g); low(); draw(); return r; })));
}
const on = s => (/pocket|tray$/.test(s) && !/bedside/.test(s) ? 'in ' : 'on ') + s;
function tapSpot(i) { if (g.leaving) { const r = look(g, i); if (r) r.got.length ? glad() : low(); return draw(); } act(i); }
function tapBag(b) { if (!g.leaving) act(b); }
function act(where) { if (g.hand) { const k = g.hand, r = put(g, where); if (r && r.ok) { dropped = k; soft(); } else low(); } else { const r = find(g, where); if (r) r.ok ? tick() : low(); } draw(); }
function go() {
  const P = here(g), r = leave(g); latch(); if (g.done) return draw();
  const bits = []; if (r.back) bits.push(['good', `Halfway out, you see the sock on the door handle. You go back for your ${THINGS[r.back].n}.`]); bits.push(r.joy ? ['good', `There was time to spare. ${P.joy}`] : g.was ? ['bad', 'You were late, so you ran, and you start this one a minute behind.'] : null); g.said = [...bits.filter(Boolean), ...g.said]; draw(); scrollTo(0, 0);
}
function finish() {
  const L = lost(g), B = binned(g), clean = !L.length && !B.length; end = {L, B, joys: g.joys, log: g.log, at: g.at, n: g.items.length}; S.back = L.slice(0, 3);
  const id = S.n; if (id !== 'made') { S.best[id] = Math.max(S.best[id] || 0, clean ? 2 : 1); S.reached = Math.max(S.reached, id + 1); }
  const can = Object.keys(HABITS).filter(h => !S.habits.includes(h)), r = dice(g.j.seed + S.habits.length); offer = S.habits.length < 4 && S.habits.length < Object.keys(S.best).length ? shuffle(can, r).slice(0, 3) : [];
  phase = 'end'; clean ? tone([523, 659, 784], .7, .12) : 0; draw(); scrollTo(0, 0);
}
function drawEnd() {
  const v = stage('bed', '../../v4/img/bed.webp'), got = plan(J).items.filter(k => !end.L.includes(k) && !end.B.includes(k)), spread = el('div', 'spread'); for (const k of got) spread.append(sprite(k, 0, unit() * .85)); v.append(spread); $('bags').replaceChildren();
  const box = el('ul', 'left'); for (const k of end.L) { const a = end.at[k], li = el('li'); li.append(sprite(k, 0, 24), el('span', '', `Your ${THINGS[k].n}, ${on(PLACES[a.left].spots[a.spot])}. ${PLACES[a.left].n}.`)); box.append(li); } for (const k of end.B) { const li = el('li'); li.append(sprite(k, 0, 24), el('span', '', `Your ${THINGS[k].n}, in the bin at security.`)); box.append(li); }
  const joys = el('ul', 'joys'); for (const id of end.joys) { const li = el('li'), im = el('img'); im.src = `img/${id}.webp`; im.alt = ''; li.append(im, el('span', '', PLACES[id].joy)); joys.append(li); }
  const bad = end.L.length + end.B.length, kids = [el('h2', '', bad ? `${got.length} of ${end.n} things got there` : 'You’ve still got everything'), bad ? el('h3', '', 'What you left behind') : null, bad ? box : null, el('h3', '', end.joys.length ? 'What you had time for' : 'You didn’t have time for anything nice'), joys];
  if (offer.length) { const pick = el('div', 'habits'); for (const h of offer) { const H = HABITS[h], b = btn('', 'habit', () => { S.habits.push(h); offer = []; glad(); draw(); }); b.append(el('b', '', H.n), el('span', '', H.d)); pick.append(b); } kids.push(el('h3', '', 'Pick one habit to keep'), pick); }
  else {
    const h = S.habits.at(-1); if (h) { const q = el('div', 'planned'); q.append(el('b', '', HABITS[h].n), p(`On a real trip: “${HABITS[h].plan}”`)); kids.push(q); }
    const nx = S.n !== 'made' && S.n + 1 < JOURNEYS.length; kids.push(row(nx ? btn('Next journey', 'main', () => { S.n++; phase = 'intro'; draw(); scrollTo(0, 0); }) : btn('Go anywhere', 'main', anywhere), btn('Do this one again', 'paper', () => { phase = 'intro'; draw(); scrollTo(0, 0); }), nx ? null : btn('Make my packing list', 'paper', openList)));
  }
  kids.push(journeys()); card(...kids);
}
// ---- the real list
const show = id => { $('play').hidden = id !== 'play'; $('list').hidden = id !== 'list'; $('mylist').textContent = id === 'list' ? 'Back to the game' : 'My packing list'; };
function openList() { show('list'); drawList(S.list, {el, save, box: $('list'), back, habits: S.habits.map(h => HABITS[h].plan)}); scrollTo(0, 0); }
function back() { show('play'); draw(); scrollTo(0, 0); }
$('mylist').onclick = () => $('list').hidden ? openList() : back();
$('sound').onclick = () => { S.sound = !S.sound; $('sound').textContent = S.sound ? 'Sound on' : 'Sound off'; save(); tick(); };
let was = innerWidth; addEventListener('resize', () => { if (innerWidth === was) return; was = innerWidth; if (!$('play').hidden) draw(); });
if (S.n === 'made' && !S.made) S.n = 0; if (typeof S.n === 'number' && S.n > S.reached) S.n = 0;
draw();
