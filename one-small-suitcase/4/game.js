'use strict';
const $ = id => document.getElementById(id), KEY = 'small-suitcase-4';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let S = {n: 0, reached: 0, made: null, best: {}, last: null, learned: [], sound: true, list: {...freshList(), on: ['fly', 'meds', 'others']}}; try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
let phase = 'pack', J, g = null, at = {}, hold = null, shown = 0, timer = 0, note = '';
const OWN = ['tickets', 'copy', 'cash'], PIC = {cards: 'wallet_0', phone: 'phone_0', phone2: 'phone_0', snack: 'snack_0', snack2: 'snack_0', jumper: 'change_0', sun: 'sunbig_0'};
const pic = k => OWN.includes(k) ? `img/${k}.webp` : `../../v4/img/${PIC[k] || k + '_0'}.webp`;
const img = (src, cls = '') => { const i = el('img', cls); i.src = src; i.alt = ''; i.draggable = false; return i; };
const btn = (text, cls, f) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = f; return b; };
const p = (text, cls) => el('p', cls, text), row = (...b) => { const r = el('div', 'row'); r.append(...b.filter(Boolean)); return r; }, cap = s => s[0].toUpperCase() + s.slice(1);
let ac; function tone(fs, len, vol, type = 'triangle', gap = .07) { if (!S.sound) return; try { ac = ac || new AudioContext(); ac.resume(); fs.forEach((f, n) => { const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + n * gap; o.type = type; o.frequency.value = f; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len); }); } catch {} }
const tick = () => tone([260], .07, .1), soft = () => tone([140], .12, .2), glad = () => tone([523, 659], .3, .08), low = () => tone([196, 165], .3, .1);

