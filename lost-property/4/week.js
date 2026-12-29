'use strict';
// The rules of the week. No drawing in here, so it can be played by a script as well as a person.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./words.js'));
const KINDS = Object.keys(TYPES), HOLES = 10, NIGHTS = 3;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const UPGRADES = {
  lamp: {n: 'A better lamp', d: 'One more look every morning.', c: 10},
  glass: {n: 'A magnifying glass', d: 'One look tells you everything about a thing.', c: 15},
  kettle: {n: 'A kettle', d: 'Everyone stays for one more question.', c: 14},
  hook: {n: 'More room on the counter', d: 'Keep two things in use at once.', c: 18}
};
// What each day adds. In later weeks these are dealt at random.
const TWISTS = {
  plain: {t: ''},
  rain: {t: 'Rain all day. It’s an umbrella sort of day.'},
  market: {t: 'Market day. Anything you sell tonight fetches double.'},
  dark: {t: 'The power’s off until morning. You can turn things over, but nothing with a light will wake up for you.'},
  ships: {t: 'Two ships in. Half the queue won’t share your language.'},
  check: {t: 'The council is checking up on you. Mistakes cost double today, and a clean day pays double.'},
  crowd: {t: 'A holiday. Everybody’s in town, and everybody’s lost something.'}
};
let S;
function rnd() { let t = S.seed = S.seed + 0x6D2B79F5 | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const pick = a => a[Math.floor(rnd() * a.length)], chance = p => rnd() < p;
const cap = s => s[0].toUpperCase() + s.slice(1);
const at = p => (/train|bus/.test(p) ? 'on ' : /wall|steps/.test(p) ? 'on ' : 'at ') + p;
const person = n => TOWN.find(p => p.n === n);
const HAIRS = ['#1b1512', '#3b2417', '#7a4a26', '#b98a4e', '#d7d1c7', '#8c3b22'], SKINS = ['#f0cdb0', '#dcb08c', '#c08a63', '#a06a45', '#7a4c33', '#5c3827'], COATS = ['#3c4a63', '#7d3a34', '#4d5b40', '#8a6a3c', '#5b4760', '#2f5a5c', '#9a5a3a', '#6a6f75'];
const anyLook = () => ({coat: pick(COATS), hair: pick(HAIRS), skin: pick(SKINS), hair2: pick(['', '', 'long', 'bun', 'curls']), hat: pick(['', '', '', 'beanie', 'cap', 'brim']), hatc: pick(COATS), beard: chance(.2) ? pick(HAIRS) : '', scarf: chance(.3) ? pick(COATS) : '', specs: chance(.15) ? 1 : 0, h: rnd() * .12 - .05});
const GREY = {coat: '#8b8f94', hair: '#2a2a2c', skin: '#d9b79c', hat: 'brim', hatc: '#6c7075', h: .06}, VIC = {hair: '#a5552a', skin: '#e4bfa0', h: .1};

const helps = k => S.use.some(id => S.items.some(i => i.id === id && i.k === k)) || S.gifts.some(g => g.k === k && person(g.n) && person(g.n).wish === k) || S.items.some(i => i.k === k && i.out && i.outTo && person(i.outTo).wish === k);
const onShelf = () => S.items.filter(i => !i.out);
const lookFor = id => S.items.find(i => i.id === id);
const looksADay = () => 2 + (S.up.lamp ? 1 : 0) + (helps('slate') ? 1 : 0);
const room = () => 1 + (S.up.hook ? 1 : 0);
const nights = i => S.day - i.day;
const news = (t, big) => S.news.push({t, big: !!big});
const log = t => S.log.push({w: S.week, d: S.day, t});

function newGame(seed) {
  S = {v: 1, seed: seed | 0, week: 1, day: 0, phase: 'morning', coins: 6, trust: 10, items: [], use: [], up: {}, gifts: [], heard: [], news: [], log: [], notes: [], flags: {}, back: [], used: [], n: 1, line: [], looks: 0, count: {home: 0, wrong: 0, fooled: 0, caught: 0, lent: 0, sold: 0, clean: 0}, twist: 'plain', oops: 0, sound: S ? S.sound : true};
  add({k: 'key', c: 0, mark: 'seven', state: '', place: 'the sea wall', day: -1, orphan: true, hut: true});
  add({day: -1, orphan: true, k: 'slate'}); add({day: 0, comes: 1});
  startDay(); return S;
}
function add(o = {}) {
  const free = [...Array(HOLES).keys()].filter(h => !S.items.some(i => i.hole === h));
  if (!free.length) return null;
  let k = o.k;
  if (!k) { const w = KINDS.filter(x => x !== 'key'), few = w.filter(x => S.items.filter(i => i.k === x).length < 2); k = pick(few.length ? few : w); if (chance(.4) && S.day > 1) k = pick(S.items.filter(i => !i.hut).map(i => i.k).concat(k)); }
  const taken = S.items.filter(i => i.k === k), marks = Object.keys(MARKS).filter(m => !taken.some(i => i.mark === m)), cols = [0, 1, 2];
  const it = {id: S.n++, k, c: pick(cols), mark: pick(marks), state: pick(TYPES[k].states), place: pick(PLACES), day: S.day, hole: free[0], saw: {mark: false, state: false}, ...o};
  it.k = k;
  if (it.orphan === undefined) it.orphan = !o.comes && !o.who && chance(.36);
  if (!it.orphan && !it.comes) it.comes = S.day + pick([0, 0, 1, 1, 2]);
  S.items.push(it); return it;
}
const drop = i => { S.items = S.items.filter(x => x !== i); S.use = S.use.filter(x => x !== i.id); };
function name() { let left = NAMES.filter(n => !S.used.includes(n)); if (!left.length) { S.used = []; left = NAMES; } const n = pick(left); S.used.push(n); return n; }

// ---- who comes to the window
const TELLS = ['mark', 'colour', 'place', 'state'];
function facts(i) { return {colour: COLOURS[i.k][i.c], mark: i.mark, place: i.place, state: i.state}; }
function guest(kind, o) { return {kind, name: '', look: null, k: '', f: {}, item: 0, asked: [], q: 3, vague: '', tongue: -1, lines: [], again: false, ...o}; }
function owner(i, o = {}) {
  const f = facts(i); let vague = '';
  if (S.day + S.week > 2 && chance(.33) && !o.who) { vague = pick(['colour', 'place']); f[vague] = vague === 'colour' ? pick(COLOURS[i.k].filter(c => c !== f.colour)) : pick(PLACES.filter(p => p !== f.place)); }
  return guest('owner', {name: i.who || name(), look: i.look || anyLook(), k: i.k, f, item: i.id, vague, forgot: i.who ? [] : forgets(), shy: chance(.3), say: i.say || pick(TYPES[i.k].lost), ...o});
}
// Honest people forget too, though never everything only they could know.
const forgets = () => { const r = rnd(); return S.day + S.week < 4 ? [] : r < .3 ? ['mark'] : r < .5 ? ['state'] : []; };
function mistaken() {
  const near = onShelf().filter(i => !i.hut && !i.say && i.k !== 'key'), i = near.length && chance(.75) ? pick(near) : null, k = i ? i.k : pick(KINDS), same = S.items.filter(x => x.k === k);
  const f = {colour: i && chance(.55) ? COLOURS[k][i.c] : pick(COLOURS[k]), place: i && chance(.4) ? i.place : pick(PLACES), mark: pick(Object.keys(MARKS).filter(m => !same.some(x => x.mark === m))), state: pick(TYPES[k].states.filter(s => !same.some(x => x.state === s)).concat(same.length > 2 ? TYPES[k].states : []))};
  return guest('mistaken', {name: name(), look: anyLook(), k, f, forgot: forgets(), shy: chance(.3), say: pick(TYPES[k].lost)});
}
function chancer(vic) {
  const near = onShelf().filter(i => !i.hut && i.k !== 'key' && !i.say && i.who !== 'Vic'); if (!near.length) return mistaken();
  // They can read the colour and the place off anything in the window. The back, and what it does when you try it, they can't.
  const i = pick(near), f = facts(i); f.mark = pick(Object.keys(MARKS).filter(m => m !== i.mark)); f.state = pick(TYPES[i.k].states.filter(s => s !== i.state));
  const r = rnd(), forgot = r < .3 ? ['mark'] : r < .5 ? ['state'] : r < .6 ? ['mark', 'state'] : [];
  if (S.week > 1 && chance(.3)) f.mark = i.mark; // by now some of them have had a good look at the back
  return guest('chancer', {name: vic ? 'Vic' : name(), look: vic ? {...VIC, coat: pick(COATS), hat: pick(['', 'cap', 'beanie', 'brim']), hatc: pick(COATS), scarf: pick(['', ...COATS])} : anyLook(), k: i.k, f, forgot, target: i.id, say: pick(TYPES[i.k].lost)});
}
const wisher = n => guest('wish', {name: n, look: person(n).look, say: person(n).say, q: 0});
const tale = (id, o) => guest('tale', {id, q: 0, ...o});

const noted = () => S.items.some(x => x.note && x.saw.state);
const TALES = {
  grey: {say: 'I’m told an oak box came in. One line of light on the front. I’ll give you fifteen for it.',
    who: () => ['Someone in a grey coat', GREY],
    opts: () => [!S.flags.askedGrey && ['Ask what they want it for', () => { S.flags.askedGrey = 1; return ['What everyone wants. It’s been in somebody’s hall for years. It’s heard everything.']; }], ['Sell it for 15', () => { const i = S.items.find(x => x.say && x.k === 'box'); if (i) drop(i); S.flags.soldBox = i ? i.id : 1; S.coins += 15; S.trust -= 4; S.count.sold++; log('You sold a box to someone in a grey coat.'); return ['Pleasure. You won’t remember my name. I didn’t say it.', 1]; }], ['Say nothing like that has come in', () => { S.flags.greyNo = 1; S.trust += 2; log('Someone in a grey coat wanted a box. You said you hadn’t seen one.'); return ['Hm. People get so attached to them.', 1]; }]].filter(Boolean)},
  gone: {say: 'It’s a box, in oak, with one line of light. My two say good night to it. You had it on Tuesday, somebody saw it here.',
    who: () => ['Celia', {coat: '#7d3a34', hair: '#3b2417', skin: '#c08a63', hair2: 'long', h: 0}],
    opts: () => [['Tell the truth. You sold it.', () => { S.trust -= 1; S.flags.toldCelia = 1; log('You told Celia what happened to the box.'); return ['Thank you for saying. I’ll have to think what to tell them at bedtime.', 1]; }], ['Say it never came in', () => { S.trust -= 3; S.flags.liedCelia = 1; log('You told Celia the box never came in.'); return ['But somebody saw it. Never mind. Never mind.', 1]; }], S.coins >= 15 && ['Give Celia the 15', () => { S.coins -= 15; S.trust += 2; S.flags.paidCelia = 1; log('You gave Celia the fifteen.'); return ['It isn’t about the money. But I’ll buy them a night light. Thank you.', 1]; }]].filter(Boolean)},
  umbrella: {say: 'There’s a blue umbrella on my last bus every Tuesday. Same seat, always. Nobody forgets a thing that regularly. Was there anything with it?',
    who: () => ['Noor', person('Noor').look],
    opts: () => [!noted() ? ['Take a proper look at the umbrella', () => { const i = S.items.find(x => x.note); if (i) i.saw.state = true; return i ? ['You open it a hand’s width. A note falls out of the folds: “For whoever drives the last bus. You always wait for me.”'] : ['It isn’t on the shelf any more.', 1]; }] : ['“There’s a note in the folds. It’s for you.”', () => { S.flags.noor = 1; S.trust += 1; const i = S.items.find(x => x.note); if (i) drop(i); log('You gave Noor the note that was in the umbrella.'); return ['I always wait for one person. Oh. Oh, it’s Pim.', 1]; }], ['“People forget things.”', () => { S.flags.noorNo = 1; return ['I suppose they do. Every Tuesday.', 1]; }]]},
  ada: {say: 'My gran’s here until tomorrow. I can say “thank you” to her and I can say “soup”. Can I have the two stones? Just for tonight?',
    who: () => ['Ada', person('Ada').look],
    opts: () => [['Lend them for the night', () => { S.flags.adaYes = 1; const i = S.items.find(x => x.say && x.k === 'buds'); if (i) { i.out = S.day + 1; S.use = S.use.filter(x => x !== i.id); } S.count.lent++; S.trust += 1; log('You let Ada take the two stones home for one night.'); return ['I’ll bring them back before school. Before breakfast. Before I wake up.', 1]; }], ['“They belong to somebody, Ada.”', () => { S.flags.adaNo = 1; log('You told Ada the stones belonged to somebody.'); return ['I know. That’s all right. We’ve got soup.', 1]; }]]},
  two: {say: '“It’s mine. I paid for it.” “Every word on it is mine.” They’re both holding on to the counter, and they’re not looking at each other.',
    who: () => ['Emeka and Runa', {...{coat: '#2f5a5c', hair: '#17110e', skin: '#5c3827', h: .06}, pair: {coat: '#9a5a3a', hair: '#d7b06a', skin: '#f0cdb0', hair2: 'long', h: -.02}}],
    opts: () => { const i = S.items.find(x => x.duo), end = (f, t, l, d) => () => { S.flags[f] = 1; if (i) drop(i); S.trust += d; S.coins += 3; S.count.home++; log(l); return [t, 1]; };
      return [['Give it to Emeka, who paid', end('emeka', 'Runa looks at it for a moment and then goes out without the door making a sound.', 'You gave the writing page to Emeka.', 0)], ['Give it to Runa, who wrote', end('runa', 'Emeka says, “That’s fair, actually,” to nobody.', 'You gave the writing page to Runa.', 0)], i && i.saw.state && ['“There’s a map on the next page. It has both your names on it.”', end('both', 'Neither of them says anything. Then Runa says, “We never did go.” They leave with one page and two hands on it.', 'Emeka and Runa left with one page between them.', 3)]].filter(Boolean); }},
  found: {say: 'I found this under the pier. It’s an envelope with thirty coins in it. There’s no name. My dad says finders keepers. I said I’d ask you.',
    who: () => ['A boy with wet shoes', {coat: '#2f6b62', hair: '#3b2417', skin: '#c08a63', hat: '', h: -.2}],
    opts: () => [!S.flags.askedBoy && ['Ask if there was anything else in it', () => { S.flags.askedBoy = 1; return ['A receipt. For mending a watch. I didn’t think that counted as a name.']; }], S.flags.askedBoy && ['“It does count. The mender will know whose it is.”', () => { S.flags.found = 1; S.trust += 2; S.count.home++; log('You and a boy with wet shoes found out whose envelope it was.'); return ['So I sort of solved it. Can I tell people I solved it?', 1]; }], ['Keep it safe, and give him five for his honesty', () => { S.flags.found = 1; S.coins = Math.max(0, S.coins - 5); S.trust += 1; log('You paid a boy five coins for being honest.'); return ['Five! Dad’s going to be so annoyed.', 1]; }], ['“Your dad’s right. Put it in the jar.”', () => { S.flags.found = -1; S.coins += 30; S.trust -= 3; S.count.sold++; log('You kept thirty coins that somebody had lost.'); return ['Oh. All right. I thought you’d say the other thing.', 1]; }]].filter(Boolean)},
  twins: {say: '“We only had one between us.” “We’ve stopped speaking.” “So whoever has the reading page has won.” “I’d know my half anywhere.”',
    who: () => ['Two sisters', {coat: '#7d3a34', hair: '#1b1512', skin: '#a06a45', hair2: 'long', h: .02, pair: {coat: '#3c4a63', hair: '#1b1512', skin: '#a06a45', hair2: 'bun', h: 0}}],
    opts: () => [['“What does your half say?”', () => { S.flags.twins = 1; S.trust += 2; S.count.home++; log('Two sisters turned out to be reading the same page.'); return ['“Page 88.” “Page 88.” They look at each other for the first time. “You got to the bit with the horse,” says one. “I didn’t want to read it without you.”', 1]; }], ['“Come back when you’ve agreed.”', () => { S.flags.twins = -1; return ['They leave by the same door, one at a time.', 1]; }]]},
  proof: {say: 'I run the window in the next town. Everyone says you never get it wrong. How do you do it? I just look them in the eye.',
    who: () => ['A visitor with a notebook', {coat: '#5b4760', hair: '#d7d1c7', skin: '#dcb08c', specs: 1, h: .03}],
    opts: () => [['“Ask what only the owner could know.”', () => { S.flags.taught = 1; S.trust += 2; log('You told the next town how you do it.'); return ['Not what they look like. What they know. I’ve been doing it backwards for nine years.', 1]; }], ['“You can always tell.”', () => { S.flags.taught = -1; log('You told the next town you can always tell.'); return ['Can you? I can’t. Well. I’ll look harder.', 1]; }]]},
  offer: {say: 'Last day. They’ll close a little window like this one, you know. I’ll take the whole shelf off your hands. Forty, for everything on it.',
    who: () => ['The grey coat again', GREY],
    opts: () => [['Take the 40', () => { S.coins += 40; S.trust -= 8; S.flags.soldAll = 1; S.items = S.items.filter(i => i.out); S.use = []; S.count.sold += 5; log('You sold the whole shelf.'); return ['Good. Somebody will come for it all on Monday. You needn’t be here.', 1]; }], ['“They aren’t mine to sell.”', () => { S.trust += 2; S.flags.refused = 1; log('You didn’t sell the shelf.'); return ['No. That does seem to be the general feeling.', 1]; }]]}
};
const taleGuest = id => { const [n, look] = TALES[id].who(); return tale(id, {name: n, look, say: TALES[id].say}); };

// ---- a day
function startDay() {
  S.day++; S.phase = 'morning'; S.oops = 0; S.made = 0; S.fail = []; S.line = []; S.news = S.news || [];
  if (S.day > 7) { S.phase = 'end'; return; }
  const one = S.week === 1, d = S.day;
  S.twist = one ? ['plain', 'plain', 'rain', 'plain', 'ships', 'market', 'plain'][d - 1] : d === 6 ? 'market' : pick(Object.keys(TWISTS).filter(t => t !== 'market' && t !== S.twist));
  for (const i of S.items) if (i.out && i.out <= d) { delete i.out; if (i.outTo) news(`${i.outTo} brought back the ${TYPES[i.k].short}, and didn’t want to.`); delete i.outTo; }
  const fresh = [];
  if (one) {
    if (d === 2) { fresh.push(add({k: 'box', c: 0, who: 'Celia', look: {coat: '#7d3a34', hair: '#3b2417', skin: '#c08a63', hair2: 'long', h: 0}, comes: 4, orphan: false, state: 'the children’s bedtime story', say: 'It lives in our hall cupboard. My two say good night to it. They’ve been saying good night to the cupboard.'}), add({k: 'umbrella', c: 0, note: 1, place: 'the number 9 bus', orphan: true, comes: 0})); }
    if (d === 4) fresh.push(add({k: 'buds', who: 'Lia', comes: 6, orphan: false, say: 'My grandmother and I wear one each. We talked at a wedding until they stacked the chairs around us.'}));
    if (d === 5) fresh.push(add({k: 'slate', c: 1, duo: 1, orphan: true, state: 'a map', say: 'x'}));
    if (d === 7) fresh.push(add({who: 'Vic', look: {...VIC, coat: '#4d5b40'}, comes: 7, orphan: false, k: pick(['reader', 'ring', 'shell']), say: 'I know. It’s me. But this one is mine. I actually lost something, and there’s nobody I can tell who’d believe it.'}));
  }
  while (fresh.length < (d === 1 && one ? 2 : S.twist === 'crowd' ? 4 : one && d % 2 ? 2 : 3)) fresh.push(add(d === 1 && one && fresh.length === 0 ? {comes: 1} : {}));
  const lost = fresh.filter(x => !x).length;
  if (lost) { S.coins += lost * 2; news(`The shelf is full. ${lost === 1 ? 'One thing' : lost + ' things'} had to go straight to the market.`); }
  if (helps('box')) for (const i of fresh) if (i && i.state) i.saw[pick(['mark', 'state'])] = true;
  S.fresh = fresh.filter(Boolean).map(i => i.id); S.looks = looksADay();
}
function open() {
  const one = S.week === 1, d = S.day, q = [];
  for (const g of S.back) { g.q = Math.max(1, askable()); q.push(g); } S.back = [];
  for (const i of S.items) if (!i.orphan && i.comes === d) q.push(owner(i));
  const tales = one ? ({2: ['grey'], 3: ['umbrella'], 4: S.flags.soldBox ? ['gone'] : [], 5: ['ada'], 6: ['two'], 7: ['offer']}[d] || []) : S.week === 2 ? ({2: ['found'], 4: ['twins'], 6: ['proof']}[d] || []) : [];
  const wish = one ? ({1: ['Bea'], 2: ['Theo'], 3: ['Ada'], 4: ['Mr Okafor', 'Sol'], 5: ['Rui'], 6: ['Dev', 'Ines'], 7: ['Pim']}[d] || []) : [pick(TOWN.filter(p => !has(p.n) && p.wish !== 'key').map(p => p.n).concat(''))].filter(Boolean);
  const total = one ? [3, 4, 5, 5, 5, 5, 5][d - 1] : (S.twist === 'crowd' ? 7 : 5) + (S.week > 3 ? 1 : 0);
  if (one && d === 3) q.push(chancer(true)); const liars = one ? [0, 0, 1, 1, 2, 2, 2][d - 1] : 2; for (let n = 0; n < liars + (S.trust < 6 ? 1 : 0); n++) q.push(chancer(chance(.25)));
  while (q.length + tales.length + wish.length < total) q.push(d + S.week > 3 && chance(.3) ? chancer(false) : mistaken());
  for (let i = q.length - 1; i > 0; i--) { const n = Math.floor(rnd() * (i + 1)); [q[i], q[n]] = [q[n], q[i]]; }
  if (one && d === 1) q.sort((a, b) => (a.kind === 'mistaken') - (b.kind === 'mistaken'));
  for (const n of wish) q.splice(1 + Math.floor(rnd() * q.length), 0, wisher(n));
  for (const t of tales) t === 'offer' ? q.push(taleGuest(t)) : q.splice(Math.min(q.length, 2), 0, taleGuest(t));
  const ships = S.twist === 'ships' ? .5 : d + S.week > 4 ? .12 : 0;
  for (const g of q) { if (['owner', 'mistaken', 'chancer'].includes(g.kind)) { if (g.q !== 1 || !g.again) g.q = askable(); if (g.name !== 'Vic' && !lookSay(g) && chance(ships)) g.tongue = Math.floor(rnd() * TONGUES.length); } }
  S.line = q; S.phase = 'day'; greet();
}
const lookSay = g => { const i = lookFor(g.item); return i && i.say; };
const askable = () => 2 + (S.up.kettle ? 1 : 0) + (helps('reader') ? 1 : 0);
const has = n => S.gifts.some(g => g.n === n && g.k === person(n).wish);
const now = () => S.phase === 'day' ? S.line[0] : null;
const lost = g => g.tongue >= 0 && !helps('buds');
function greet() {
  const g = now(); if (!g) return;
  g.lines = [{me: 0, t: lost(g) ? TONGUES[g.tongue].hi : (g.again ? 'It’s me again. ' : '') + g.say}];
  if (g.kind === 'wish' && !S.heard.includes(g.name)) S.heard.push(g.name);
  if (helps('book') && g.q && !lost(g)) { const k = pick(['colour', 'place', 'mark', 'state']); g.asked.push(k); g.lines.push({me: 0, t: answer(g, k)}); }
}
// The same words whether they've forgotten or never knew. That's the difficulty.
const BLANK = {mark: ['I couldn’t tell you. I’ve never really looked at the back.', 'There might be. I’d have to see it.', 'Marks? You’ve got me there.'], state: ['I don’t remember. It’s been a week.', 'I couldn’t say. I wasn’t paying attention.', 'It’s gone. Ask me something else.']};
function answer(g, k) {
  const v = g.f[k], shaky = g.vague === k; if ((g.forgot || []).includes(k)) return BLANK[k][(g.name.length + g.k.length) % BLANK[k].length];
  if (k === 'colour') return shaky ? `${cap(v)}, I think. I’m bad with colours.` : `It’s ${v}.`;
  if (k === 'place') return shaky ? `I think I had it ${at(v)}. I’ve been everywhere this week.` : `I had it last ${at(v)}.`;
  if (k === 'mark') return MARKSAY[v] || 'It has a mark on it.';
  return v ? TYPES[g.k].stateSay(v) : 'I couldn’t tell you.';
}
const QUESTIONS = {colour: 'What colour is it?', mark: 'Any marks on it?', place: 'Where did you last have it?', state: ''};
function ask(k) {
  const g = now(); if (!g || g.q < 1 || g.asked.includes(k) || g.done) return false;
  g.q--; g.lines.push({me: 1, t: k === 'state' ? TYPES[g.k].stateQ : QUESTIONS[k]});
  if (lost(g) && k !== 'colour') { g.lines.push({me: 0, t: TONGUES[g.tongue].no}); g.dumb = (g.dumb || []).concat(k); return true; }
  g.asked.push(k); g.lines.push({me: 0, t: lost(g) ? `They look round the room and point at something ${g.f.colour}.` : answer(g, k)}); return true;
}
const nervous = g => g && !!g.k && (g.kind === 'chancer' || g.shy) && helps('ring');
// Could this thing be theirs, going by what they've said and what you know?
function fits(i, g) {
  if (!g || !g.k || lost(g) && !g.asked.length) return true;
  if (!lost(g) && i.k !== g.k) return false;
  for (const k of g.asked) { if (k === 'colour' && COLOURS[i.k][i.c] !== g.f.colour && g.vague !== k) return false; if (k === 'place' && i.place !== g.f.place && g.vague !== k) return false; if ((g.forgot || []).includes(k)) continue; if (k === 'mark' && i.saw.mark && i.mark !== g.f.mark) return false; if (k === 'state' && i.saw.state && i.state !== g.f.state) return false; }
  return true;
}
const needsPower = i => ['reader', 'ring', 'slate', 'buds', 'glasses', 'box'].includes(i.k);
function canLook(i, what) {
  if (i.saw[what] || i.out) return false; if (what === 'state' && (!i.state || S.twist === 'dark' && needsPower(i))) return false;
  if (S.phase === 'morning') return S.looks > 0; const g = now(); return S.phase === 'day' && (!g || g.done || !g.k || g.q > 0);
}
function look(i, what) {
  if (!canLook(i, what)) return false;
  if (S.phase === 'morning') S.looks--; else { const g = now(); if (g && !g.done && g.k) g.q--; }
  i.saw[what] = true; if (S.up.glass) { i.saw.mark = true; if (i.state && !(S.twist === 'dark' && needsPower(i))) i.saw.state = true; } return true;
}
function hurt(n) { if (S.twist === 'check') n *= 2; S.oops++; if (S.oops === 1 && helps('shell')) return 0; S.trust = Math.max(0, S.trust - n); return n; }
const done = (g, t, mood) => { g.lines.push({me: 0, t}); g.done = mood || 'ok'; };
function give(i) {
  const g = now(); if (!g || g.done || i.out) return;
  g.lines.push({me: 1, t: `“Is it this one?”`});
  if (g.kind === 'tale') { done(g, 'That isn’t what they came for.'); g.done = ''; return; }
  if (g.kind === 'wish') {
    const p = person(g.name);
    if (i.k !== p.wish || p.wish === 'key' && !i.hut) { g.lines.push({me: 0, t: i.k === 'key' ? 'I’ve a drawer full of keys, thank you. None of them do anything either.' : `It’s kind of you. What would I do with a ${TYPES[i.k].short}?`}); return; }
    return hand(i, p, nights(i) >= NIGHTS);
  }
  if (i.id === g.item) {
    const tip = (g.q > 0 ? 1 : 0) + (S.trust >= 16 ? 1 : 0) + (S.twist === 'rain' && helps('umbrella') ? 2 : 0), pay = 3 + tip; const used = S.use.includes(i.id);
    S.coins += pay; S.made += pay; S.trust += 1; S.count.home++; drop(i);
    done(g, (used ? 'You were using it! ' : '') + (S.flags.adaYes && i.say && i.k === 'buds' ? 'That’s them! There’s jam on one. Why is there jam? ' : '') + pick(THANKS), 'happy'); g.pay = pay;
    log(`${g.name} got the ${TYPES[i.k].short} back.`); if (g.name === 'Vic') S.flags.vic = 1; else if (chance(.6)) S.after = (S.after || []).concat(pick(AFTER[i.k]).replaceAll('{n}', g.name)); return;
  }
  if (g.kind === 'chancer') {
    drop(i); const c = hurt(4); S.count.fooled++; done(g, i.k === g.k ? 'That’s the one! Lovely. Lovely. Bye.' : 'Yes. That. That’s also mine. Bye.', 'gone');
    S.fail.push(`${g.name} walked off with a ${TYPES[i.k].short} that belonged to somebody else. ${telling(g, i)}${c ? '' : ' The town let you off.'}`); log(`${g.name} talked you out of a ${TYPES[i.k].short}.`);
    if (!i.orphan) S.ghost = (S.ghost || []).concat({k: i.k, d: S.day}); return;
  }
  hurt(1); S.count.wrong++; g.q = Math.max(0, g.q - 1); g.lines.push({me: 0, t: pick(NOTMINE)});
  if (g.tries = (g.tries || 0) + 1, g.tries > 1) { done(g, 'I’ll leave it, thank you.', 'sad'); S.fail.push(`${g.name} left after you held up two wrong things.`); }
}
function hand(i, p, keeps) {
  const g = now(), live = g && g.name === p.n;
  if (keeps) {
    drop(i); S.gifts.push({n: p.n, k: i.k}); S.trust += 2; S.count.given = (S.count.given || 0) + 1; log(`You gave ${p.n} the ${TYPES[i.k].short}. Nobody had come for it.`);
    if (p.wish === 'key') { S.flags.hut = 1; if (live) done(g, 'A seven, and a wave. I painted that wave. Where did you get this?', 'happy'); S.after = (S.after || []).concat('Mr Okafor opened the seventh hut. It’s dry inside, and it has shelves on every wall.'); return; }
    if (live) done(g, 'For me? To keep?', 'happy'); S.after = (S.after || []).concat(p.then); S.perk = p.n;
  } else {
    i.out = S.day + 2; i.outTo = p.n; S.use = S.use.filter(x => x !== i.id); S.coins += 1; S.made += 1; S.count.lent++; S.trust += 1; log(`You lent ${p.n} a ${TYPES[i.k].short}.`);
    if (live) done(g, 'Two nights. I’ll look after it, and I’ll bring it back.', 'happy');
  }
}
// What gave them away, said afterwards, so the next one is easier to spot.
function telling(g, i, right) {
  const A = g.asked, T = TYPES[i.k], wrong = k => A.includes(k) && !g.forgot.includes(k), open_ = A.filter(k => k === 'colour' || k === 'place');
  if (wrong('mark') && i.mark) return `They said it had ${MARKS[g.f.mark]}. It has ${i.mark === 'seven' ? 'a seven and a wave' : MARKS[i.mark]}.`;
  if (wrong('state') && i.state) return `You asked “${T.stateQ}” They said ${g.f.state}. It’s ${i.state}.`;
  if (A.includes('mark') || A.includes('state')) return 'They didn’t know the one thing only its owner would.';
  if (open_.length) return right ? 'All they knew was what anyone could read from the street.' : 'They only knew what anyone could read from the street.';
  return right ? '' : 'You didn’t ask them anything.';
}
function refuse() {
  const g = now(); if (!g || g.done) return; const i = lookFor(g.item);
  if (g.kind === 'wish') { g.lines.push({me: 1, t: 'I’ll keep an eye out.'}); return done(g, pick(['That’s all I ask.', 'You know where I am.', 'Thanks. No hurry. Some hurry.'])); }
  g.lines.push({me: 1, t: 'I’m sorry. It isn’t here.'});
  if (g.kind === 'chancer') { S.trust += 1; S.count.caught++; S.coins += 1; S.made += 1; g.pay = 1; g.told = lookFor(g.target) ? telling(g, lookFor(g.target), true) : ''; return done(g, pick(['Worth a try.', 'Ah. Well. Different window, then.', 'You’re good at this. I hate it.']), 'caught'); }
  if (g.kind === 'mistaken') { S.coins += 1; S.made += 1; g.pay = 1; return done(g, 'I thought as much. Thanks for looking properly.'); }
  if (!i) return done(g, 'Oh. I was so sure.', 'sad');
  hurt(2); S.fail.push(i.out ? `${g.name}’s ${TYPES[i.k].short} was yours to give back. You’d lent it out.` : `${g.name}’s ${TYPES[i.k].short} was in number ${PLATES[i.hole]} the whole time.`); done(g, 'Oh. Thank you for looking.', 'sad'); if (!g.again) S.back.push({...g, again: true, done: '', asked: [], lines: [], dumb: []}); else i.orphan = true;
}
const PLATES = [14, 3, 9, 17, 11, 25, 22, 6, 1, 30];
function later() {
  const g = now(); if (!g || g.done || g.again || !g.k) return false;
  g.lines.push({me: 1, t: 'Can you come back tomorrow?'}); if (g.kind !== 'chancer') S.trust = Math.max(0, S.trust - 1); done(g, g.kind === 'chancer' ? 'Tomorrow. Yes. Definitely.' : 'All right. Tomorrow.');
  if (g.kind !== 'chancer' || chance(.4)) S.back.push({...g, again: true, done: '', asked: [], lines: [], dumb: [], q: 3}); return true;
}
function choose(n) {
  const g = now(); if (!g || g.done || g.kind !== 'tale') return; const o = TALES[g.id].opts()[n]; g.lines.push({me: 1, t: o[0]}); const [t, end] = o[1](); if (end) done(g, t); else g.lines.push({me: 0, t});
}
function nextGuest() { if (!now() || !now().done) return; S.line.shift(); S.fresh = []; if (S.line.length) greet(); else evening(); }
function evening() {
  S.phase = 'evening'; const clean = !S.fail.length && !S.oops, bonus = clean ? (S.twist === 'check' ? 6 : 3) : 0; if (clean) S.count.clean++;
  S.bill = {made: S.made, bonus, rent: rent()}; S.coins += bonus - rent(); if (S.coins < 0) { S.bill.short = -S.coins; S.trust = Math.max(0, S.trust - 1); S.coins = 0; }
}
const rent = () => 3 + Math.ceil(S.day / 2) + (S.week - 1) * 2;
const price = () => S.twist === 'market' ? 8 : 4;
function sell(i) { drop(i); S.coins += price(); S.count.sold++; log(`Nobody came for a ${TYPES[i.k].short}. It went to the market.`); }
function buy(k) { if (S.up[k] || S.coins < UPGRADES[k].c) return false; S.coins -= UPGRADES[k].c; S.up[k] = 1; return true; }
function use(i) { if (S.use.includes(i.id)) S.use = S.use.filter(x => x !== i.id); else { S.use.push(i.id); if (S.use.length > room()) S.use.shift(); } }
function sleep() {
  S.news = []; for (const g of S.ghost || []) if (g.d === S.day) news(`Somebody has been asking all over town about a ${TYPES[g.k].short}. You know where it went.`);
  if (S.flags.noor === 1 && S.day >= 5) { S.flags.noor = 2; news('Two people were seen walking off the last bus under one blue umbrella. It wasn’t raining.'); }
  if (S.flags.adaYes === 1) { S.flags.adaYes = 2; news('Ada and her gran talked until two in the morning. The stones came back before breakfast, with a drawing of you.'); } else if (S.flags.adaNo === 1) { S.flags.adaNo = 2; news('Ada’s gran went home on the early train. They held hands on the platform and said “soup”.'); }
  if (S.flags.found === 1) { S.flags.found = 2; news('The boy who found the watch money came back with his whole class. They want to know what else people have handed in.'); } if (S.flags.found === -1) { S.flags.found = -2; news('The boy hasn’t handed anything in since. He walks on the other side of the road.'); }
  if (S.flags.twins === 1) { S.flags.twins = 2; news('The two sisters were on the pier, sharing one coat, reading out loud.'); }
  for (const t of (S.after || []).slice(0, 3)) news(t); S.after = (S.after || []).slice(3); S.ghost = []; S.perk = '';
  startDay();
}
function nextWeek() { S.week++; S.day = 0; S.flags = {hut: S.flags.hut}; S.back = []; S.used = []; S.coins = Math.max(S.coins, 6); S.count = {home: 0, wrong: 0, fooled: 0, caught: 0, lent: 0, sold: 0, clean: 0}; for (const i of S.items) { i.day -= 7; if (!i.orphan) i.comes = 1; delete i.out; delete i.outTo; } S.news = []; startDay(); }
// ---- how it all turned out
function verdict() {
  const c = S.count, f = S.flags;
  if (f.soldAll) return ['The empty shelf', 'On Monday a van came. You weren’t there. The cubbyholes are still on the wall, and people still look into them as they go past.'];
  if (f.hut && S.gifts.length >= 5) return ['The seventh hut', 'Everything nobody came for has moved into the hut on the sea wall. You don’t buy anything there. You borrow it, and you bring it back with a story.'];
  if (c.fooled >= 4 && c.fooled * 2 > c.caught) return ['The generous window', 'Word got round that you’d hand anything to anyone. It was terrible for the shelf. The queue was enormous.'];
  if (S.gifts.length >= 4) return ['The town that kept things going', 'You gave away what nobody came for, to the people it suited. It’s hard to walk down the street now without somebody waving.'];
  if (c.fooled === 0 && c.wrong <= 1) return ['The honest window', 'Not one thing went home with the wrong person. The council sent a letter about it. It’s framed, a bit crooked.'];
  if (c.sold >= 6) return ['The shop that wasn’t a shop', 'You did well at the market. The shelf was tidy, and the lamp was never short of oil. Fewer people stop to talk.'];
  if (S.trust >= 26) return ['The window everyone knows', 'People come by when they haven’t lost anything. They lean on the counter and tell you what they would describe, if they had.'];
  return ['The found shelf', 'Things came in and things went home. It’s quieter work than it sounds, and you were good at it.'];
}
function ending() {
  const out = [], f = S.flags;
  for (const g of S.gifts) { const p = person(g.n); if (p && p.year) out.push([g.k, p.year]); }
  if (f.noor) out.push(['umbrella', 'Noor waits at the last stop on Tuesdays. So does Pim, who has never once taken the bus anywhere.']);
  if (f.adaYes) out.push(['buds', 'Ada writes to her gran every week. She has moved on from soup.']); if (f.adaNo) out.push(['buds', 'Ada is learning her gran’s language the slow way, one word a day. Yesterday’s was “stubborn”.']);
  if (f.both) out.push(['slate', 'Emeka and Runa sent a postcard from the place on the map. Both of them signed it, on top of each other.']); if (f.emeka) out.push(['slate', 'Emeka hasn’t rubbed anything out. Some evenings he reads it.']); if (f.runa) out.push(['slate', 'Runa filled the last page and left it on Emeka’s step. It’s a map.']);
  if (f.soldBox) out.push(['box', f.toldCelia || f.paidCelia ? 'Celia’s two say good night to a night light now. They aren’t fooled.' : 'Somewhere, somebody in a grey coat knows exactly how Celia’s children say good night.']); else if (f.greyNo) out.push(['box', 'Nobody ever found out what the box had heard. That’s what the box is for.']);
  if (f.vic) out.push(['ring', 'Vic came back on Wednesday with a cake. It may even have been Vic’s cake.']);
  if (f.taught === 1) out.push(['glasses', 'The window in the next town has a card on the wall. It says: ask what only the owner could know.']); if (f.taught === -1) out.push(['glasses', 'The window in the next town has closed. Nearly everything had gone home with somebody nice.']);
  if (f.hut) out.push(['key', 'Mr Okafor has twelve open doors. The seventh has a queue.']);
  return out;
}
if (typeof module !== 'undefined') module.exports = {telling, get S() { return S; }, set S(v) { S = v; }, newGame, open, ask, give, refuse, later, choose, nextGuest, look, canLook, sleep, sell, buy, hand, use, nights, onShelf, fits, now, nervous, helps, TALES, verdict, ending, nextWeek, lost, person, has, UPGRADES, NIGHTS, price};
