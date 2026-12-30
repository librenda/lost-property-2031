'use strict';
// Four people, four bags, one day. No drawing in here, so a script can play it as well as a person.
const PEOPLE = {
  me: {n: 'You', holds: 4, t: 'You’ve got the biggest bag.'},
  ana: {n: 'Ana', holds: 3, t: 'Your friend. She’s always off to look at something.'},
  nana: {n: 'Nana', holds: 3, t: 'Falls asleep on anything that moves, with her bag shut under her hands.'},
  theo: {n: 'Theo', holds: 2, t: 'He’s nine. If he’s hungry or bored, he puts down whatever he’s holding and forgets it.'}
};
const IDS = Object.keys(PEOPLE);
// does: what the thing is good for. Two things can do the same job.
const THINGS = {
  tickets: {n: 'tickets', many: 1, does: 'ticket', t: 'All four, in one envelope.'},
  copy: {n: 'copy of the tickets', does: 'ticket', t: 'Printed at home. It counts as much as the real ones.'},
  cards: {n: 'cards', many: 1, does: 'pay', t: 'They work nearly everywhere.'},
  cash: {n: 'cash', does: 'pay', t: 'A few coins and one note.'},
  phone: {n: 'phone', does: 'call', t: 'Only useful for finding each other if the others have one too.'},
  phone2: {n: 'second phone', does: 'call', t: 'If both halves of the group have one, you can put one thing right in each place.'},
  snack: {n: 'snack', does: 'food', t: 'For before anyone’s too hungry to be nice.'},
  snack2: {n: 'second snack', does: 'food', t: 'The same again.'},
  bottle: {n: 'water', does: 'water', t: 'The band glows when it’s safe to drink.'},
  meds: {n: 'Nana’s medicine', does: 'meds', t: 'The tin lights up when it’s time.'},
  glasses: {n: 'glasses', many: 1, does: 'read', t: 'They write out signs and voices along the bottom of the lens.'},
  buds: {n: 'ear stones', many: 1, does: 'talk', t: 'They hush a crowd, and put a stranger’s words into yours.'},
  book: {n: 'book', does: 'bored', t: 'It has a map in the front.'},
  jumper: {n: 'jumper', does: 'warm', t: 'Too big for one of you and too small for another.'},
  sun: {n: 'sunscreen', does: 'sun', t: 'It says 200 ml on the front.'},
  keys: {n: 'house keys', many: 1, does: 'keys', t: 'The green tag hums if you walk off without them.'}
};
const NEEDS = {ticket: 'tickets', pay: 'money', call: 'a phone', food: 'something to eat', water: 'water', meds: 'the medicine', read: 'the glasses', talk: 'the ear stones', bored: 'the book', warm: 'the jumper', sun: 'sunscreen', keys: 'the keys'};
// sure: you know it's coming. maybe: three are possible, and one of them happens. w: who needs it.
// ok, no: what happens if somebody beside them has it, or if nobody has.
const PLACES = {
  station: {n: 'The station', splits: [
    {g: [['me', 'nana'], ['ana', 'theo']], t: ['You and Nana look for a seat.', 'Ana takes Theo to see the engines.']},
    {g: [['me', 'theo'], ['ana', 'nana']], t: ['You take Theo to see the engines.', 'Ana finds Nana a seat.']}],
  must: [{w: 'me', d: 'ticket', a: 'the gate, for you', ok: 'The gate lets you through.', no: 'The gate stays shut. You explain it to a machine, then to a person.'}, {w: 'ana', d: 'ticket', a: 'the gate, for Ana', ok: 'Ana’s half goes through the gate, waving.', no: 'Ana is on the wrong side of the gate, and you’ve got the tickets.'}],
  sure: [{w: 'theo', d: 'food', a: 'Theo, hungry already', ok: 'Theo eats half of it and gives an engine the rest.', no: 'Theo is too hungry to walk. He sits down on the platform.'}, {w: 'nana', d: 'meds', a: 'Nana’s morning dose', ok: 'The tin lights up, and Nana takes her dose.', no: 'The tin lights up in somebody else’s bag, a long way from Nana.'}],
  maybe: [{w: 'nana', d: 'read', a: 'a change of platform, in tiny print', ok: 'Nana reads the board out loud. It’s platform 9 now.', no: 'The board says something. By the time you’ve asked, you’re running.'}, {w: 'ana', d: 'pay', a: 'a coffee queue Ana can’t resist', ok: 'Ana comes back with coffee for everyone.', no: 'Ana gets to the front of the queue and has nothing to pay with.'}, {w: 'me', d: 'call', a: 'a train that leaves early', ok: 'The train’s going early. One call, and everybody runs the same way.', no: 'The train’s going early. You shout their names across a whole station.'}]},
  train: {n: 'The train', moves: 1, splits: [
    {g: [['me', 'nana'], ['ana', 'theo']], t: ['You and Nana get two seats by the door.', 'Ana and Theo sit four carriages down.']},
    {g: [['me', 'nana', 'theo'], ['ana']], t: ['You three share a table.', 'Ana stands at the far end, by the window that opens.']},
    {g: [['ana', 'nana', 'theo'], ['me']], t: ['The other three share a table.', 'You get the seat by the bikes, at the far end.']}],
  must: [{w: 'theo', d: 'bored', a: 'two hours for Theo to fill', ok: 'Theo doesn’t look up until page sixty.', no: 'Theo has counted every sheep in the country, out loud.'}],
  sure: [{w: 'ana', d: 'ticket', a: 'somebody checking tickets at Ana’s end', ok: '“Tickets, please.” Ana has them out before he’s finished.', no: '“Tickets, please.” Ana says her friend has them. He’s heard that one.'}, {w: 'me', d: 'ticket', a: 'somebody checking tickets at your end', ok: 'He stamps your ticket and says it’s a nice stamp.', no: 'He waits while you look through every pocket. Then he writes something down.'}, {w: 'theo', d: 'food', a: 'Theo, an hour from lunch', ok: 'Lunch happens early.', no: 'Theo asks how long it is until lunch. He asks again.'}],
  maybe: [{w: 'ana', d: 'pay', a: 'a tea trolley that starts at Ana’s end', ok: 'Ana buys the last four buns.', no: 'The trolley has four buns left. Ana watches them go.'}, {w: 'ana', d: 'warm', a: 'an open window', ok: 'Ana sits by the open window in a jumper, very happy.', no: 'The window won’t shut. Ana arrives blue.'}, {w: 'ana', d: 'water', a: 'broken air conditioning', ok: 'It’s boiling at Ana’s end. She makes the water last.', no: 'It’s boiling at Ana’s end, and the tap says not to drink from it.'}]},
  market: {n: 'The market', splits: [
    {g: [['me', 'theo'], ['ana', 'nana']], t: ['You take Theo to look at the crabs.', 'Ana and Nana want to see the cloth.']},
    {g: [['ana', 'theo'], ['me', 'nana']], t: ['Ana takes Theo to look at the crabs.', 'Nana wants you to see the cloth.']},
    {g: [['ana'], ['me', 'nana', 'theo']], t: ['Ana has already gone. She’s somewhere near the bread.', 'You three go slowly, for Nana.']}],
  must: [{w: 'ana', d: 'pay', a: 'something Ana will want to buy', ok: 'Ana finds the best bread in the town, and pays for it.', no: 'Ana finds the best bread in the town. She smells it for a while.'}],
  sure: [{w: 'theo', d: 'food', a: 'Theo, near a lot of food', ok: 'Theo eats what you brought, looking at what you didn’t.', no: 'Theo reaches for a very expensive peach.'}, {w: 'nana', d: 'water', a: 'the heat, for Nana', ok: 'Nana has a long drink of water in the shade.', no: 'Nana has to sit down on somebody’s crate of onions.'}, {w: 'nana', d: 'talk', a: 'an old man Nana wants to talk to', ok: 'Nana and the cloth seller find out they both had the same bicycle.', no: 'Nana and the cloth seller smile at each other for ten minutes.'}],
  maybe: [{w: 'me', d: 'call', a: 'a crowd', ok: 'The crowd closes in. You ring, and meet at the fish.', no: 'The crowd closes in. You find them in the end, by the fish.'}, {w: 'me', d: 'pay', a: 'a hat Theo needs', ok: 'Theo gets the hat. He won’t be taking it off.', no: 'There was a hat. You’ll be hearing about the hat.'}, {w: 'me', d: 'sun', a: 'no shade at all', ok: 'You put sunscreen on every nose you can reach.', no: 'Your nose is the colour of the tomatoes.'}]},
  ferry: {n: 'The ferry', moves: 1, splits: [
    {g: [['me', 'theo'], ['ana', 'nana']], t: ['You and Theo go up on deck.', 'Ana sits inside with Nana.']},
    {g: [['ana', 'theo'], ['me', 'nana']], t: ['Ana and Theo go up on deck.', 'You sit inside with Nana.']},
    {g: [['me', 'ana'], ['nana', 'theo']], t: ['You and Ana go up on deck.', 'Nana is asleep inside, and Theo’s “looking after” her.']}],
  must: [{w: 0, d: 'warm', a: 'the wind up on deck', ok: 'The wind on deck is freezing. The jumper goes round twice.', no: 'The wind on deck is freezing. Nobody will be the first to go in.'}],
  sure: [{w: 'me', d: 'ticket', a: 'a ticket check wherever you are', ok: 'They clip the corner off your ticket.', no: 'They let you on, but they write down your name.'}, {w: 'ana', d: 'ticket', a: 'a ticket check wherever Ana is', ok: 'Ana shows the tickets to someone in a very good hat.', no: 'Ana tries to describe your ticket.'}, {w: 'theo', d: 'food', a: 'Theo, and the sea air', ok: 'A gull gets some, but Theo gets most.', no: 'Theo asks a stranger for a chip. He gets one, but still.'}],
  maybe: [{w: 'ana', d: 'talk', a: 'an announcement nobody can follow', ok: 'Ana hears it in plain words. It’s dolphins, on the left.', no: 'Everybody runs to the left side. Ana never finds out why.'}, {w: 'me', d: 'bored', a: 'fog, and an hour going nowhere', ok: 'There’s fog, and you read to each other until it lifts.', no: 'There’s fog. You look at it.'}, {w: 'ana', d: 'water', a: 'a rough crossing', ok: 'It’s rough. A few sips of water, and Ana’s all right.', no: 'It’s rough. Ana holds on to a pole and says nothing.'}]},
  beach: {n: 'The beach', splits: [
    {g: [['me', 'theo'], ['ana', 'nana']], t: ['You and Theo go right down to the water.', 'Ana and Nana stay up by the wall.']},
    {g: [['ana', 'theo'], ['me', 'nana']], t: ['Ana and Theo go right down to the water.', 'You and Nana stay up by the wall.']},
    {g: [['ana'], ['me', 'nana', 'theo']], t: ['Ana goes straight in, clothes and all.', 'You three build something by the wall.']}],
  must: [{w: 0, d: 'sun', a: 'the sun, down by the water', ok: 'Everyone down by the water is greasy, sandy and not burnt.', no: 'Everyone down by the water is going to be pink by dinner.'}],
  sure: [{w: 'nana', d: 'meds', a: 'Nana’s noon dose', ok: 'It’s noon. Nana takes her dose and goes on with her story.', no: 'It’s noon. Nana says it’s fine. It isn’t really.'}, {w: 'nana', d: 'bored', a: 'a quiet hour for Nana', ok: 'Nana reads the last page first, like always.', no: 'Nana tells a stranger about your childhood.'}, {w: 'theo', d: 'water', a: 'Theo, thirsty', ok: 'Theo drinks most of it and pours the rest into a moat.', no: 'Theo tries the sea. Once.'}],
  maybe: [{w: 'theo', d: 'warm', a: 'a wave', ok: 'A wave gets Theo. Then the jumper gets Theo.', no: 'A wave gets Theo. He goes home in a towel.'}, {w: 'ana', d: 'pay', a: 'a van that sells ice cream', ok: 'Ana comes back with four ice creams and no hands.', no: 'You can hear the ice cream van leave.'}, {w: 'ana', d: 'call', a: 'the tide', ok: 'The tide turns. Ana rings, and you get the bags up in time.', no: 'The tide turns. Ana waves both arms, and you wave back.'}]},
  door: {n: 'The house', last: 1, splits: [
    {g: [['me', 'nana'], ['ana', 'theo']], t: ['You and Nana come in the first taxi.', 'Ana and Theo are ten minutes behind.']},
    {g: [['ana', 'theo'], ['me', 'nana']], t: ['Ana and Theo ran on ahead.', 'You and Nana come slowly up the hill.']}],
  must: [{w: 0, d: 'keys', a: 'a locked door, for whoever gets there first', ok: 'The door opens. It smells of last summer.', no: 'You all sit on the step until the keys get here.'}],
  sure: [{w: 'nana', d: 'meds', a: 'Nana’s evening dose', ok: 'The tin lights up on the kitchen table. That’s the last one today.', no: 'The tin is lighting up, and it isn’t here.'}, {w: 'theo', d: 'food', a: 'Theo, before dinner', ok: 'Theo eats on the stairs and tells the cat about it.', no: 'Theo has opened every cupboard. There’s one tin of beans.'}],
  maybe: [{w: 'me', d: 'pay', a: 'a taxi that wants paying', ok: 'You pay the driver, and Nana tips him a mint.', no: 'The taxi waits with its meter running.'}, {w: 'ana', d: 'talk', a: 'a neighbour with a lot to say', ok: 'The neighbour says there’s soup. Ana says yes to the soup.', no: 'The neighbour says something kind. Ana nods for a long time.'}, {w: 'ana', d: 'read', a: 'a note on the door', ok: 'Ana reads the note. The hot water switch is behind the clock.', no: 'There’s a note, in tiny writing. You find out what it said after a cold bath.'}]}
};
const TRIPS = [
  {to: 'An afternoon at the beach', way: ['train', 'beach', 'door'], seed: 3, line: 'Four of you, for the first time. Nobody will be together for long.'},
  {to: 'The market town', way: ['station', 'market', 'train', 'door'], seed: 12, line: 'Two sets of gates today, and Ana has heard about the bread.'},
  {to: 'The island', way: ['station', 'ferry', 'beach', 'market', 'door'], seed: 21, line: 'It’s a long way with one jumper.'},
  {to: 'The whole coast', way: ['station', 'train', 'market', 'ferry', 'beach', 'door'], seed: 34, line: 'Six places, and you’ll be apart in all of them.', two: 1}
];
const FAR = ['The lighthouse', 'Your cousin’s wedding', 'The town with the steps', 'The lake house', 'The other island'];
const MOVES = 3;
function dice(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mix = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const n = Math.floor(r() * (i + 1)); [a[i], a[n]] = [a[n], a[i]]; } return a; };
function anyTrip(seed) { const r = dice(seed), mid = mix(['station', 'train', 'market', 'ferry', 'beach'], r).slice(0, 4); return {to: FAR[Math.floor(r() * FAR.length)], way: [...mid, 'door'], seed, two: 1, made: 1, line: 'Nobody has been here before.'}; }
// What each place has in store. The first trips have one surprise in each place, the long ones have two.
function plan(j) {
  const r = dice(j.seed); return j.way.map(id => { const P = PLACES[id], split = P.splits[Math.floor(r() * P.splits.length)], sleeps = P.moves;
    const real = e => ({...e, w: e.w === 0 ? split.g[0][0] : e.w}), sure = [...P.must, ...mix(P.sure, r).slice(0, 1)].map(real), maybe = mix(P.maybe, r).map(real).filter(e => !(sleeps && e.w === 'nana'));
    return {id, split, sure, maybe, comes: mix(maybe, r).slice(0, j.two ? 2 : 1)}; });
}
// ---- a day under way. at: thing -> person, or 'home', or {left: place}
function begin(j, at) { return {j, days: plan(j), at: {...at}, n: 0, moves: MOVES, log: [], done: false, stage: 'swap'}; }
const day = g => g.days[g.n], bag = (at, p) => Object.keys(THINGS).filter(k => at[k] === p);
const withThem = (d, p) => d.split.g.find(s => s.includes(p));
const asleep = (d, p) => p === 'nana' && !!PLACES[d.id].moves;
// Give somebody a thing, or swap it for one of theirs. Either way it's one handover.
function hand(g, k, to, back) { const from = g.at[k]; if (g.stage !== 'swap' || !PEOPLE[from] || from === to || g.moves < 1) return false; if (back ? g.at[back] !== to : bag(g.at, to).length >= PEOPLE[to].holds) return false; g.at[k] = to; if (back) g.at[back] = from; g.moves--; return true; }
// Who, beside the person who needs it, can hand it over?
function holder(d, at, e) { const near = withThem(d, e.w); for (const p of near) if (p === e.w || !asleep(d, p)) for (const k of bag(at, p)) if (THINGS[k].does === e.d && !(e.d === 'call' && !bothRing(d, at))) return {p, k}; return null; }
const rings = (d, at, s) => s.some(p => !asleep(d, p) && bag(at, p).some(k => THINGS[k].does === 'call'));
const bothRing = (d, at) => d.split.g.every(s => rings(d, at, s));
const reach = (d, at, e) => IDS.find(p => !asleep(d, p) && bag(at, p).some(k => THINGS[k].does === e.d));
// Everybody goes their own way, and the place happens.
function off(g) {
  if (g.stage !== 'swap') return null; const d = day(g), out = [], had = {}; let rang = false; for (const k in THINGS) if (PEOPLE[g.at[k]]) had[k] = g.at[k];
  for (const e of [...d.sure, ...d.comes]) {
    const h = holder(d, g.at, e); let how = h ? 'ok' : 'no', from = null, lost = null;
    if (!h && !rang && e.d !== 'call' && bothRing(d, g.at) && (from = reach(d, g.at, e))) { how = 'rang'; rang = true; }
    if (how === 'no' && e.w === 'theo' && (e.d === 'food' || e.d === 'bored')) { lost = bag(g.at, 'theo')[0] || null; if (lost) g.at[lost] = {left: d.id}; }
    out.push({e, how, had, by: h && h.p, k: h && h.k, from, lost, who: Object.values(THINGS).some((T, i) => T.does === e.d && PEOPLE[g.at[Object.keys(THINGS)[i]]]) ? 'had' : 'none', sure: d.sure.includes(e)});
  }
  g.log.push({id: d.id, split: d.split, out}); g.stage = 'after'; return out;
}
function next(g) { if (g.stage !== 'after') return; g.n++; g.moves = MOVES; if (g.n >= g.days.length) { g.done = true; g.stage = 'end'; } else g.stage = 'swap'; }
const score = g => { const a = g.log.flatMap(l => l.out); return {all: a.length, ok: a.filter(o => o.how === 'ok').length, rang: a.filter(o => o.how === 'rang').length, no: a.filter(o => o.how === 'no').length}; };
const lost = g => Object.keys(THINGS).filter(k => typeof g.at[k] === 'object');
const mood = (g, p) => { const a = g.log.flatMap(l => l.out).filter(o => o.e.w === p); return a.length ? a.filter(o => o.how !== 'no').length / a.length : 1; };
if (typeof module !== 'undefined') module.exports = {PEOPLE, IDS, THINGS, NEEDS, PLACES, TRIPS, MOVES, anyTrip, plan, begin, day, bag, hand, holder, off, next, score, lost, mood, dice, mix, withThem, asleep, bothRing};
