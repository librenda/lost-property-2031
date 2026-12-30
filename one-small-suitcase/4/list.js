'use strict';
// ---- the real packing list. Answers in, five short lists out.
const CHIPS = {fly: 'I’m flying', hold: 'My suitcase gets checked in', abroad: 'Another country', meds: 'I take medicine', eyes: 'Glasses or contacts', work: 'Laptop', cold: 'Cold there', swim: 'Swimming', smart: 'Something to dress up for', gift: 'Bringing a present', others: 'Not travelling alone'};
const freshList = () => ({nights: 3, on: ['fly', 'meds'], tick: [], own: []});
const SECTIONS = [['me', 'On you', 'Any minute now. It never comes off.'], ['day', 'Day bag', 'Today, and tonight if the suitcase goes missing.'], ['case', 'Suitcase', 'Later. You could manage a day without all of it.'], ['other', 'In somebody else’s bag', 'So that one lost bag, or one wrong turn, isn’t the end of the day.'], ['note', 'Note for the front door', 'Tomorrow morning. Pack these last, just before you leave.'], ['room', 'Before you leave any room', 'Same order every time, on the way home too.'], ['habit', 'Your habits', 'Say them out loud once before you go.']];
function buildList(L, habits = []) {
  const on = k => L.on.includes(k), n = L.nights, held = on('fly') && on('hold'), few = Math.min(n, 7), o = {me: [], day: [], case: [], note: [], room: [], habit: [], other: []}, add = (s, t, w) => o[s].push([t, w || '']);
  if (!on('fly')) add('me', on('abroad') ? 'Passport' : 'ID'); else add('me', on('abroad') ? 'Passport' : 'Passport or photo ID', 'Boarding pass saved on your phone');
  add('me', 'Cards and a little cash'); add('me', 'Keys'); add('me', 'Phone', 'It goes on the door note too, if it charges overnight');
  if (on('meds')) add('day', 'Medicine for the whole trip', 'Plus a couple of extra days, in the box with the label on');
  add('day', 'One change of clothes', 'Shirt, underwear, socks, rolled together');
  add('day', 'Power bank', on('fly') ? 'Never in a checked suitcase. Two at most' : 'Charge it tonight');
  if (on('eyes')) add('day', 'Spare glasses or contacts');
  if (on('work')) add('day', 'Laptop and its charger');
  add('day', 'Headphones'); add('day', 'Empty water bottle', on('fly') ? 'Fill it after security' : 'Fill it before you go'); add('day', 'Snack');
  if (on('abroad')) add('day', 'Plug adapter');
  if (on('fly')) add('day', 'Small bottles in one clear bag', '100 ml each at most, one bag of 1 litre');
  if (on('cold') || on('fly')) add('day', 'A warm layer', 'Or wear it');
  add('case', `${few + 1} underwear, ${few + 1} pairs of socks`, n > 7 ? 'Then wash some' : 'One more than the nights'); add('case', `${Math.max(1, Math.min(n, 6))} top${n > 1 ? 's' : ''}`); add('case', `${n > 5 ? 3 : n > 2 ? 2 : 1} trousers or skirts`, 'Counting what you’re wearing'); add('case', 'Something to sleep in'); add('case', 'One other pair of shoes');
  if (on('cold')) add('case', 'Hat, gloves, thick socks', 'Wear the big coat');
  if (on('swim')) add('case', 'Swimsuit'); if (on('smart')) add('case', 'One smart outfit, shoes included');
  if (on('gift')) add('case', 'The present', on('fly') && !held ? 'Jam, honey and spreads count as liquids' : '');
  if (held) add('case', 'Big bottles', 'Anything over 100 ml, sealed in a bag'); else if (!on('fly')) add('case', 'Shampoo and big bottles');
  add('case', 'A bag for laundry'); if (held) add('case', 'Your name and number inside', 'In case the outside tag comes off');
  if (on('others')) { add('other', 'A copy of the tickets', 'On paper, or saved on a second phone'); add('other', 'A second way to pay'); add('other', 'A charged phone', 'With your number in it'); add('other', 'Snacks', 'With whoever gets hungry first'); if (on('meds')) add('other', 'Not the medicine', 'It stays with the person who takes it'); }
  add('note', 'Phone and charger'); if (on('meds')) add('note', 'Today’s medicine, taken', 'Then the box goes in the day bag'); if (on('eyes')) add('note', 'Glasses'); add('note', 'Toothbrush and toothpaste'); add('note', 'Fridge, rubbish, windows, stove');
  add('room', 'Every socket'); add('room', 'The bathroom, and the back of its door'); add('room', 'Bed, under it and in the sheets'); add('room', 'Safe and fridge'); add('room', 'Pat the four: phone, passport, cards, keys');
  if (on('others')) add('room', 'Ask out loud: who’s got the tickets, the money and the keys?');
  for (const h of habits.length ? habits : ['When I stand up to leave, I turn round and look once.']) add('habit', h);
  for (const x of L.own) o[x.s].push([x.n, '', x.id]);
  return o;
}
const ASK = [['Will you use it that same morning, before you leave?', 'note'], ['Would losing it stop the trip?', 'me'], ['Would you miss it in the first day?', 'day']];
function drawList(L, tools) {
  const {el, save, box} = tools, sheet = el('div', 'sheet'), again = () => drawList(L, tools), btn = (t, c, f) => { const b = el('button', c, t); b.type = 'button'; b.onclick = f; return b; };
  const chips = el('div', 'chips'), step = el('div', 'step'), out = el('output', '', `${L.nights} night${L.nights > 1 ? 's' : ''}`), bump = d => () => { L.nights = Math.max(1, Math.min(30, L.nights + d)); save(); again(); };
  const less = btn('−', 'plain', bump(-1)), more = btn('+', 'plain', bump(1)); less.setAttribute('aria-label', 'One night fewer'); more.setAttribute('aria-label', 'One night more'); step.append(less, out, more); chips.append(step);
  for (const [k, t] of Object.entries(CHIPS)) { if (k === 'hold' && !L.on.includes('fly')) continue; const b = btn(t, '', () => { L.on = L.on.includes(k) ? L.on.filter(x => x !== k) : [...L.on, k]; save(); again(); }); b.setAttribute('aria-pressed', L.on.includes(k)); chips.append(b); }
  // your own things, sorted by three questions
  const own = el('div', 'own'), form = el('form'), name = el('input'); name.placeholder = 'Anything else? A camera, a teddy, a tent…'; name.setAttribute('aria-label', 'Something else to pack'); name.maxLength = 60;
  const where = el('button', 'main', 'Where does it go?'); form.append(name, where); own.append(form);
  form.onsubmit = e => { e.preventDefault(); const n = name.value.trim(); if (!n) return name.focus(); let i = 0;
    const put = s => { L.own.push({n, s, id: 'x' + Date.now()}); save(); again(); document.querySelector('.own input').focus({preventScroll: true}); };
    const ask = () => { const q = el('p', '', `${n[0].toUpperCase() + n.slice(1)}. ${ASK[i][0]}`), r = el('div', 'row'), yes = btn('Yes', 'main', () => put(ASK[i][1])); r.append(yes, btn('No', 'paper', () => { if (++i === ASK.length) put('case'); else ask(); })); own.replaceChildren(q, r); yes.focus({preventScroll: true}); }; ask(); };
  const lists = buildList(L, tools.habits), cols = el('div', 'cols');
  for (const [s, t, w] of SECTIONS) {
    if (!lists[s].length) continue;
    const c = el('section'), h = el('h3', '', t), ul = el('ul'); h.append(el('small', '', w)); c.append(h, ul);
    for (const [n, hint, id] of lists[s]) {
      const key = s + ':' + (id || n.replace(/^\d+ |\d+ /g, '')), li = el('li'), lb = el('label'), cb = el('input'), sp = el('span', '', n); cb.type = 'checkbox'; cb.checked = L.tick.includes(key); if (hint) sp.append(el('small', '', hint));
      cb.onchange = () => { L.tick = cb.checked ? [...L.tick, key] : L.tick.filter(x => x !== key); save(); }; lb.append(cb, sp); li.append(lb);
      if (id) { const x = btn('Remove', '', () => { L.own = L.own.filter(o => o.id !== id); save(); again(); }); x.setAttribute('aria-label', 'Remove ' + n); li.append(x); } ul.append(li);
    }
    cols.append(c);
  }
  const plain = () => SECTIONS.filter(([s]) => lists[s].length).map(([s, t]) => t.toUpperCase() + '\n' + lists[s].map(([n, h]) => `[ ] ${n}${h ? ` (${h})` : ''}`).join('\n')).join('\n\n');
  const row = el('div', 'row noprint'), copy = btn('Copy the list', 'main', async () => { try { await navigator.clipboard.writeText(plain()); copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy the list'; }, 1800); } catch { const a = el('textarea'); a.value = plain(); a.rows = 12; a.style.width = '100%'; copy.replaceWith(a); a.select(); } });
  row.append(copy, btn('Print it', 'paper', () => window.print()), btn('Untick everything', 'paper', () => { L.tick = []; save(); again(); }), btn('Back to the game', 'paper', tools.back));
  sheet.append(el('h2', '', 'Your packing list'), el('p', 'noprint', 'Tell it about the trip, and it sorts everything by when you’ll need it next. Tick things off when they’re in the bag, not when you’ve thought about it.'), chips, own, cols, row,
    el('p', 'fine', 'Battery and liquid rules checked on 26 December 2026 with the international airline association and Canada’s airport security. Airlines and countries differ, so check yours before you fly. Your list is saved only in this browser.'));
  box.replaceChildren(sheet);
}
if (typeof module !== 'undefined') module.exports = {buildList, freshList, CHIPS, SECTIONS};
