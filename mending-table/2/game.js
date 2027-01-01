'use strict';
const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, btn = (x, c, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
const KEY = 'mending-table-2', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = null, sound = true, met = false; try { const q = JSON.parse(localStorage[KEY] || '{}'); S = q.S || null; sound = q.sound !== false; } catch {}
const save = () => { try { localStorage[KEY] = JSON.stringify({S, sound}); } catch {} };
if (!S || S.over) S = make(S ? S.seed + 1 : 1);
let who = null, tab = null, told = '', hint = 0, B = null;
let ac; function note(f, t = .14, v = .06, w = 0, type = 'triangle') { if (!sound) return; try { ac = ac || new AudioContext(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + w; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + t); } catch {} }
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1], cap = s => s[0].toUpperCase() + s.slice(1), P = i => S.people[i], call = h => h === YOU ? 'You' : nameOf(P(h));
const peg = (f, cls = '') => { const e = el('span', 'peg ' + cls); e.style.backgroundPosition = `${f % 7 / 6 * 100}% ${Math.floor(f / 7) / 3 * 100}%`; return e; }, face = h => h === YOU ? 27 : P(h).face;
const pic = (src, cls) => { const i = el('img', cls); i.src = `img/${src}.webp`; i.alt = ''; i.draggable = false; return i; };
const CLOCK = ['', 'one o’clock', 'two o’clock', 'three o’clock'], NTH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'last'];
// ---- the hall
function draw() {
  $('when').textContent = S.over ? 'Spring' : `The ${NTH[S.day]} Saturday of six, ${CLOCK[S.hour]}`; $('again').hidden = S.day === 1 && S.hour === 1 && !S.pairs.length;
  const M = S.over ? [YOU, ...S.people.filter(p => p.state === 'mender').map(p => p.i)] : menders(S), W = waiting(S), T = $('tables'); T.replaceChildren(); T.dataset.n = M.length;
  for (const h of M) {
    const q = pairOf(S, h), open = !q && !S.over, b = btn('', 'table' + (open && who !== null ? ' call' : '') + (tab === h ? ' on' : ''), () => tapTable(h)), v = q && P(q.v);
    b.setAttribute('aria-label', `${call(h)}${q ? `, with ${nameOf(v)}` : ', free'}`);
    b.append(peg(face(h), 'helper'), pic('table', 'wood')); if (q) { b.append(pic(v.o + '_s', 'thing'), peg(v.face, 'guest' + (q.show ? ' show' : ''))); }
    b.append(el('span', 'tag', call(h)), el('small', q ? 'note' : '', q ? q.show ? q.t ? 'nearly there' : 'showing how, 2 hours' : 'mending, 1 hour' : h === YOU ? 'can mend anything' : CAN[P(h).kind])); T.append(b);
  }
  if (S.day === LAST && !S.over) { const e = el('p', 'away', M.length ? 'You’re at home with a cold. Somebody else has the keys.' : 'You’re at home with a cold, and there’s nobody to open the hall.'); T.append(e); }
  const Q = $('queue'); Q.replaceChildren(el('h2', '', W.length ? 'Waiting by the door' : S.over ? '' : 'Nobody’s waiting'));
  for (const p of W) { const b = btn('', 'person' + (who === p.i ? ' on' : ''), () => { who = who === p.i ? null : p.i; tab = null; note(300); draw(); }); b.setAttribute('aria-pressed', who === p.i); b.append(peg(p.face), pic(p.o + '_s', 'thing'), el('span', '', nameOf(p))); Q.append(b); }
  panel(); save();
}
function tapTable(h) { const q = pairOf(S, h); if (S.over) return; if (q) { if (!q.t) { unsit(S, q.v); who = q.v; tab = null; note(240); draw(); } return; } if (who === null) { told = `${call(h)} ${h === YOU ? 'can mend anything, but you' : CAN[P(h).kind] + ', and'} can only sit with one person at a time. First tap somebody by the door.`; return draw(); } tab = h; note(360); draw(); if (innerWidth < 761) $('panel').scrollIntoView({block: 'nearest', behavior: calm ? 'auto' : 'smooth'}); }
function panel() {
  const A = $('panel'), p = (t, c) => { const e = el('p', c, t); A.append(e); return e; }, row = (...b) => { const r = el('div', 'row'); r.append(...b.filter(Boolean)); A.append(r); return r; }; A.replaceChildren(); if (S.over) return;
  const W = waiting(S), v = who === null ? null : P(who);
  if (v) {
    const top = el('div', 'top'); top.append(pic(v.o + '_s', 'thing'), el('div')); top.lastChild.append(el('h2', '', nameOf(v)), el('p', 'does', THING[v.o].does + '.')); A.append(top);
    p(`“${v.vague ? shrugOf(v) : sayOf(v)}”`, 'say'); if (v.asked) p(`“Well… ${sayOf(v).replace(/^(It|There|We|I)(?=[ ’])/, m => m === 'I' ? 'I' : m.toLowerCase())}”`, 'say'); if (v.known) p(KNOWN[v.kind], 'know');
    if (tab !== null) { const h = tab, you = h === YOU; p(you ? `You could mend it, and ${nameOf(v)} goes home happy. Or show ${nameOf(v)} how, and there’ll be one more person who can do it.` : `${call(h)} ${CAN[P(h).kind]}. Is that what this needs?`);
      row(btn('Mend it for them (1 hour)', 'go', () => seat(false)), canShow(S) ? btn('Show them how (2 hours)', 'go two', () => seat(true)) : null, btn('Not here', 'pale', () => { tab = null; draw(); })); if (!canShow(S)) p(S.hour === HOURS ? 'There’s only an hour left today, so there’s no time to show anybody how.' : 'The hall has no room for another table.', 'soft'); }
    else { const fr = menders(S).filter(h => free(S, h)); p(fr.length ? 'Who should help? Tap a table.' : 'Everybody’s busy this hour.', 'now'); if (v.vague && !v.asked && !v.known) { const b = btn(S.asks ? 'Ask one more question' : 'You’ve asked somebody this hour', 'pale', () => { ask(S, who); note(420); draw(); }); b.disabled = !S.asks; row(b); } }
  } else {
    if (told) p(told, 'told'); else if (S.day === 1 && S.hour === 1 && !S.pairs.length) { p('You’re the only person in the village who can mend things. The hall is yours for six Saturdays, and everybody’s coming.', 'told'); }
    if (W.length && menders(S).some(h => free(S, h))) p('Tap somebody by the door to hear what’s wrong.', 'now'); else p(S.pairs.length ? 'Everybody’s in place.' : 'Nobody to help this hour.', 'now');
  }
  const dl = el('details'), sm = el('summary', '', 'What to listen for'); dl.append(sm); for (const [a, b] of LISTEN) { const e = el('p'); e.append(el('b', '', a + '. '), b); dl.append(e); } dl.open = S.day === 1 && S.hour === 1 && v !== null && innerHeight > 700 && innerWidth > 760;
  if (tab === null) { const idle = W.length && menders(S).some(h => free(S, h)); row(!S.pairs.length && idle && free(S, YOU) ? null : btn(S.pairs.length ? 'Start the hour' : 'Let the hour go by', S.pairs.length && !idle ? 'go' : 'pale', go), btn('A hint', 'pale', help)); } A.append(dl);
}
function seat(show) { const v = who, h = tab; if (!sit(S, v, h, show)) return; who = tab = null; told = `${nameOf(P(v))} sits down with ${h === YOU ? 'you' : call(h)}.`; hint = 0; note(330); note(440, .14, .06, .08); draw(); }
// What a careful person would do next. It only uses what you've been told.
function advise() {
  const W = waiting(S), F = menders(S).filter(h => free(S, h)), heard = p => p.known || !p.vague || p.asked, n = k => S.people.filter(p => p.kind === k && (p.state === 'mender' || S.pairs.some(q => q.v === p.i && q.show))).length;
  for (const h of F.filter(h => h !== YOU)) { const p = W.find(p => heard(p) && p.kind === P(h).kind); if (p) return {v: p.i, h, show: canShow(S) && S.day < 5 && n(p.kind) < 2}; }
  const a = W.find(p => !heard(p)); if (a && S.asks) return {v: a.i, ask: true}; if (F.includes(YOU) && W.length) { const p = W.filter(heard).sort((a, b) => n(a.kind) - n(b.kind))[0] || W[0]; return {v: p.i, h: YOU, show: canShow(S) && n(p.kind) < 2 && S.day < LAST - 0}; } return null;
}
function help() { hint++; const a = advise(); who = tab = null; if (hint === 1) told = S.day === LAST ? 'Match what people say to the person who can do it.' : S.hour === HOURS ? 'The last hour of the day is only long enough to mend something.' : 'Somebody you’ve shown how gets a table of their own, from the next hour on. They can only do what they learnt, so teach different things.'; else if (!a) told = 'There’s nothing more to do this hour. Start it.'; else if (a.ask) { who = a.v; told = ''; } else { who = a.v; tab = a.h; } draw(); if (a && hint > 1 && !a.ask) { const e = el('p', 'know', a.show ? 'Try showing them how.' : 'Try mending it for them.'); $('panel').insertBefore(e, $('panel').querySelector('.row')); } }
function go() { who = tab = null; hint = 0; const q = pairOf(S, YOU); if (q && !q.t && S.day < LAST) return openBench(q); run(true); }
function run(mine) {
  const day = S.day, before = S.people.filter(p => p.by !== null).length, had = S.hour, log = hour(S, mine), s = []; who = tab = null;
  for (const q of log) { const v = P(q.v), n = nameOf(v), h = call(q.h), y = q.h === YOU; if (q.what === 'missed') s.push(y ? `${WRONG[v.part]}, and the hour’s gone. ${n} is still waiting.` : `${h} ${CAN[P(q.h).kind]}, and that wasn’t it. ${WRONG[v.part]}. ${n} is still waiting.`); else if (q.what === 'half') s.push(`${n} has the lid off, and ${y ? 'you’re' : h + ' is'} only pointing now.`); else if (q.what === 'learnt') s.push(day < LAST || had < HOURS ? `${n} did it, and has a table now.` : `${n} did it.`); else s.push(`${y ? 'You' : h} mended ${n}’s ${THING[v.o].n}.`); }
  told = s.join(' '); if (log.some(q => q.what === 'learnt')) [523, 659, 784].forEach((f, i) => note(f, .3, .06, i * .1)); else if (mended(S) > before) [440, 587].forEach((f, i) => note(f, .2, .05, i * .1)); save(); draw(); if (S.over) return end(); if (S.day !== day) evening(day, told); else if (innerWidth < 761) scrollTo({top: 0, behavior: calm ? 'auto' : 'smooth'});
}
function card(name, body, acts) { const d = $('card'); $('cardname').textContent = name; $('cardbody').replaceChildren(...body); $('carddo').replaceChildren(...acts.map(([t, c, f]) => btn(t, c, () => { d.close(); f && f(); }))); d.oncancel = e => e.preventDefault(); if (!d.open) d.showModal(); d.scrollTop = 0; }
function evening(day, last) {
  const home = S.people.filter(p => p.on === day), L = S.people.filter(p => p.state === 'mender' && p.on === day), left = S.people.filter(p => p.state === 'wait' && p.day <= day), b = [], t = (x, c) => b.push(el('p', c, x)); if (last) t(last);
  t(home.length ? `${cap(list(home.map(nameOf)))} went home with something that works.` : 'Nobody went home with anything that works.'); if (left.length) t(`${cap(list(left.map(nameOf)))} will be back next week.`);
  if (L.length) t(`${cap(list(L.map(nameOf)))} ${L.length > 1 ? 'learnt something, and they’re' : `learnt ${LEARN[L[0].kind]}, and is`} coming back to help.`, 'good');
  const M = S.people.filter(p => p.state === 'mender').length; if (S.day === LAST) t(`Next Saturday’s the last one, and you’ve woken up with a cold. ${M > 1 ? `The ${M} people you’ve ended up with will have to run it.` : M ? 'There’s one person who can open the hall.' : 'There’s nobody else who can do it.'}`, 'know'); else { const n = S.people.filter(p => p.day === S.day).length; t(`${cap(['', 'one', 'two', 'three', 'four', 'five', 'six'][n])} new people have put their names down for next Saturday.`); }
  told = ''; card(`The ${NTH[day]} Saturday is over`, b, [[S.day === LAST ? 'The last Saturday' : 'Next Saturday', 'go', () => { told = S.day === LAST ? 'It’s their hall today. You can still say who should sit with whom.' : ''; draw(); scrollTo(0, 0); }]]);
}
// Who taught whom, and what they went on to mend.
function end() {
  const n = mended(S), all = S.people.length, you = S.people.filter(p => p.by === YOU).length, b = [], t = (x, c) => b.push(el('p', c, x)), M = S.people.filter(p => p.state === 'mender');
  t(n === all ? `All ${all} people went home with something that works.` : `${n || 'None'} of the ${all} people went home with something that works. ${all - n} ${all - n > 1 ? 'are' : 'is'} still waiting.`, 'good'); if (n - you) t(`You sat with ${you} of them. The people who learnt here sat with the other ${n - you}.`); t(M.length > 4 ? 'You’re better by Monday. Nobody’s noticed you were gone.' : M.length ? 'You’re better by Monday. There’s a note under your door, asking when you’ll be back.' : 'On the last Saturday, the hall stayed shut.');
  const tree = h => { const li = el('li'), q = el('span', 'who'), kids = S.people.filter(p => p.by === h), sm = h === YOU ? you : P(h).helped; q.append(peg(face(h)), el('b', '', call(h)), el('small', '', sm ? `helped ${sm}` : h === YOU ? '' : `can show people how to ${DOES[P(h).kind]}`)); li.append(q); const u = el('ul'), gone = kids.filter(p => p.state !== 'mender'); for (const k of kids.filter(p => p.state === 'mender')) u.append(tree(k.i)); if (gone.length) { const g = el('li', 'gone'); for (const k of gone) { const c = pic(k.o + '_s', 'thing'); c.alt = `${nameOf(k)}’s ${THING[k.o].n}`; c.title = c.alt; g.append(c); } u.append(g); } if (u.children.length) li.append(u); return li; };
  const u = el('ul', 'tree'); u.append(tree(YOU)); b.push(el('h3', '', 'Who showed whom'), u); [392, 494, 587, 784].forEach((f, i) => note(f, .5, .06, i * .15));
  card('Six Saturdays', b, [['Another village', 'go', () => { S = make(S.seed + 1); told = ''; draw(); scrollTo(0, 0); }], ['This village again', 'pale', restart]]);
}
function restart() { S = make(S.seed); who = tab = null; told = ''; hint = 0; draw(); scrollTo(0, 0); }
// ---- your own table: three tests, then one repair
const at = (e, [x, y], w, h) => { e.style.left = (x + 6) / 12 * 100 + '%'; e.style.top = (3.6 - y) / 7.2 * 100 + '%'; if (w) { e.style.width = w / 12 * 100 + '%'; e.style.height = h / 7.2 * 100 + '%'; } };
function openBench(q) { const v = P(q.v); B = {q, v, seen: {}, left: 3, part: null, done: false, asked: false}; bench(); $('bench').oncancel = e => e.preventDefault(); $('bench').showModal(); $('bench').scrollTop = 0; }
const ENDN = {light: 'The light', speaker: 'The voice', fan: 'The fan', coil: 'The heat'};
function symptom() { const {v} = B, E = ENDS[v.o], ok = E.filter(e => works(v.o, v.part, e)), no = E.filter(e => !ok.includes(e)); return v.part === 'join' ? ok.length ? `${ENDN[ok[0]]} works, but ${ENDN[no[0]].toLowerCase()} comes and goes.` : 'It comes on, and goes off again.' : ok.length ? `${ENDN[ok[0]]} works, but ${ENDN[no[0]].toLowerCase()} doesn’t.` : 'Nothing happens.'; }
function bench(say) {
  const {v, q} = B, n = nameOf(v), D = $('board'), A = $('benchdo'), L = LAYOUT[v.o]; D.replaceChildren(); A.replaceChildren(); $('benchname').textContent = `${n}’s ${THING[v.o].n}`; const out = (t, c, f) => { const b = btn(t, c, f); A.append(b); return b; };
  if (v.kind === 'place') { D.append(pic(`${v.o}_on`, 'whole')); $('benchsay').textContent = B.asked ? KEPT[v.o][0] : `You press the button, and it works. ${THING[v.o].on} ${n} stares at it. “It never does that at home.”`; B.asked ? out('That’s the hour', 'go', () => shut(true)) : out('Ask where they keep it', 'go', () => { B.asked = true; note(520); bench(); }); return; }
  if (B.done) { const ok = B.ok; D.append(pic(`${v.o}_${ok ? 'on' : 'open'}`, 'whole')); if (!ok) parts(v.part); $('benchsay').textContent = ok ? `${THING[v.o].on}${q.show ? ` Now it’s ${n}’s turn to take it apart and do it again.` : ''}` : `It still doesn’t work, so it wasn’t the ${PARTS[B.part].n}. By the time you’ve found out it’s the ${PARTS[v.part].n}, the hour’s gone.`; out(ok ? q.show ? 'Hand over the screwdriver' : 'Hand it back' : 'Put the kettle on', 'go', () => shut(ok)); return; }
  D.append(pic(v.o + '_open', 'whole')); parts();
  function parts(show) { for (const k in L.parts) { const b = btn('', 'part' + (B.part === k ? ' on' : '') + (show === k ? ' show' : ''), () => { if (B.done) return; B.part = B.part === k ? null : k; note(260); bench(); }); at(b, L.parts[k], PARTS[k].w, PARTS[k].h); b.setAttribute('aria-label', cap(PARTS[k].n)); const im = pic(`${k}_${show === k ? 'bad' : 'ok'}`); im.style.width = (PARTS[k].w + .5) / PARTS[k].w * 100 + '%'; b.append(im); D.append(b); } }
  for (const k in L.tests) { const r = B.seen[k], b = btn('', 'dot ' + (r || '') + (!B.left && !r ? ' spent' : ''), () => { if (r || !B.left) return; const z = B.seen[k] = probe(v.o, v.part, k); B.left--; z === 'yes' ? (note(660), note(880, .14, .06, .08)) : z === 'no' ? note(170, .2, .1) : [660, 620, 660].forEach((f, i) => note(f, .06, .05, i * .1)); bench({yes: 'Power gets this far.', no: 'No power here.', flicker: 'It’s there, then it isn’t. Something’s loose before this.'}[z]); }); at(b, L.tests[k]); b.setAttribute('aria-label', `Test after the ${PARTS[k].n}${r ? {yes: ', has power', no: ', no power', flicker: ', comes and goes'}[r] : ''}`); b.disabled = !r && !B.left; D.append(b); }
  const sofar = `${B.left ? `${cap(['', 'one test', 'two tests', 'three tests'][B.left])} left.` : 'No tests left.'}`; $('benchsay').textContent = B.part ? `The ${PARTS[B.part].n}. You’ve only time for one repair.` : `${say || `You press the button. ${symptom()} Power runs from the battery along the wires. Touch a gold dot to see if it gets that far.`} ${sofar}${!B.left || Object.keys(B.seen).length > 1 ? ' Tap the part you think it is.' : ''}`;
  if (B.part) { out(PARTS[B.part].do, 'go', () => { B.done = true; B.ok = B.part === v.part; if (B.ok) [523, 659, 784].forEach((f, i) => note(f, .4, .06, i * .12)); else [196, 165].forEach((f, i) => note(f, .3, .1, i * .15)); bench(); }); out('Not that one', 'pale', () => { B.part = null; bench(); }); }
}
function shut(ok) { $('bench').close(); B = null; run(ok); }
$('again').onclick = () => card('Start this village again?', [el('p', '', 'You’ll go back to the first Saturday.')], [['Start again', 'go', restart], ['Keep going', 'pale']]);
const look = () => { $('sound').textContent = sound ? 'Sound on' : 'Sound off'; }; $('sound').onclick = () => { sound = !sound; look(); save(); note(440); }; look(); draw(); for (const k of ['bench', ...Object.keys(THING).map(o => o + '_open'), ...Object.keys(PARTS).map(k => k + '_ok')]) new Image().src = `img/${k}.webp`;
