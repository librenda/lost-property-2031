'use strict';
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const KEY = 'found-shelf-4';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
// Cubbyholes in the two cabinet pictures, in percent: x, y, width, height.
const HOLE = {
  wide: [[3.75, 10.68, 17.76, 38.36], [22.43, 10.68, 17.77, 38.36], [41.11, 10.68, 17.78, 38.36], [59.8, 10.68, 17.79, 38.36], [78.48, 10.68, 17.8, 38.36], [3.77, 54.26, 17.75, 38.32], [22.45, 54.26, 17.76, 38.32], [41.12, 54.26, 17.77, 38.32], [59.79, 54.26, 17.78, 38.32], [78.46, 54.26, 17.79, 38.32]],
  tall: [[5.92, 5.68, 28.4, 20.57], [35.79, 5.68, 28.44, 20.57], [65.66, 5.68, 28.48, 20.57], [5.98, 29.05, 28.36, 20.51], [35.81, 29.05, 28.4, 20.51], [35.83, 52.35, 28.36, 20.45], [6.05, 52.35, 28.32, 20.45], [65.64, 29.05, 28.43, 20.51], [35.85, 75.58, 28.31, 20.4], [65.62, 52.35, 28.39, 20.45]]
};
const TALLNESS = {reader: 76, ring: 46, slate: 78, buds: 46, umbrella: 84, key: 68, shell: 80, glasses: 46, book: 72, box: 56};
const src = (i, v) => `../../v2/e2/img/${i.k}${i.c}${v ? '_' + v : ''}.webp`;
const markText = i => i.mark === 'seven' ? 'a number 7 and a small wave' : MARKS[i.mark];
const label = i => `${cap(COLOURS[i.k][i.c])} ${TYPES[i.k].short}`;

let ac;
function tone(freqs, len, vol, type = 'sine', gap = .004) {
  if (!S.sound) return;
  try {
    ac = ac || new AudioContext(); ac.resume();
    freqs.forEach((f, n) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n * gap; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol / (gap > .01 ? 1 : n + 1), t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); });
  } catch {}
}
const knock = () => tone([170, 263, 410], .13, .2, 'triangle'), bell = () => tone([1046, 2489, 5338], 1.6, .12), thud = () => tone([92, 140], .25, .3, 'triangle'), yes = () => tone([523, 659, 784], .5, .1, 'sine', .09), coin = () => tone([1568, 2093], .3, .07, 'sine', .07);

