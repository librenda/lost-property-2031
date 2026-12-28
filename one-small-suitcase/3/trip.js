'use strict';
// The rules of a journey. No drawing in here, so a script can play it as well as a person.
// ---- the things. w,h: squares they fill in a picture. home: the bag they live in.
const THINGS = {
  phone: {n: 'phone', w: 1, h: 2, home: 'me', t: 'Everything you booked is on it.', gone: 'You find a desk, a queue and a person who can print things.'},
  passport: {n: 'passport', w: 1, h: 2, home: 'me', t: 'The boarding pass is tucked inside.', gone: 'You sit down on the floor and start phoning people.'},
  wallet: {n: 'cards', w: 1, h: 1, many: 1, home: 'me', t: 'All of them, in the only wallet you own.', gone: 'You talk a stranger into paying, and write down their address.'},
  keys: {n: 'keys', w: 1, h: 1, many: 1, home: 'me', t: 'The green tag hums if you walk off without them. It’s a quiet hum.', gone: 'You sit on the step and wait for someone with a spare.'},
  meds: {n: 'medicine', w: 1, h: 1, home: 'day', t: 'The tin lights up today’s, and goes dark once you’ve taken it.', gone: 'You go looking for a pharmacy that’s open.'},
  plug: {n: 'charger', w: 1, h: 1, home: 'day', t: 'And its cable, for once.', gone: 'You buy another one. That makes six.'},
  bank: {n: 'power bank', w: 1, h: 2, home: 'day', img: 'cell', t: 'A full spare charge for your phone.', gone: 'You stand beside a wall socket until it’s your turn.'},
  buds: {n: 'ear stones', w: 2, h: 1, many: 1, home: 'day', t: 'Two small stones. They hush a plane, and put a stranger’s words into yours.', gone: 'You hear all of it.'},
  glasses: {n: 'glasses', w: 3, h: 1, many: 1, home: 'day', t: 'They write what people are saying along the bottom of the lens.', gone: 'You ask a stranger to read it to you. Twice.'},
  snack: {n: 'snack', w: 1, h: 1, home: 'day', t: 'For before you’re too hungry to think.', gone: 'You queue for a sandwich with one leaf in it.'},
  bottle: {n: 'water bottle', w: 1, h: 3, home: 'day', t: 'The band glows when the water in it is safe to drink.', gone: 'You queue for water, and pay for it.'},
  change: {n: 'change of clothes', w: 2, h: 1, home: 'day', t: 'Shirt, underwear, socks, rolled up tight.', gone: 'You wash a shirt in the sink and wear it damp.'},
  brush: {n: 'toothbrush', w: 2, h: 1, home: 'day', t: 'And a very small tube of toothpaste.', gone: 'You go down to the front desk in your socks to ask.'},
  liquids: {n: 'small bottles', w: 2, h: 1, many: 1, home: 'day', t: 'Each one 100 ml or less, all in one clear bag.', gone: 'You go without, and your lips crack.'},
  sunbig: {n: 'big sunscreen', w: 1, h: 2, home: 'case', t: 'It says 200 ml on the front.', gone: 'You buy another, at beach prices.'},
  jam: {n: 'jam', w: 1, h: 1, home: 'case', t: 'A big jar of cherry. You promised.', gone: 'You hug her instead. She looks past you for the jam.'},
  shirts: {n: 'clothes', w: 3, h: 2, many: 1, home: 'case', t: 'For the rest of the trip.', gone: 'You go shopping in what you’re wearing.'},
  shoes: {n: 'other shoes', w: 2, h: 2, many: 1, home: 'case', t: 'One other pair is enough.', gone: 'You go in the ones you have on.'},
  present: {n: 'present', w: 2, h: 2, home: 'case', t: 'Already wrapped.', gone: 'You arrive with flowers from the station.'},
  book: {n: 'book', w: 2, h: 2, home: 'day', t: 'One book.', gone: 'You read the safety card. Eleven times.'}
};
const FOUR = ['phone', 'passport', 'wallet', 'keys'];
const BAGS = {me: {n: 'On you', holds: 4, w: 3, h: 2}, day: {n: 'Day bag', holds: 6, w: 4, h: 4}, case: {n: 'Suitcase', holds: 9, w: 5, h: 4}};
// ---- the places. Each has four spots where a thing can be put down.
// a: what you're told is coming. ask: you need a thing. then: you need the same thing again, later on. out: things that have to be put down.
const PLACES = {
  home: {n: 'Your kitchen', t: '05:50', spots: ['the table', 'the bathroom shelf', 'the stool', 'the shelf by the door'], call: 'The taxi is outside. It has started to hoot.', joy: 'You drink your coffee sitting down.', beats: [
    {a: 'a phone that charged overnight', s: 'Your phone is on the stool, still plugged in.', out: ['phone', 'plug'], at: 2, first: 1},
    {a: 'teeth', s: 'Teeth, before anything else.', ask: 'brush'},
    {a: 'breakfast', s: 'Breakfast, and today’s dose.', ask: 'meds'},
    {a: 'messages from the taxi', s: 'A message from the taxi. The print is tiny.', ask: 'glasses', then: 'Another message. The taxi is early, and so is the driver’s mood.'},
    {a: 'a bottle to fill', s: 'You fill the bottle while you remember.', ask: 'bottle'}]},
  security: {n: 'Security', t: '07:40', spots: ['the first tray', 'the second tray', 'the bench', 'the end of the belt'], call: 'The person behind you says “sorry” in a way that means “move”.', joy: 'You put your shoes back on sitting down, like a person.', beats: [
    {a: 'empty pockets', s: '“Everything out of your pockets, please.”', out: 'me', at: 0, first: 1},
    {a: 'your liquids', s: '“Any liquids?”', ask: 'liquids'},
    {a: 'someone checking names', s: '“Can I see that passport again?”', ask: 'passport'},
    {a: 'a look at anything with a battery', s: '“Is there a battery in this one?”', ask: 'bank'},
    {a: 'a question you can’t quite hear', s: 'They’ve said it twice now, and you still can’t hear it over the belt.', ask: 'glasses'}]},
  cafe: {n: 'The café by the gate', t: '09:10', spots: ['the table', 'the other chair', 'the windowsill', 'the floor by your feet'], call: 'They call your name. They say it almost right.', joy: 'A pastry, still warm, by the window.', beats: [
    {a: 'a coffee, and probably another', s: 'One coffee, please.', ask: 'wallet', then: 'It was a good coffee. You want another.'},
    {a: 'a low battery', s: 'Your phone is at 9%, so you leave it charging on the windowsill.', out: ['phone', 'bank'], at: 2},
    {a: 'a noisy table', s: 'The next table is having a birthday.', ask: 'buds'},
    {a: 'a small dose', s: 'The tin lights up. It’s time.', ask: 'meds'},
    {a: 'a menu in very small print', s: 'The menu goes on for four pages.', ask: 'glasses', then: 'Now there’s a dessert menu.'},
    {a: 'time to read', s: 'Your flight has moved back by half an hour.', ask: 'book'}]},
  plane: {n: 'Seat 14C', t: '10:30', spots: ['the fold-down table', 'the seat pocket', 'the empty seat', 'the floor in front'], call: 'The wheels touch down, and everyone stands up at once.', joy: 'You see the coast come up through the cloud.', beats: [
    {a: 'a form with two sides', s: 'There’s a form to fill in, and the print is tiny.', ask: 'glasses', then: 'The form has a back.'},
    {a: 'a neighbour who hums', s: 'The person beside you has started to hum.', ask: 'buds', then: 'You’d stopped to be polite. The humming has a second verse.'},
    {a: 'lunch, such as it is', s: 'Lunch turns out to be one biscuit.', ask: 'snack'},
    {a: 'a long wait on the runway', s: 'Forty minutes on the runway. Nobody says why.', ask: 'book', then: 'And now you have to know how it ends.'},
    {a: 'very dry air', s: 'The air is as dry as toast.', ask: 'liquids'},
    {a: 'a nap', s: 'You fold your glasses into the seat pocket and close your eyes for a minute.', out: ['glasses'], at: 1},
    {a: 'a dose at noon', s: 'The tin lights up. It’s noon somewhere.', ask: 'meds'}]},
  hotel: {n: 'Room 309', t: '21:15', spots: ['the bedside table', 'the bed', 'the desk', 'the bathroom shelf'], call: 'The phone in the room rings. Checkout was ten minutes ago.', joy: 'Ten minutes on the balcony, with nothing to do.', beats: [
    {a: 'a phone to charge', s: 'The only free socket is behind the bedside table.', out: ['phone', 'plug'], at: 0},
    {a: 'teeth, night and morning', s: 'Teeth, then bed.', ask: 'brush', then: 'Morning. Teeth again.'},
    {a: 'a dose at bedtime', s: 'The tin lights up on its own in the dark.', ask: 'meds'},
    {a: 'dinner', s: 'Dinner is in ten minutes, and you smell of travel.', ask: 'change'},
    {a: 'a chapter or two', s: 'You can’t sleep.', ask: 'book', then: 'You still can’t sleep.'},
    {a: 'wet streets', s: 'Your shoes are soaked through.', ask: 'shoes'},
    {a: 'a very bright morning', s: 'It is very, very bright out.', ask: 'sunbig'}]},
  train: {n: 'Carriage 6', t: '16:20', spots: ['the little table', 'the seat beside you', 'the rack above', 'the ledge by the window'], call: 'This is your stop. The doors are already open.', joy: 'A deer in a field looks straight at your carriage.', beats: [
    {a: 'someone checking tickets', s: '“Tickets, please.”', ask: 'phone'},
    {a: 'a trolley, there and back', s: 'The trolley comes past. It has tea.', ask: 'wallet', then: 'The trolley comes back. It has cake.'},
    {a: 'a loud phone call', s: 'Someone is describing their divorce to the whole carriage.', ask: 'buds', then: 'They’ve phoned someone else to tell it again.'},
    {a: 'a hungry hour', s: 'There’s an hour to go, and you’ve stopped being nice.', ask: 'snack'},
    {a: 'a delay', s: 'You’ve stopped in a field.', ask: 'book', then: 'You’re still in the field.'},
    {a: 'a low battery', s: 'Your phone is at 4%. The socket is by the window.', out: ['phone', 'plug'], at: 3}]}
};
// ---- the habits. You pick one after each journey, and it stays. plan: how to say it to yourself so that it sticks.
const HABITS = {
  turn: {n: 'Turn round at the door', d: 'Your first look in every place takes no time.', plan: 'When I stand up to leave, I turn round and look once.'},
  landing: {n: 'One landing spot', d: 'In every place, the first spot you use holds as many things as you like.', plan: 'When I put something down, it goes next to the last thing I put down.'},
  straight: {n: 'Straight back', d: 'The first thing you put back in a bag in each place takes no time.', plan: 'When I finish with something, it goes back before I pick up the next thing.'},
  pouch: {n: 'One pouch for the small things', d: 'The first thing you take out of a bag in each place takes no time.', plan: 'When I pack, wires and medicine go in the same bright pouch.'},
  photo: {n: 'A photo of the open bag', d: 'Looking in the wrong place takes no time.', plan: 'When I close a bag, I take a photo of it first.'},
  odd: {n: 'Something odd on the door handle', d: 'Once a journey, you go back for the first thing you left.', plan: 'When I put something down that I can’t lose, I hang a sock on the door handle.'},
  early: {n: 'Ten minutes earlier', d: 'One more minute in every place.', plan: 'When I set the alarm, I set it ten minutes earlier.'},
  pat: {n: 'Pat the four', d: 'You never leave without your phone, passport, cards or keys.', plan: 'When I walk through a door, I pat four pockets.'}
};
const JOURNEYS = [
  {to: 'One night away', way: ['home', 'train', 'hotel'], seed: 97, line: 'Home, a train and one night. It’s hard to lose much.'},
  {to: 'And back again', way: ['hotel', 'cafe', 'train'], seed: 11, line: 'The way home, which is where things get left.'},
  {to: 'The early flight', way: ['home', 'security', 'plane'], seed: 320, hold: 1, line: 'Your suitcase goes in the hold, so you won’t see it until you land.'},
  {to: 'Four places by dinner', way: ['security', 'cafe', 'plane', 'hotel'], seed: 424, hold: 1, line: 'A long day, and a suitcase that travels without you.'},
  {to: 'The long way home', way: ['hotel', 'cafe', 'security', 'plane', 'train'], seed: 375, line: 'Five places, and every one of them has somewhere to put things down.'}
];
const FAR = ['The city with the trams', 'The island', 'The wedding', 'The mountain town', 'Four days of meetings', 'The old friend’s house', 'The festival'];
const MINUTES = {home: 9, security: 9, cafe: 10, plane: 10, hotel: 10, train: 10}, JOY = 2;