function draw() { save(); document.body.dataset.phase = phase; $('sound').textContent = S.sound ? 'Sound on' : 'Sound off'; $('stage').className = ''; $('half').className = ''; bar(); ({pack: drawPack, swap: drawSwap, after: drawAfter, end: drawEnd})[phase](); }
const bar = (...b) => $('go').replaceChildren(...b.filter(Boolean)), said = t => { const e = p(t, 'said'); return e; };
const card = (...kids) => $('card').replaceChildren(...kids.filter(Boolean));
// ---- things and people
function thing(k, f) { const b = btn('', 'thing', f); b.append(img(pic(k)), el('span', '', cap(THINGS[k].n.replace('copy of the tickets', 'ticket copy').replace('Nana’s ', '')))); b.setAttribute('aria-label', cap(THINGS[k].n)); if (hold === k) b.setAttribute('aria-pressed', 'true'); return b; }
function person(q, where, tapThing, tapGap, extra) {
  const w = el('div', 'who'), h = el('h4'), ks = bag(where, q), n = PEOPLE[q].holds, box = el('div', 'things'); w.dataset.who = q; h.append(img(`img/${q}.webp`), el('span', '', PEOPLE[q].n), el('small', '', extra || `${ks.length} of ${n}`)); w.append(h, box);
  for (const k of ks) { const b = thing(k, () => tapThing(k)); if (!tapThing) b.disabled = true; box.append(b); }
  for (let i = ks.length; i < n; i++) { const live = hold && where[hold] !== q && tapGap; const b = live ? btn('Give', 'gap live', () => tapGap(q)) : el('span', 'gap', i === ks.length ? 'Room' : ''); if (live) b.setAttribute('aria-label', `Give to ${PEOPLE[q].n}`); box.append(b); } return w;
}
const group = s => s.map(q => PEOPLE[q].n).join(', ').replace(/, ([^,]*)$/, ' and $1');
// ---- packing
function trip() { return S.n === 'made' ? S.made : TRIPS[S.n]; }
function drawPack() {
  J = trip(); const st = $('stage'), left = Object.keys(THINGS).filter(k => !PEOPLE[at[k]]), room = IDS.some(q => bag(at, q).length < PEOPLE[q].holds), box = el('div', 'things'); st.className = 'tray';
  for (const k of left) box.append(thing(k, () => { hold = hold === k ? null : k; tick(); draw(); })); st.replaceChildren(el('h3', '', room ? 'On the hall table' : 'Staying at home'), box); if (!left.length) box.append(p('Nothing left.'));
  const first = !Object.keys(S.best).length, ul = el('ul', 'need'); for (const id of J.way) { const P = PLACES[id], li = el('li'), ds = [...new Set([...P.must, ...P.sure].map(e => e.d))], mb = [...new Set(P.maybe.map(e => e.d))].filter(d => !ds.includes(d)); li.append(el('b', '', P.n + '. '), `Often ${ds.map(d => NEEDS[d].replace('the ', '')).join(', ')}. Sometimes ${mb.map(d => NEEDS[d].replace('the ', '')).join(', ')}.`); ul.append(li); }
  const way = el('details'); way.append(el('summary', '', 'Where you’re going'), ul); way.open = innerWidth > 760 || wayOpen; way.ontoggle = () => { wayOpen = way.open; };
  card(el('p', 'place', J.to), first ? p('You’re taking three people away with you, and you’ll keep getting split up. A thing only helps if somebody who’s there is carrying it.') : p(J.line),
    p('You don’t know yet who’ll be with whom.', 'soft'), way, trips());
  bar(said(hold ? `${cap(THINGS[hold].n)}. ${THINGS[hold].t}` : room ? 'Tap a thing, then the bag it goes in.' : 'All the bags are full.'), room ? null : btn('Set off', 'main', setOff), S.last && !Object.keys(at).length ? btn('Pack like last time', 'paper', () => { at = {...S.last}; soft(); draw(); }) : null, room && Object.keys(at).length ? btn('Fill the rest for me', 'paper', fill) : null, hold && PEOPLE[at[hold]] ? btn('Leave it at home', 'paper', () => { delete at[hold]; hold = null; soft(); draw(); }) : null);
  const h = $('half'); h.replaceChildren(); const w = el('div', 'half'), f = el('div', 'folk'); w.style.gridColumn = '1/-1';
  for (const q of IDS) { const c = person(q, at, k => { if (hold && hold !== k && at[k] === q) { at[hold] === undefined || !PEOPLE[at[hold]] ? delete at[k] : (at[k] = at[hold]); at[hold] = q; hold = null; soft(); return draw(); } hold = hold === k ? null : k; tick(); draw(); }, give); c.append(p(PEOPLE[q].t, 'soft')); c.lastChild.style.cssText = 'font-size:16px;margin-top:6px;line-height:1.25'; f.append(c); } w.append(f);
  h.append(w);
}
let wayOpen = false;
function give(q) { at[hold] = q; hold = null; soft(); draw(); }
function fill() { const r = dice(Date.now() | 0); for (const k of mix(Object.keys(THINGS).filter(k => !PEOPLE[at[k]]), r)) { const q = IDS.find(q => bag(at, q).length < PEOPLE[q].holds); if (!q) break; at[k] = q; } hold = null; soft(); draw(); }
function setOff() { S.last = {...at}; hold = null; g = begin(J, at); phase = 'swap'; glad(); draw(); scrollTo(0, 0); }
function trips() { const n = el('nav'); n.setAttribute('aria-label', 'Trips'); TRIPS.forEach((t, i) => { const b = btn(String(i + 1), '', () => { S.n = i; restart(); }); b.setAttribute('aria-label', `Trip ${i + 1}, ${t.to}`); if (S.n === i) b.setAttribute('aria-current', 'true'); b.disabled = i > S.reached; n.append(b); }); const b = btn('Anywhere', '', anywhere); if (S.n === 'made') b.setAttribute('aria-current', 'true'); b.disabled = S.reached < TRIPS.length; n.append(b); return n; }
function anywhere() { S.made = anyTrip(Date.now() % 1e9 | 0); S.n = 'made'; restart(); }
function restart() { clearTimeout(timer); at = {}; hold = null; g = null; phase = 'pack'; draw(); scrollTo(0, 0); }
// ---- a place
const flip = d => d.id === 'door' || d.id === 'station' && d.split.g[0].includes('theo');
function spots(d, apart) { const o = {}; if (!apart) { ['me', 'nana', 'ana', 'theo'].forEach((q, i) => { o[q] = [35 + i * 10.5, 66 + (i % 2) * 5]; }); return o; } d.split.g.forEach((s, i) => { const c = (i === 0) !== flip(d) ? 21 : 77; s.forEach((q, n) => { o[q] = [c + (n - (s.length - 1) / 2) * 13, 67 + (n % 2) * 6]; }); }); return o; }
function scene(d, box, apart, pops = {}) {
  let back = box.querySelector('.back'); if (!back || !back.src.endsWith(`img/${d.id}.webp`)) { box.replaceChildren(back = img(`img/${d.id}.webp`, 'back')); back.alt = PLACES[d.id].n; }
  const o = spots(d, apart); for (const q of IDS) { let e = box.querySelector('.peg.' + q); if (!e) { e = el('div', 'peg ' + q); e.append(img(`img/${q}.webp`)); box.append(e); } e.style.left = o[q][0] + '%'; e.style.top = o[q][1] + '%'; e.style.zIndex = o[q][1]; e.querySelector('.pop')?.remove(); const w = pops[q]; if (w) { const b = el('span', 'pop ' + (w.ok ? '' : 'no')); if (w.k) b.append(img(pic(w.k))); b.append(w.ok ? '✓' : '×'); e.append(b); } }
}
function needs(d, s) { const ul = el('ul', 'need'), add = (e, m) => { if (!s.includes(e.w)) return; const li = el('li', m ? 'maybe' : ''); li.append(m ? 'Maybe ' + e.a + ': ' : cap(e.a) + ': ', el('b', '', NEEDS[e.d])); ul.append(li); }; d.sure.forEach(e => add(e)); d.maybe.forEach(e => add(e, 1)); if (!ul.children.length) ul.append(el('li', 'maybe', 'Nothing planned here.')); return ul; }
function drawSwap() {
  const d = day(g), P = PLACES[d.id]; scene(d, $('stage'), false); const nx = g.days[g.n + 1], left = g.moves;
  card(el('p', 'place', `${J.to}, ${g.n + 1} of ${g.days.length}`), el('h2', '', P.n), p('You’re about to split up. Does everybody have what they’ll need?'),
    p(`${d.maybe.length} things marked “maybe”. ${d.comes.length === 1 ? 'One' : 'Two'} of them will happen.`, 'soft'), nx ? p(`Next: ${PLACES[nx.id].n.toLowerCase()}, where you’ll want ${[...new Set(PLACES[nx.id].must.map(e => NEEDS[e.d].replace('the ', '')))].join(' and ')}.`, 'soft') : null);
  bar(said(hold ? `${cap(THINGS[hold].n)}: tap Give, or something to swap for.` : left ? `Time for ${left} ${left === 1 ? 'handover' : 'handovers'}. Tap a thing to start.` : 'No time for any more handovers.'), btn('Off you go', 'main', leave));
  $('half').replaceChildren(...d.split.g.map((s, i) => { const w = el('div', 'half ' + (i ? 'b' : '')), f = el('div', 'folk'); for (const q of s) f.append(person(q, g.at, left ? k => tapSwap(k, q) : null, giveSwap, asleep(d, q) ? 'will be asleep' : '')); w.append(el('h3', '', d.split.t[i]), needs(d, s), f); return w; }));
  if (flip(d) && innerWidth > 760) $('half').append($('half').firstChild);
}
function tapSwap(k, q) { if (hold && g.at[hold] !== q) { hand(g, hold, q, k); hold = null; soft(); return draw(); } hold = hold === k ? null : k; tick(); draw(); }
function giveSwap(q) { hand(g, hold, q); hold = null; soft(); draw(); }
function leave() { hold = null; off(g); phase = 'after'; shown = 0; draw(); scrollTo(0, 0); step(1100); }
// ---- what happened
const step = ms => { clearTimeout(timer); timer = setTimeout(() => { const L = g.log.at(-1); if (phase !== 'after' || shown >= L.out.length) return; L.out[shown].how === 'no' ? low() : glad(); shown++; drawAfter(); step(1500); }, ms); };
function where(o, L) {
  if (o.how === 'rang') return `They hadn’t got ${NEEDS[o.e.d]}, but one phone call later ${o.from === 'me' ? 'you bring it' : PEOPLE[o.from].n + ' brings it'} over.`; if (o.how === 'ok') return '';
  if (o.e.d === 'call') return 'Both halves need a phone, with somebody awake.'; const ks = Object.keys(THINGS).filter(k => THINGS[k].does === o.e.d), who = ks.map(k => o.had && o.had[k]).find(Boolean), what = cap(NEEDS[o.e.d].replace('something to eat', 'the snack').replace(/^(tickets|money|water|sunscreen)$/, 'the $1')), many = /s$/.test(what) && !/Medicine/.test(what);
  return who ? `${what} ${many ? 'were' : 'was'} in ${who === 'me' ? 'your' : PEOPLE[who].n + '’s'} bag${asleep({id: L.id}, who) ? ', and Nana was asleep' : ''}.` : `${what} ${many ? 'weren’t' : 'wasn’t'} in anybody’s bag.`;
}
function told(o, L) { const li = el('li', o.how === 'ok' ? '' : o.how); li.append(o.how === 'rang' ? where(o, L) : o.how === 'ok' ? o.e.ok : o.e.no); const s = o.how === 'no' ? where(o, L) : ''; if (s || o.lost) li.append(el('small', '', s + (o.lost ? ` ${PEOPLE[o.e.w].n} put down ${/^(phone2|snack2)$/.test(o.lost) ? 'the ' : 'the '}${THINGS[o.lost].n.replace('Nana’s ', '')} somewhere, and now nobody can find ${THINGS[o.lost].many ? 'them' : 'it'}.` : ''))); return li; }
function drawAfter() {
  const L = g.log.at(-1), d = day(g), pops = {}, ul = el('ul', 'log'); L.out.slice(0, shown).forEach(o => ul.append(told(o, L))); const o = L.out[shown - 1]; if (o) pops[o.e.w] = {ok: o.how !== 'no', k: o.k || Object.keys(THINGS).find(k => THINGS[k].does === o.e.d)};
  scene(d, $('stage'), true, pops); const done = shown >= L.out.length; bar(done ? btn(PLACES[d.id].last ? 'How the day went' : 'Go on', 'main', on) : btn('Skip', 'paper', () => { clearTimeout(timer); shown = L.out.length; drawAfter(); }));
  card(el('p', 'place', PLACES[d.id].n), ...d.split.t.map(t => p(t, 'soft')), ul); $('half').replaceChildren();
}
function on() { clearTimeout(timer); next(g); if (g.done) return finish(); phase = 'swap'; draw(); scrollTo(0, 0); }
// ---- the end of the day
function finish() { const s = score(g), id = S.n; if (id !== 'made') { S.best[id] = Math.max(S.best[id] || 0, s.ok + s.rang); S.reached = Math.max(S.reached, id + 1); } phase = 'end'; tone([523, 659, 784], .6, .1); draw(); scrollTo(0, 0); }
const SAYS = {
  me: [[1, 'You sat down twice, on purpose.'], [.6, 'You carried more than your share, and only complained once.'], [0, 'You’d like to go home now, but this is where you’re staying.']],
  ana: [[1, 'Ana says next time she’s choosing where.'], [.6, 'Ana got lost four times, and enjoyed three of them.'], [0, 'Ana has written a list for next time. You’re on it.']],
  nana: [[1, 'Nana says it was no trouble at all, and this time it’s true.'], [.6, 'Nana had a lovely day and will be telling people about the bad bits.'], [0, 'Nana says it was no trouble at all.']],
  theo: [[1, 'Theo wants to know if you can do it again tomorrow.'], [.6, 'Theo fell asleep in his shoes.'], [0, 'Theo has started a drawing of the day. It’s mostly black.']]
};
function drawEnd() {
  const s = score(g), good = (s.ok + s.rang) / s.all, apart = g.log.flatMap(l => l.out).filter(o => o.how === 'no' && o.who === 'had' && o.e.d !== 'call').length, gone = lost(g), title = good >= .95 ? 'Nobody went without' : good >= .75 ? 'A very good day' : good >= .5 ? 'A day with some stories in it' : 'You all got there';
  scene(g.days.at(-1), $('stage'), false); const ul = el('ul', 'log'); for (const q of IDS) { const li = el('li', '', SAYS[q].find(([n]) => mood(g, q) >= n)[1]); li.className = 'say'; ul.append(li); }
  const two = {ticket: 'tickets', pay: 'cards', food: 'snack'}, twice = Object.keys(two).filter(d => g.log.some(l => l.out.some(o => o.how === 'no' && o.e.d === d)));
  const learn = apart ? `${apart === 1 ? 'Once' : apart === 2 ? 'Twice' : cap(['', '', '', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][Math.min(9, apart)]) + ' times'} you had the right thing, and it was with somebody else.` : s.no ? 'Everything you packed was in the right place. The rest you’d left at home.' : 'Everything was beside the person who needed it.';
  const nx = S.n !== 'made' && S.n + 1 < TRIPS.length;
  card(el('p', 'place', J.to), el('h2', '', title), p(`${s.ok + s.rang} of ${s.all} times, somebody had what was needed.`), p(learn + (twice.length ? ` Next time, try ${twice.map(d => ({ticket: 'the copy of the tickets', pay: 'cash as well as cards', food: 'a second snack'})[d]).join(', and ')}, in a different bag.` : ''), 'good'), gone.length ? p(`Theo put down the ${gone.map(k => THINGS[k].n.replace('Nana’s ', '')).join(' and the ')}. The lost property window has ${gone.length > 1 || THINGS[gone[0]].many ? 'them' : 'it'}.`, 'bad') : null, ul,
    row(nx ? btn('Next trip', 'main', () => { S.n++; restart(); }) : btn('Go anywhere', 'main', anywhere), btn('Do this one again', 'paper', restart), nx ? null : btn('Make my packing list', 'paper', openList)), trips());
  const al = $('half'); al.className = 'album'; al.replaceChildren(...g.log.map((L, i) => { const f = el('figure'), b = el('div', 'snap'), o = L.out.find(o => o.how === 'no' && o.e.d !== 'ticket') || L.out.find(o => o.how === 'no') || L.out.at(-1); scene({...g.days[i]}, b, true); f.append(b, el('figcaption', '', o.how === 'rang' ? where(o, L) : o.how === 'no' ? o.e.no : o.e.ok)); return f; }));
}
// ---- the real list
function openList() { $('play').hidden = true; $('list').hidden = false; $('mylist').textContent = 'Back to the game'; drawList(S.list, {el, save, box: $('list'), back, habits: ['When we split up, I ask who’s got the tickets.', 'When I stand up to leave, I turn round and look once.']}); scrollTo(0, 0); }
function back() { $('play').hidden = false; $('list').hidden = true; $('mylist').textContent = 'Packing list'; draw(); scrollTo(0, 0); }
$('mylist').onclick = () => $('list').hidden ? openList() : back();
$('sound').onclick = () => { S.sound = !S.sound; $('sound').textContent = S.sound ? 'Sound on' : 'Sound off'; save(); tick(); };
if (S.n === 'made' && !S.made || typeof S.n === 'number' && S.n > S.reached) S.n = 0;
draw();