const RULES = {
  1: 'You mind the town’s lost property window. People tell you what a thing did for them, and you work out which one is theirs. You get two questions each. Before you open, you have time for a few closer looks. Turn a thing over to see its mark, or try it to see what it remembers.',
  2: 'While nobody has come for a thing, you can put it on the counter and use it. Each kind helps you in its own way. Open one up to see how.',
  3: 'From today, not everyone is honest. Anyone in the street can see the colour of a thing on the shelf, and read its tag to see where it was found. So getting those right proves nothing. Ask what only the owner would know, then check it against what you’ve looked at.',
  4: 'Honest people forget things. If somebody doesn’t know about the mark, ask what else only the owner could tell you. And after three nights with no owner, a thing is yours to give away. Listen for who could use it. Give it to the right person and its help stays with you for good.',
  5: 'Some people have a language you don’t. They can always point at a colour.',
  6: 'You can lend a thing before its three nights are up. Just remember that its owner may come while it’s out.',
  7: 'Last day. Anything still on the shelf tonight stays where it is.'
};
const bump = (id, v) => { const e = $(id), old = e.textContent; e.textContent = v; if (old !== '' && old !== String(v)) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } };
function btn(text, fn, cls = '') { const b = el('button', cls, text); b.onclick = fn; return b; }
function draw() {
  S.trust = Math.max(0, S.trust); save();
  const end = S.phase === 'end'; document.querySelector('main').hidden = end; $('end').hidden = !end; $('townbtn').hidden = end;
  $('when').textContent = end ? 'A year later' : `${S.week > 1 ? `Week ${S.week}, ` : ''}${DAYS[S.day - 1]} ${{morning: 'morning', day: '', evening: 'night'}[S.phase]}`.trim();
  bump('coins', S.coins); $('sound').textContent = S.sound ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', S.sound);
  if (end) return drawEnd();
  const g = now(); Glass.day = S.phase === 'morning' ? .1 : S.phase === 'evening' ? .95 : .4 + .5 / (S.line.length || 1);
  $('queue').replaceChildren(...S.line.map((_, i) => el('i', i ? '' : 'on')));
  $('inuse').replaceChildren(...S.use.map(lookFor).filter(Boolean).map(i => { const m = el('img', i.k === 'ring' && nervous(g) && !g.done ? 'warm' : ''); m.src = src(i); m.alt = ''; m.style.height = TALLNESS[i.k] * 1.15 + '%'; return m; }));
  drawShelf(); drawLedger(); ({morning: drawMorning, day: drawTalk, evening: drawEvening})[S.phase]();
}
const small = matchMedia('(max-width:640px)'), stacked = matchMedia('(max-width:640px),(max-width:900px) and (min-height:481px)'), LEDGER = $('ledger');
const dimmed = i => { const g = now(); return S.phase === 'day' && g && !g.done && g.k && helps('glasses') && !fits(i, g); };
function drawShelf() {
  const lay = HOLE[small.matches ? 'tall' : 'wide'];
  $('holes').replaceChildren(...onShelf().filter(i => !S.use.includes(i.id)).map(i => {
    const [x, y, w, h] = lay[i.hole], b = btn(undefined, () => openLook(i), 'hole' + (dimmed(i) ? ' dim' : '')), m = el('img');
    b.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; b.dataset.id = i.id; b.setAttribute('aria-label', `Number ${PLATES[i.hole]}, ${label(i)}`);
    m.src = src(i); m.alt = ''; m.style.height = TALLNESS[i.k] + '%'; b.append(m);
    if (S.phase === 'morning' && S.fresh.includes(i.id)) b.append(el('b', 'new', 'New')); else if (nights(i) >= NIGHTS) b.append(el('b', '', nights(i) + ' nights'));
    return b;
  }));
}
function drawLedger() {
  const t = el('table'), h = el('tr'), g = now(), on = S.phase === 'day' && g && g.k && !lost(g); t.append(h);
  for (const x of small.matches ? ['What', 'Mark', 'What it told you'] : ['No.', 'What', 'Found', 'Mark', 'What it told you']) h.append(el('th', '', x));
  for (const i of onShelf().slice().sort((a, b) => (on ? (b.k === g.k) - (a.k === g.k) : 0) || (a.k < b.k ? -1 : 1))) {
    const r = el('tr', dimmed(i) ? 'dim' : ''); r.onclick = () => openLook(i);
    const cell = (text, k, known) => { let c = known ? '' : 'no'; if (on && known && i.k === g.k && g.asked.includes(k) && helps('glasses')) c = (k === 'colour' ? COLOURS[i.k][i.c] : i[k]) === g.f[k] ? 'hit' : 'miss'; return el('td', c, text); };
    const what = cell(label(i) + (S.use.includes(i.id) ? ', in use' : ''), 'colour', 1), found = cell(cap(at(i.place)), 'place', 1);
    if (small.matches) { const f = el('small', found.className, `No. ${PLATES[i.hole]}, ${at(i.place)}`), w = el('span', '', what.textContent); what.replaceChildren(w, f); r.append(what); } else r.append(el('td', '', PLATES[i.hole]), what, found);
    r.append(cell(i.saw.mark ? cap(markText(i)) : 'Not looked yet', 'mark', i.saw.mark));
    r.append(cell(i.saw.state ? cap(i.state) : i.state ? 'Not tried yet' : 'Nothing', 'state', i.saw.state)); t.append(r);
  }
  LEDGER.replaceChildren(t); $('store').append(LEDGER);
}
function drawMorning() {
  Glass.empty(); Glass.sky(S.twist); const box = $('talk'), ul = el('ul', 'news'), fresh = S.fresh.length, rule = S.week === 1 ? RULES[S.day] : ''; for (const n of S.news) ul.append(el('li', '', n.t));
  box.replaceChildren(el('h2', '', `${DAYS[S.day - 1]} morning`));
  if (S.news.length) box.append(ul); if (TWISTS[S.twist].t) box.append(el('p', '', TWISTS[S.twist].t));
  if (rule) box.append(el('p', 'rule', rule)); if (S.day > 3 || S.week > 1) box.append(el('p', '', S.trust < 6 ? 'People are wary of the window. Chancers have heard it’s easy.' : S.trust >= 16 ? 'People trust the window. They tip a little more.' : ''));
  box.append(el('p', 'hint', `${fresh === 1 ? 'One new thing' : fresh + ' new things'} came in overnight. ${S.looks ? `You have time for ${S.looks === 1 ? 'one closer look' : S.looks + ' closer looks'}.` : 'No time for more looks.'} Tap anything on the shelf.`), btn('Open the window', () => { bell(); open(); draw(); Glass.enter(now().look); toTalk(); }, 'go'));
}
const toTalk = () => { if (innerWidth < 900) scrollTo({top: Math.max(0, $('hatch').getBoundingClientRect().top + scrollY - 6), behavior: 'smooth'}); };
// Whether an answer would prove anything, going by what you know so far. It never says who's lying.
function proof(g, k) {
  if (lost(g) || S.day < 3 && S.week === 1) return ''; const same = onShelf().filter(i => i.k === g.k); if (!same.length) return '';
  if (k === 'colour' || k === 'place') return 'anyone could see this';
  return same.every(i => i.saw[k] || k === 'state' && !i.state) ? 'you know this' : 'you haven’t looked';
}
function drawTalk() {
  const g = now(), box = $('talk'), ls = el('div'); ls.id = 'lines';
  for (const l of g.lines) ls.append(el('p', l.me ? 'me' : '', l.t));
  box.replaceChildren(el('h2', '', g.name), ls);
  if (nervous(g) && !g.done) box.append(el('p', 'warn', 'The ring on your counter has turned amber.'));
  if (g.done) {
    if (g.pay) box.append(el('p', 'good', `${g.pay} ${g.pay === 1 ? 'coin' : 'coins'} in the jar.`));
    if (g.done === 'gone') box.append(el('p', 'warn', 'Something about that wasn’t right.')); if (g.done === 'caught' && g.told) box.append(el('p', 'good', g.told));
    box.append(btn(S.line.length > 1 ? 'Next, please' : 'Close the window', () => { Glass.leave(); knock(); nextGuest(); setTimeout(() => { draw(); if (now()) Glass.enter(now().look); toTalk(); }, 260); }, 'go')); return;
  }
  if (g.kind === 'tale') { const r = el('div', 'row asks'); TALES[g.id].opts().forEach((o, n) => r.append(btn(o[0], () => { knock(); choose(n); draw(); }))); box.append(r); return; }
  if (g.kind === 'wish') { box.append(el('p', 'hint', `If something on the shelf would suit ${g.name}, tap it.`), btn('“I’ll keep an eye out.”', () => { refuse(); knock(); draw(); }, 'line')); return; }
  const r = el('div', 'row asks'), d = el('div', 'row');
  if (g.q) for (const k of ['colour', 'place', 'mark', 'state']) { if (g.asked.includes(k) || (g.dumb || []).includes(k)) continue; const b = btn(k === 'state' ? (lost(g) ? 'Anything else about it?' : TYPES[g.k].stateQ) : QUESTIONS[k], () => { knock(); ask(k); draw(); }), n = proof(g, k); if (n) b.append(el('small', '', n)); r.append(b); }
  d.append(btn('It isn’t here', () => { refuse(); g.done === 'caught' ? yes() : thud(); draw(); }, 'line')); if (!g.again) d.append(btn('Come back tomorrow', () => { later(); knock(); draw(); }, 'line'));
  if (stacked.matches && g.asked.length) box.append(LEDGER);   // on a phone the list goes right under the answers
  box.append(...(r.children.length ? [r] : []), el('p', 'hint', `${g.q ? `${g.name} has time for ${g.q === 1 ? 'one more question' : g.q + ' questions'}.` : `${g.name} is ready for an answer.`} When you’re sure, tap the thing ${stacked.matches && g.asked.length ? 'in the list' : 'on the shelf'}, or say it isn’t here.`), d);
}
function drawEvening() {
  Glass.empty(); const box = $('talk'), b = S.bill, dl = el('dl', 'sum');
  const line = (a, n, c = '') => { dl.append(el('dt', c, a), el('dd', c, n)); };
  line('Taken at the window', b.made); if (b.bonus) line('A clean day, no mistakes', b.bonus); line('Rent and lamp oil', '−' + b.rent); line('In the jar', S.coins, 'tot');
  box.replaceChildren(el('h2', '', `${DAYS[S.day - 1]} night`), dl);
  if (b.short) box.append(el('p', 'warn', 'You couldn’t cover the rent. People noticed the lamp was out.'));
  if (S.fail.length) { const u = el('ul', 'news'); S.fail.forEach(f => u.append(el('li', '', f))); box.append(el('h3', '', 'What you found out later'), u); }
  const due = onShelf().filter(i => nights(i) >= NIGHTS);
  if (due.length) {
    const u = el('ul', 'due'); box.append(el('h3', '', 'Three nights, and nobody came'), u);
    for (const i of due) {
      const li = el('li'), m = el('img'), r = el('div', 'row'); m.src = src(i); m.alt = ''; li.append(m, el('span', '', label(i)), r);
      for (const n of S.heard) { const p = person(n); if (!has(n) && p.wish === i.k) r.append(btn(`Give it to ${n}`, () => { if (i.k === 'key' && !i.hut) { r.replaceChildren(el('span', 'hint', 'It doesn’t fit the seventh hut, or any of the others.')); thud(); return; } hand(i, p, true); yes(); draw(); })); }
      r.append(btn(`Sell it for ${price()}`, () => { sell(i); coin(); draw(); })); u.append(li);
    }
    box.append(el('p', 'hint', 'Or leave it on the shelf.'));
  }
  if (S.perk) box.append(el('p', 'rule', person(S.perk).perk));
  if (S.day < 7) { const s = el('div', 'shop'); for (const [k, u] of Object.entries(UPGRADES)) { const c = btn(undefined, () => { if (buy(k)) { coin(); draw(); } }, S.up[k] ? 'own' : ''); c.append(el('span', '', S.up[k] ? u.n : `${u.n}, ${u.c} coins`), el('small', '', S.up[k] ? 'Yours. ' + u.d : u.d)); c.disabled = !!S.up[k] || S.coins < u.c; s.append(c); } box.append(el('h3', '', 'For the office'), s); }
  box.append(btn(S.day < 7 ? 'Go home' : 'Lock up. See how it all turned out', () => { knock(); sleep(); draw(); scrollTo({top: 0, behavior: 'smooth'}); }, 'go'));
}
// ---- a closer look at one thing
let cur, side = 'f';
const DRAW = {
  thread: '<path d="M8 74C40 60 70 80 112 58M52 66c-10-16 4-26 10-14s14-4 10-14-18 2-10 16 12 12 4 22" fill="none" stroke="#c22a20" stroke-width="6" stroke-linecap="round"/>', star: '<path d="M60 24l10 25 27 2-21 17 7 27-23-15-23 15 7-27-21-17 27-2z" fill="#dfe3e6" stroke="#8d949a" stroke-width="2"/><path d="M60 24l10 25 27 2-37 9z" fill="#fff"/>', paint: '<path d="M38 50c10-18 40-14 46 4s-6 26-20 24-34-8-26-28zM88 82a5 5 0 1010 1" fill="#2c67a8"/><path d="M46 50c6-8 18-8 24-4" stroke="#79a9dc" stroke-width="4" fill="none" stroke-linecap="round"/>',
  teeth: '<g fill="#0008"><ellipse cx="34" cy="58" rx="6" ry="9"/><ellipse cx="50" cy="48" rx="6" ry="9"/><ellipse cx="68" cy="47" rx="6" ry="9"/><ellipse cx="85" cy="56" rx="6" ry="9"/><ellipse cx="42" cy="82" rx="5" ry="7"/><ellipse cx="60" cy="86" rx="5" ry="7"/><ellipse cx="77" cy="80" rx="5" ry="7"/></g>', river: '<path d="M10 92C34 84 32 62 54 62S72 40 86 40s14-14 26-18" fill="none" stroke="#0009" stroke-width="5"/><path d="M10 95C34 87 33 65 55 65S73 43 87 43s14-14 26-18" fill="none" stroke="#fff6" stroke-width="2"/>', fish: '<path d="M30 60c14-20 40-20 54 0-14 20-40 20-54 0zM84 60l16-12v24z" fill="none" stroke="#1d1713" stroke-width="4" stroke-linejoin="round"/><circle cx="44" cy="56" r="3" fill="#1d1713"/>',
  initials: '<text x="60" y="74" text-anchor="middle" font-family="Georgia" font-size="40" fill="#0009">R.M.</text><text x="61" y="76" text-anchor="middle" font-family="Georgia" font-size="40" fill="#fff4">R.M.</text>', ring: '<circle cx="66" cy="66" r="38" fill="none" stroke="#3b1f0daa" stroke-width="6"/><circle cx="66" cy="66" r="33" fill="none" stroke="#3b1f0d55" stroke-width="3"/>', seven: '<text x="60" y="66" text-anchor="middle" font-family="Georgia" font-size="46" fill="#1e3d5c">7</text><path d="M28 88q8-10 16 0t16 0 16 0 16 0" fill="none" stroke="#1e3d5c" stroke-width="5" stroke-linecap="round"/>'
};
const TINT = {cream: '#d6c8ab', black: '#4a464a', 'sage green': '#8fa791', silver: '#b8b6b1', gold: '#cf9a42', 'dark green': '#40564b', 'navy blue': '#3a4d78', rust: '#96502f', 'speckled grey': '#8f9a8e', white: '#ddd7c8', blue: '#3e6485', red: '#96352c', yellow: '#c9992a', brass: '#b28a45', steel: '#8d9296', 'black iron': '#4a4644', 'clay red': '#a05c40', 'wool grey': '#9a958a', tortoiseshell: '#8a5424', green: '#3a6b47', oak: '#94693c', walnut: '#5e3a22', 'pale wood': '#c39b68'};
function openLook(i) { cur = i; side = 'f'; knock(); const p = $('pic'); p.src = src(i, 'f'); drawLook(); if (!$('look').open) $('look').showModal(); $('look').scrollTop = 0; }
const opens = k => !['umbrella', 'key', 'book'].includes(k);
function face(v) { side = v; const p = $('pic'); p.src = src(cur, v === 'o' && !opens(cur.k) ? 'f' : v); p.classList.remove('turn'); void p.offsetWidth; p.classList.add('turn'); }
function drawLook() {
  const i = cur, T = TYPES[i.k], g = now(), box = $('lookside'), dl = el('dl', 'facts'), day = S.phase === 'day' && g && !g.done;
  $('pic').alt = label(i); const lp = $('loupe'); lp.className = side === 'b' && i.saw.mark ? 'on' : ''; lp.innerHTML = `<svg viewBox="0 0 120 120"><rect width="120" height="120" fill="${TINT[COLOURS[i.k][i.c]]}"/>${DRAW[i.mark] || ''}</svg>`;
  const h = el('h2', '', label(i)); h.id = 'lookname'; const fact = (a, b) => { dl.append(el('dt', '', a), el('dd', '', b)); };
  fact('Number', PLATES[i.hole]); fact('Found', cap(at(i.place)) + (nights(i) > 0 ? `, ${nights(i) === 1 ? 'one night' : nights(i) + ' nights'} ago` : ', last night')); if (i.saw.mark) fact('Mark', cap(markText(i)));
  box.replaceChildren(h, dl);
  if (i.saw.state && side === 'o' ) box.append(el('p', '', `${T.tryIt} ${T.stateSaw(i.state)}`)); else if (i.saw.state) box.append(el('p', '', T.stateSaw(i.state)));
  if (i.note && i.saw.state) box.append(el('p', '', 'There’s a note in the folds: “For whoever drives the last bus. You always wait for me.”'));
  if (i.hut && i.saw.mark) box.append(el('p', '', 'Somebody painted that wave by hand, a long time ago.'));
  const r = el('div', 'row asks'), cost = S.phase === 'day' && g && !g.done && g.k ? ', uses a question' : ''; let left = 0;
  for (const [w, t, v] of [['mark', 'Turn it over', 'b'], ['state', 'Try it', 'o']]) {
    if (i.saw[w]) { if (side !== v && (v === 'b' || opens(i.k))) r.append(btn(v === 'b' ? 'See the back' : 'See it open', () => { face(v); drawLook(); })); continue; }
    if (w === 'state' && !i.state) continue; left++;
    const b = btn(t + cost, () => { if (look(i, w)) { knock(); face(v); draw(); drawLook(); } }); b.disabled = !canLook(i, w); r.append(b);
  }
  if (side === 'b' || side === 'o' && opens(i.k)) r.append(btn('See the front', () => { face('f'); drawLook(); })); if (r.children.length) box.append(r);
  if (left) box.append(el('p', 'hint', S.phase === 'morning' ? (S.looks ? `${S.looks} ${S.looks === 1 ? 'look' : 'looks'} left before you open.` : 'No looks left this morning.') : S.phase === 'evening' ? 'You can look again in the morning.' : !g || g.done || !g.k ? 'Nobody’s waiting on you. Look all you like.' : g.q ? `A closer look uses up one of your ${g.q === 1 ? 'questions. You have one left' : 'two questions'.replace('two', g.q === 2 ? 'two' : g.q)}.` : `${g.name} won’t wait for that.`));
  if (S.twist === 'dark' && !i.saw.state && needsPower(i)) box.append(el('p', 'hint', 'It won’t wake up while the power’s off.'));
  const e = el('div', 'row'); e.id = 'side-end';
  if (S.day > 2 || S.week > 1) box.append(el('p', '', 'Anyone in the street can see its colour and read its tag.'));
  if (S.day > 1 || S.week > 1) box.append(el('p', '', S.use.includes(i.id) ? `In use on the counter. ${T.power}` : `On the counter: ${T.power[0].toLowerCase() + T.power.slice(1)}`));
  if (day && g.kind !== 'tale') e.append(btn(g.kind === 'wish' ? (nights(i) >= NIGHTS || i.k !== person(g.name).wish ? `Offer it to ${g.name}` : `Lend it to ${g.name} for two nights`) : `Give it to ${g.name}`, () => {
    const c = S.coins; give(i); $('look').close(); const d = now(); d.done === 'happy' ? (yes(), S.coins > c && setTimeout(coin, 300)) : thud(); draw(); toTalk();
  }, 'go'));
  if (S.day > 1 || S.week > 1) e.append(btn(S.use.includes(i.id) ? 'Back on the shelf' : 'Use it on the counter', () => { use(i); knock(); draw(); drawLook(); }, 'line'));
  e.append(btn('Close', () => $('look').close(), 'line')); box.append(e);
}
for (const d of ['look', 'town']) $(d).onclick = e => { if (e.target === $(d)) $(d).close(); };
$('townbtn').onclick = () => {
  const box = $('townin'), f = el('div', 'folk'), h = el('h2', '', 'The town'); h.id = 'townname';
  for (const p of TOWN) if (S.heard.includes(p.n) || has(p.n)) { const d = el('div'); d.append(el('h3', '', `${p.n}, who ${p.job}`), el('p', has(p.n) ? 'good' : '', has(p.n) ? p.perk || 'The seventh hut is open.' : `“${p.say}”`)); f.append(d); }
  const u = el('ul'); u.id = 'diary'; for (const l of S.log.slice(-40).reverse()) u.append(el('li', '', `${DAYS[l.d - 1] || 'Before'}. ${l.t}`));
  const again = btn('Start over from Monday', () => { if (again.dataset.sure) { newGame(Date.now()); $('town').close(); draw(); scrollTo(0, 0); } else { again.dataset.sure = 1; again.textContent = 'Really start over? This week will be lost.'; } }, 'line'), r = el('div', 'row'); r.append(btn('Close', () => $('town').close(), 'go'), again);
  box.replaceChildren(h, f.children.length ? f : el('p', '', 'You haven’t met anyone yet. When people tell you what they could use, it’s written down here.')); if (S.log.length) box.append(el('h3', '', 'What you’ve done'), u); box.append(r); $('town').showModal(); $('town').scrollTop = 0;
};
$('sound').onclick = () => { S.sound = !S.sound; draw(); knock(); };
small.addEventListener('change', () => draw()); stacked.addEventListener('change', () => draw());
function drawEnd() {
  const [t, d] = verdict(), box = $('end'), u = el('ul', 'years'), c = S.count, n = (x, a, b) => `${x} ${x === 1 ? a : b}`; for (const [k, text] of ending()) { const li = el('li'), m = el('img'); m.src = `../../v2/e2/img/${k}0.webp`; m.alt = ''; li.append(m, el('p', '', text)); u.append(li); }
  const r = el('div', 'row'), copy = btn('Copy my week', async () => { const x = `What only the owner knows: “${t}”. ${n(c.home, 'thing', 'things')} went home, ${c.given || 0} given away, ${n(c.fooled, 'person', 'people')} fooled me.`; try { await navigator.clipboard.writeText(x); copy.textContent = 'Copied'; } catch { copy.replaceWith(el('p', '', x)); } }, 'line');
  r.append(btn('Open for another week', () => { nextWeek(); draw(); scrollTo(0, 0); }, 'go'), btn('Start over from Monday', () => { newGame(Date.now()); draw(); scrollTo(0, 0); }, 'line'), copy);
  box.replaceChildren(el('h2', '', t), el('p', 'lead', d), u, el('p', '', `${n(c.home, 'thing', 'things')} went home. You turned away ${n(c.caught, 'chancer', 'chancers')}, and ${c.fooled ? n(c.fooled, 'person', 'people') : 'nobody'} got one past you. ${n(c.given || 0, 'thing', 'things')} went to someone who needed it.`), el('p', '', 'If you open for another week, you keep what you bought and the people you helped. The rent goes up, the chancers get better, and every day is different.'), r);
}
try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (!S || S.v !== 1) newGame(Date.now());
draw(); Glass.sky(S.twist); if (now()) Glass.show(now().look);