function dice(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const n = Math.floor(r() * (i + 1)); [a[i], a[n]] = [a[n], a[i]]; } return a; };
const size = k => THINGS[k].w * THINGS[k].h;
function anyJourney(seed) {
  const r = dice(seed), pick = a => a[Math.floor(r() * a.length)], out = r() < .55, mid = shuffle(['cafe', 'plane', 'train', 'security'], r).slice(0, 2 + (r() < .5 ? 1 : 0));
  mid.sort((a, b) => (a === 'plane') - (b === 'plane') || (a === 'security' ? -1 : b === 'security' ? 1 : 0));
  const hold = mid.includes('plane') && mid.includes('security') && r() < .6 ? 1 : 0;
  return {to: pick(FAR), way: out ? ['home', ...mid, 'hotel'] : ['hotel', ...mid], seed, hold, made: 1, line: hold ? 'Your suitcase goes in the hold.' : 'Your suitcase stays with you.'};
}
// Works out what will happen in each place, and what you'd want with you.
function plan(j) {
  // Nobody is asked to bring something big through security with no suitcase in the hold.
  const noBig = j.way.includes('security') && !j.hold, r = dice(j.seed), days = j.way.map((id, n) => {
    const P = PLACES[id], ok = P.beats.filter(b => !(noBig && ['sunbig', 'jam'].includes(b.ask))), must = ok.filter(b => b.first), rest = shuffle(ok.filter(b => !b.first), r), some = [...must, ...rest].slice(0, 3 + (n > 0 && r() < .5 ? 1 : 0)), list = some.map(b => ({...b}));
    for (const b of some) if (b.then) { const from = list.findIndex(x => x.s === b.s); list.splice(Math.min(list.length, from + 2), 0, {s: b.then, ask: b.ask, again: 1}); }
    return {id, ahead: some.map(b => b.a), beats: list, rush: r() < .4 ? 2 : 0};
  });
  const need = new Set(FOUR); for (const d of days) for (const b of d.beats) { if (b.ask) need.add(b.ask); if (Array.isArray(b.out)) b.out.forEach(k => need.add(k)); }
  const spare = ['shirts', 'shoes', 'present', 'change', 'jam', 'sunbig'].filter(k => !need.has(k) && !(['jam', 'sunbig'].includes(k) && j.way.includes('security') && !j.hold)).sort(() => r() - .5);
  while (need.size < 12 && spare.length) need.add(spare.shift());
  return {days, items: Object.keys(THINGS).filter(k => need.has(k))};
}
// ---- a journey under way. at: thing -> 'me' | 'day' | 'case' | 0-3 (a spot here) | {left: place, spot} | 'bin'
function begin(j, at, habits = []) {
  const p = plan(j), g = {j, ...p, at: {...at}, habits, n: -1, held: false, joys: [], late: 0, odd: habits.includes('odd') ? 1 : 0, done: false, log: []};
  arrive(g); return g;
}
const has = (g, h) => g.habits.includes(h), where = (g, k) => g.at[k], here = g => PLACES[g.days[g.n].id];
const inBag = (g, b) => g.items.filter(k => g.at[k] === b), onSpot = (g, s) => g.items.filter(k => g.at[k] === s);
const away = (g, k) => { const a = g.at[k]; return typeof a === 'object' || a === 'bin' || a === 'case' && g.held; };
function arrive(g) {
  g.n++; if (g.n >= g.days.length) { g.done = true; return; }
  const d = g.days[g.n]; g.min = MINUTES[d.id] + (has(g, 'early') ? 1 : 0) - (g.late ? 1 : 0); g.was = g.late; g.late = 0; g.i = -1; g.free = {look: has(g, 'turn'), back: has(g, 'straight'), take: has(g, 'pouch')}; g.land = -1; g.looked = []; g.tried = []; g.hand = null; g.leaving = false; g.said = []; g.seen = {};
  if (d.id === 'hotel' && g.held) { g.held = false; g.said.push(['good', 'Your suitcase is back, and it came off the belt first.']); }
  if (d.id === 'security') {
    if (g.j.hold && !g.held) { if (g.at.bank === 'case') { g.at.bank = inBag(g, 'day').length < BAGS.day.holds ? 'day' : 'bin'; g.min -= 2; g.said.push(['bad', `“No batteries in the hold.” You kneel on the floor and dig out the power bank.${g.at.bank === 'bin' ? ' There’s no room for it, so you leave it with them.' : ''}`]); } g.held = true; }
    const wet = ['sunbig', 'jam'].filter(k => g.items.includes(k) && (g.at[k] === 'me' || g.at[k] === 'day' || g.at[k] === 'case' && !g.held)); if (wet.length) { wet.forEach(k => { g.at[k] = 'bin'; }); g.min--; g.said.push(['bad', `“This is over 100 ml.” Your ${wet.map(k => THINGS[k].n).join(' and ')} ${wet.length > 1 ? 'go' : 'goes'} in the bin.`]); }
  }
  step(g);
}
function step(g) {
  const d = g.days[g.n]; g.i++; g.tried = []; g.hand = null;
  if (g.i >= d.beats.length) { g.leaving = true; if (d.rush) g.min -= d.rush; return; }
  const b = d.beats[g.i];
  if (b.out) { const ks = (b.out === 'me' ? inBag(g, 'me') : b.out).filter(k => !away(g, k)); b.put = ks; for (const k of ks) { g.at[k] = b.at; g.seen[k] = g.i; } }
}
const beat = g => g.leaving ? null : g.days[g.n].beats[g.i];
const pay = (g, m, free) => { if (free && g.free[free]) { g.free[free] = false; return 0; } g.min -= m; return m; };
// A beat with nothing to do but read it.
function goOn(g) { const b = beat(g); if (!b || !b.out) return false; g.said = []; step(g); return true; }
// "Where is it?" Returns {ok, cost}.
function find(g, place) {
  const b = beat(g), k = b && b.ask; if (!k || g.hand || g.tried.includes(place)) return null; g.said = [];
  if (g.at[k] !== place) { g.tried.push(place); const c = has(g, 'photo') ? 0 : pay(g, 1); g.said.push(['bad', typeof place === 'number' ? 'Not there.' : place === 'me' ? 'You pat every pocket. Not there.' : 'You dig through all of it. Not there.']); return {ok: false, cost: c}; }
  const c = typeof place === 'number' || place === 'me' ? 0 : pay(g, place === 'day' ? 1 : 2, 'take'); g.hand = k; delete g.seen[k]; return {ok: true, cost: c};
}
// It isn't anywhere you can reach.
function without(g) {
  const b = beat(g), k = b && b.ask; if (!k || g.hand) return null; if (!away(g, k)) { g.said = [['bad', `No, you’ve got ${THINGS[k].many ? 'them' : 'it'}. Somewhere.`]]; return {ok: false, cost: has(g, 'photo') ? 0 : pay(g, 1)}; }
  const a = g.at[k], m = pay(g, 3), t = a === 'bin' ? 'It went in the bin at security.' : a === 'case' ? 'It’s in the suitcase, and the suitcase is in the hold.' : `You can see it now, on ${PLACES[a.left].spots[a.spot]}.`.replace(' on the seat pocket', ' in the seat pocket').replace(' on the first tray', ' in the first tray').replace(' on the second tray', ' in the second tray');
  step(g); g.said = [['bad', (THINGS[k].many ? t.replace('It’s', 'They’re').replace('It went', 'They went').replace('see it now', 'see them now') : t) + ' ' + THINGS[k].gone]]; return {ok: true, cost: m};
}
function room(g, k, place) {
  if (typeof place === 'number') return onSpot(g, place).filter(o => o !== k).length < 1 || has(g, 'landing') && (g.land === place || g.land < 0);
  if (place === 'case' && g.held) return false; if (place === 'me' && size(k) > 3) return false; return inBag(g, place).filter(o => o !== k).length < BAGS[place].holds;
}
// "Where does it go now?"
function put(g, place) {
  const k = g.hand; if (!k) return null; if (!room(g, k, place)) return {ok: false};
  g.at[k] = place; g.said = []; if (typeof place === 'number') { if (g.land < 0) g.land = place; g.seen[k] = g.i + 1; }
  const c = typeof place === 'number' || place === 'me' ? 0 : pay(g, place === 'day' ? 1 : 2, 'back'); step(g); return {ok: true, cost: c};
}
// Standing up to go: one look at one spot. Whatever is there goes back where it lives.
function look(g, s) {
  if (!g.leaving || g.looked.includes(s) || g.min < 0 && !g.free.look) return null; const c = pay(g, 1, 'look'), ks = onSpot(g, s); g.looked.push(s);
  for (const k of ks) { const h = THINGS[k].home; g.at[k] = [h, 'day', 'me', 'case'].find(b => room(g, k, b)) || 'day'; }
  g.said = ks.length ? [['good', `Your ${ks.map(k => THINGS[k].n).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`]] : [['', 'Nothing here.']]; return {ok: true, cost: c, got: ks};
}
function leave(g) {
  if (!g.leaving) return null; const id = g.days[g.n].id, left = [];
  for (const k of g.items) if (typeof g.at[k] === 'number') { if (has(g, 'pat') && FOUR.includes(k)) { g.at[k] = inBag(g, 'me').length < 4 ? 'me' : 'day'; continue; } if (g.odd) { g.odd = 0; g.at[k] = 'day'; g.back = k; continue; } g.at[k] = {left: id, spot: g.at[k]}; left.push(k); }
  const joy = g.min >= JOY; if (joy) g.joys.push(id); g.late = g.min < 0 ? 1 : 0; g.log.push({id, left, joy, late: g.late}); const out = {left, joy, back: g.back}; g.back = null; arrive(g); return out;
}
const lost = g => g.items.filter(k => typeof g.at[k] === 'object'), binned = g => g.items.filter(k => g.at[k] === 'bin');
// Lays a bag's things out by itself.
const turns = k => THINGS[k].w === THINGS[k].h ? 1 : 2, dims = (k, r) => r % 2 ? [THINGS[k].h, THINGS[k].w] : [THINGS[k].w, THINGS[k].h];
function pack(kit, W, H) {
  const list = [...kit].sort((a, b) => size(b) - size(a) || THINGS[b].w - THINGS[a].w), grid = Array(W * H).fill(0), out = {}; let steps = 0; if (list.reduce((s, k) => s + size(k), 0) > W * H) return null;
  const go = n => { if (n === list.length) return true; if (++steps > 4000) return false; const k = list[n];
    for (let r = 0; r < turns(k); r++) { const [w, h] = dims(k, r); for (let y = 0; y + h <= H; y++) for (let x = 0; x + w <= W; x++) { const c = []; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) c.push((y + b) * W + x + a); if (c.some(i => grid[i])) continue; c.forEach(i => { grid[i] = 1; }); out[k] = {x, y, r}; if (go(n + 1)) return true; c.forEach(i => { grid[i] = 0; }); } } return false; };
  return go(0) ? out : null;
}
if (typeof module !== 'undefined') module.exports = {THINGS, FOUR, BAGS, PLACES, HABITS, JOURNEYS, MINUTES, anyJourney, plan, begin, beat, goOn, find, without, room, put, look, leave, lost, binned, away, onSpot, inBag, has, size, pack, dice, here};
