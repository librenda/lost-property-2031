'use strict';
// ---- the things. w,h: squares they fill. home: where they belong. use: still needed the morning you leave.
// lost: minutes it costs when you can't get at it, and what happens.
const THINGS = {
  phone: {n: 'phone', w: 1, h: 2, home: 'me', use: true, t: 'Your phone. Everything you booked is on it.', lost: [40, 'You find a desk, a queue and a person who can print things.']},
  passport: {n: 'passport', w: 1, h: 2, home: 'me', t: 'Your passport, with the boarding pass tucked inside.', lost: [90, 'You sit down on the floor and start phoning people.']},
  wallet: {n: 'cards', w: 1, h: 1, home: 'me', t: 'Your cards, in the only wallet you own.', lost: [30, 'You talk a stranger into buying you a coffee, then worry about the taxi.']},
  keys: {n: 'keys', w: 1, h: 1, home: 'me', t: 'Your keys. The green tag hums if you walk off without them.', lost: [40, 'You sit on the step and wait for someone with a spare.']},
  meds: {n: 'medicine', w: 1, h: 1, home: 'day', use: true, t: 'Your medicine. The tin lights up today’s, and goes dark once you’ve taken it.', lost: [90, 'You spend the evening looking for a pharmacy that is open.']},
  plug: {n: 'charger', w: 1, h: 1, home: 'day', use: true, t: 'Your charger and its cable.', lost: [30, 'You buy another one. That makes six.']},
  bank: {n: 'power bank', w: 1, h: 2, home: 'day', img: 'cell', t: 'A power bank, a full spare charge for your phone.', lost: [25, 'You stand beside a wall socket until it’s your turn.']},
  buds: {n: 'ear stones', w: 2, h: 1, home: 'day', t: 'Two small stones for your ears. They hush a plane, and put a stranger’s words into yours.', lost: [20, 'You hear all of it, for the whole flight.']},
  glasses: {n: 'glasses', w: 3, h: 1, home: 'day', use: true, t: 'Your glasses. They write what people are saying along the bottom of the lens.', lost: [30, 'You ask a stranger to read the board to you. Twice.']},
  snack: {n: 'snack', w: 1, h: 1, home: 'day', t: 'Something to eat before you’re too hungry to think.', lost: [15, 'You queue for a sandwich, and nearly miss the last call.']},
  bottle: {n: 'water bottle', w: 1, h: 3, home: 'day', t: 'A bottle, empty for now. The band glows when the water in it is safe to drink.', lost: [15, 'You queue for water, and pay for it.']},
  change: {n: 'change of clothes', w: 2, h: 1, home: 'day', t: 'One change of clothes, rolled up tight. Shirt, underwear, socks.', lost: [45, 'You wash a shirt in the sink and wear it damp.']},
  brush: {n: 'toothbrush', w: 2, h: 1, home: 'day', use: true, t: 'Your toothbrush and a small tube of toothpaste.', lost: [20, 'You go down to the front desk in your socks to ask.']},
  liquids: {n: 'small bottles', w: 2, h: 1, home: 'day', t: 'Small bottles, 100 ml or less, in one clear bag.', lost: [10, 'Your lips crack somewhere over the sea.']},
  sunbig: {n: 'big sunscreen', w: 1, h: 2, home: 'case', t: 'The big sunscreen. It says 200 ml on the front.', lost: [25, 'You buy another, at beach prices.']},
  jam: {n: 'jam', w: 1, h: 1, home: 'case', t: 'A big jar of cherry jam. You promised.', lost: [20, 'You hug her instead. She looks past you for the jam.']},
  shirts: {n: 'clothes', w: 3, h: 2, home: 'case', t: 'Clothes for the rest of the trip.', lost: [30, 'You go shopping in what you’re wearing.']},
  shoes: {n: 'other shoes', w: 2, h: 2, home: 'case', t: 'The other shoes. One other pair is enough.', lost: [15, 'You go in the ones you have on.']},
  present: {n: 'present', w: 2, h: 2, home: 'case', t: 'The present, already wrapped.', lost: [30, 'You arrive with flowers from the station.']},
  book: {n: 'book', w: 2, h: 2, home: 'case', t: 'The book. One book.', lost: [10, 'You read the safety card. Eleven times.']}
};
const BAGS = {
  me: {n: 'On you', w: 3, h: 2, x: .8, y: 1},
  day: {n: 'Day bag', w: 4, h: 4, x: 4.8, y: 1},
  case: {n: 'Suitcase', w: 5, h: 4, x: 2.2, y: 6.05}
};
const FOUR = ['phone', 'passport', 'wallet', 'keys'];
// ---- the journeys. ask: someone needs a thing. do: something happens to the bags.
const TRIPS = [
  {to: 'The four things', when: 'Early flight, two nights away', brief: ['You have three bags: a small one you never take off, one for under the seat, and a suitcase.', 'Pack them. Then they close, and the day begins. Everyone you meet will want something, and you’ll have to say where it is.'],
    items: [...FOUR, 'snack', 'book', 'shirts', 'shoes'],
    day: [
      {t: '06:40', p: 'Your front door', s: 'The taxi is outside with its lights on. Lock up.', ask: 'keys'},
      {t: '07:35', p: 'The airport doors', s: 'Which terminal was it? It’s on your phone.', ask: 'phone'},
      {t: '08:10', p: 'The desk', s: '“Passport, please.” There are forty people behind you.', ask: 'passport'},
      {t: '09:05', p: 'The coffee queue', s: '“That’s four eighty.”', ask: 'wallet'},
      {t: '09:50', p: 'The gate', s: '“Passport again, please.”', ask: 'passport'}],
    habit: 'Four things stay on you: phone, passport, cards, keys.', why: 'Give each one its own pocket and always use the same one. Then you never have to remember where it is, and one pat tells you it’s there.'},
  {to: 'The flight is full', when: 'Afternoon flight, four nights away', brief: ['The four things are already on you.', 'Your suitcase is small enough to stay with you all the way. Probably.'],
    pre: FOUR, items: [...FOUR, 'meds', 'plug', 'buds', 'change', 'shirts', 'shoes', 'present', 'book'],
    day: [
      {t: '12:30', p: 'The gate', s: '“We’re completely full today, so we’re taking the small suitcases and putting them in the hold.” They have yours before you’ve finished nodding.', do: 'hold'},
      {t: '14:00', p: 'Seat 31B', s: 'It’s time for your medicine.', ask: 'meds'},
      {t: '15:20', p: 'Seat 31B', s: 'Two babies have found each other.', ask: 'buds'},
      {t: '18:05', p: 'Off the plane', s: 'Your phone is at 4%, and the address is on it.', ask: 'plug'},
      {t: '18:50', p: 'The suitcase belt', s: 'The belt stops. Yours isn’t on it. “It’ll be on tomorrow’s flight,” they say.', do: 'late'},
      {t: '21:30', p: 'Where you’re staying', s: 'You smell of aeroplane. Dinner is in ten minutes.', ask: 'change'}],
    habit: 'If you’d miss it in the first day, it goes in the day bag.', why: 'Medicine, charger, one change of clothes. A suitcase can go missing for a night, and then it’s only a nuisance.'},
  {to: 'Batteries and bottles', when: 'Morning flight, a week by the sea', brief: ['The suitcase is big this time, so you’ll hand it over at the desk and see it again when you land.', 'Then there’s security, for everything you kept.'],
    pre: FOUR, items: [...FOUR, 'bank', 'liquids', 'sunbig', 'jam', 'bottle', 'shirts', 'shoes'],
    day: [
      {t: '07:30', p: 'The bag desk', s: '“Any power banks or loose batteries in this one?”', do: 'desk'},
      {t: '08:05', p: 'Security', s: 'Your day bag goes through the machine. Someone looks at the screen for a while.', do: 'scan'},
      {t: '08:30', p: 'The water tap', s: 'A free tap, past security, and no queue at all.', ask: 'bottle'},
      {t: '11:15', p: 'Seat 12A', s: 'The air is as dry as toast. Lip balm would be good.', ask: 'liquids'},
      {t: '13:40', p: 'Between flights', s: 'Your phone is at 9%, and every socket has someone sitting by it.', ask: 'bank'},
      {t: '17:20', p: 'Your grandmother’s door', s: 'Your suitcase made it. She opens the door and looks at your hands.', do: 'back', ask: 'jam'},
      {t: '11:00', p: 'The beach, the next day', s: 'It is very, very bright.', ask: 'sunbig'}],
    habit: 'Batteries stay with you. Big bottles go in the suitcase.', why: 'Power banks aren’t allowed in a checked suitcase. Anything runny over 100 ml isn’t allowed through security, and jam counts as runny.'},
  {to: 'The morning', when: 'It’s tonight. The taxi comes at 6:40', brief: ['Five of these things you’ll still be using in the morning. If you pack them now, you’ll only take them out again.', 'There’s a note on your front door. Put them on that.'],
    note: true, pre: ['passport', 'wallet', 'keys'], items: [...FOUR, 'plug', 'meds', 'glasses', 'brush', 'change', 'shirts', 'shoes', 'book'],
    day: [
      {t: '05:50', p: 'Your bedroom', s: 'The alarm goes. You get dressed, brush your teeth, take your medicine and unplug your phone, all mostly asleep.', do: 'morning'},
      {t: '06:40', p: 'Your front door', s: 'The taxi is outside. Lock up.', ask: 'keys'},
      {t: '08:20', p: 'The departures board', s: 'Your gate is up there somewhere, in very small letters.', ask: 'glasses'},
      {t: '08:45', p: 'The gate', s: '“Boarding pass?” It’s on your phone.', ask: 'phone'},
      {t: '22:10', p: 'Where you’re staying', s: 'Teeth, then bed.', ask: 'brush'},
      {t: '22:15', p: 'Beside the bed', s: 'Your phone is at 6%.', ask: 'plug'},
      {t: '08:00', p: 'Breakfast, the next day', s: 'It’s time for your medicine.', ask: 'meds'}],
    habit: 'If you’ll still use it in the morning, write it down instead of packing it.', why: 'One short note, on the door, at eye level. You can walk past a bag, but you can’t leave without opening the door.'}
];
const HOLD = {
  later: [
    {p: 'Your seat', s: 'It’s time for your medicine.', ask: 'meds'}, {p: 'Your seat', s: 'The person beside you has started to hum.', ask: 'buds'}, {p: 'Your seat', s: 'Lunch turns out to be one biscuit.', ask: 'snack'},
    {p: 'Your seat', s: 'There’s a form to fill in, and the print is tiny.', ask: 'glasses'}, {p: 'Between flights', s: 'Your phone is at 9%, and every socket is taken.', ask: 'bank'}, {p: 'Your seat', s: 'The air is as dry as toast. Lip balm would be good.', ask: 'liquids'}],
  night: [
    {p: 'Where you’re staying', s: 'Teeth, then bed.', ask: 'brush'}, {p: 'Where you’re staying', s: 'Dinner is in ten minutes, and you smell of aeroplane.', ask: 'change'}, {p: 'Beside the bed', s: 'Your phone is at 5%.', ask: 'plug'}],
  next: [
    {p: 'The next day, the party', s: 'Everyone else has put theirs on the table.', ask: 'present'}, {p: 'The next day, the beach', s: 'It is very, very bright.', ask: 'sunbig'}, {p: 'The next day, a wet street', s: 'Your shoes are soaked through.', ask: 'shoes'}]
};
const PLACES = ['The city with the trams', 'The island', 'The wedding', 'The mountain town', 'Four days of meetings', 'The old friend’s house', 'The coast', 'The festival'];
function anyTrip(rnd = Math.random) {
  const pick = a => a[Math.floor(rnd() * a.length)], some = (a, n) => { a = [...a]; const o = []; while (n--) o.push(...a.splice(Math.floor(rnd() * a.length), 1)); return o; };
  const desk = rnd() < .5, late = rnd() < .5, clock = (list, ts) => list.map((m, i) => ({...m, t: ts[i]}));
  return {to: pick(PLACES), when: 'It’s tonight. The taxi comes at 6:40', made: true, note: true, pre: [],
    brief: ['Everything at once this time, and nothing is on you yet.', desk ? 'You’re handing the suitcase over at the desk.' : 'The suitcase stays with you, if there’s room on the plane.'],
    items: [...FOUR, 'meds', 'plug', 'bank', 'glasses', 'change', 'brush', 'liquids', 'snack', 'buds', 'shirts', 'shoes', 'present', 'book', ...(desk ? ['sunbig'] : [])],   // a suitcase that stays with you can't hold a big bottle
    day: [
      {t: '05:50', p: 'Your bedroom', s: 'The alarm goes. You get ready mostly asleep.', do: 'morning'},
      {t: '06:40', p: 'Your front door', s: 'The taxi is outside. Lock up.', ask: 'keys'},
      ...(desk ? [{t: '07:40', p: 'The bag desk', s: '“Any power banks or loose batteries in this one?”', do: 'desk'}] : []),
      {t: '08:05', p: 'Security', s: 'Your bags go through the machine. Someone looks at the screen for a while.', do: 'scan'},
      {t: '08:50', p: 'The gate', s: '“Passport, please.”', ask: 'passport'},
      ...(desk ? [] : [{t: '08:55', p: 'The gate', s: '“We’re full today, so the small suitcases are going in the hold. Take out any batteries, please.”', do: 'desk'}]),
      ...clock(some(HOLD.later, 3), ['10:20', '12:00', '13:45']),
      {t: '17:10', p: 'The suitcase belt', ...(late ? {s: 'The belt stops. Yours isn’t on it. “Tomorrow,” they say.', do: 'late'} : {s: 'Yours comes out first, which has never happened before.', do: 'back'})},
      {t: '17:40', p: 'A taxi', s: '“Card or phone?” Your phone has given up.', ask: 'wallet'},
      ...clock(some(HOLD.night, 2), ['20:30', '22:15']),
      {t: '11:00', ...pick(HOLD.next.filter(m => desk || m.ask !== 'sunbig')), back: true}],
    habit: 'Ask one question of each thing: when will I need it next?', why: 'Any minute now goes on you. Today goes in the day bag. Later goes in the suitcase. Tomorrow morning goes on the note.'};
}
// ---- rules, shared by the game and its tests
const turns = k => THINGS[k].w === THINGS[k].h ? 1 : 2;
const dims = (k, r) => r % 2 ? [THINGS[k].h, THINGS[k].w] : [THINGS[k].w, THINGS[k].h];
const size = k => THINGS[k].w * THINGS[k].h;
function pack(kit, W, H) {
  const list = [...kit].sort((a, b) => size(b) - size(a) || THINGS[b].w - THINGS[a].w), grid = Array(W * H).fill(0), out = {};
  let steps = 0;
  if (list.reduce((s, k) => s + size(k), 0) > W * H) return null;
  const go = n => {
    if (n === list.length) return true;
    if (++steps > 40000) return false;
    const k = list[n];
    for (let r = 0; r < turns(k); r++) { const [w, h] = dims(k, r);
      for (let y = 0; y + h <= H; y++) for (let x = 0; x + w <= W; x++) {
        const c = []; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) c.push((y + b) * W + x + a);
        if (c.some(i => grid[i])) continue;
        c.forEach(i => { grid[i] = 1; }); out[k] = {x, y, r};
        if (go(n + 1)) return true;
        c.forEach(i => { grid[i] = 0; });
      } }
    return false;
  };
  return go(0) ? out : null;
}
// A day in progress. at: thing -> 'me' | 'day' | 'case' | 'note' | 'out' | 'bin'
function begin(at) { return {at: {...at}, held: false, lost: 0, trouble: []}; }
function costs(d, m, k) { d.lost += m; const old = d.trouble.find(t => t.k === k); old ? old.m += m : d.trouble.push({k, m}); }
// Something happens to the bags. Returns what the player reads.
function happen(d, what, items) {
  const names = ks => ks.map(k => THINGS[k].n).join(', ').replace(/, ([^,]*)$/, ' and $1'), out = [], inCase = k => d.at[k] === 'case';
  if (what === 'morning') {
    const noted = items.filter(k => d.at[k] === 'note'), dug = items.filter(k => THINGS[k].use && ['me', 'day', 'case'].includes(d.at[k])), left = items.filter(k => THINGS[k].use && d.at[k] === 'out');
    for (const k of dug) { d.at[k] = 'out'; costs(d, 2, k); }
    if (noted.length) { for (const k of noted) d.at[k] = THINGS[k].home; out.push(['good', `The note on the door says ${names(noted)}. You read it with your hand on the handle, and put each one where it lives.`]); }
    if (dug.length) out.push(['bad', `You packed your ${names(dug)} last night, so you dug ${dug.length > 1 ? 'them' : 'it'} out again this morning. Nothing reminded you to put ${dug.length > 1 ? 'them' : 'it'} back.`]);
    if (left.length) out.push(['bad', `You had it all in your head last night. It’s not in your head now. Your ${names(left)} stayed at home.`]);
  }
  if (what === 'desk') {
    if (items.includes('bank') && inCase('bank')) { d.at.bank = 'day'; costs(d, 15, 'bank'); out.push(['bad', 'There’s a power bank at the very bottom. You kneel on the floor and unpack everything on top of it. It can’t go in the hold.']); } else out.push(['good', 'You can say no straight away.']);
    d.held = true;
  }
  if (what === 'scan') {
    const wet = ['sunbig', 'jam'].filter(k => items.includes(k) && (['me', 'day'].includes(d.at[k]) || (inCase(k) && !d.held)));
    for (const k of wet) { d.at[k] = 'bin'; costs(d, 5, k); }
    out.push(wet.length ? ['bad', `“This is over 100 ml.” Your ${names(wet)} ${wet.length > 1 ? 'go' : 'goes'} in the bin.`] : ['good', 'They wave you through.']);
  }
  if (what === 'hold') { d.held = true; out.push(['', 'You’ll see it again at the other end.']); }
  if (what === 'late') { d.held = true; out.push(['', 'So tonight you have what you’re carrying.']); }
  if (what === 'back') { d.held = false; out.push(['good', 'You have it back.']); }
  return out;
}
// The player says where a thing is. Returns {right, cls, text}.
function answer(d, k, where) {
  const at = d.at[k], t = THINGS[k], real = at === 'bin' || at === 'note' ? 'out' : at;
  if (where !== real) { costs(d, 3, k); return {right: false, cls: 'bad', text: {me: 'You pat every pocket. It isn’t on you.', day: 'You take everything out of the day bag. It isn’t there.', case: d.held ? 'It isn’t in there, now that you think about it.' : 'You open the suitcase on the floor. It isn’t in there.', out: 'No, you’re sure you brought it.'}[where]}; }
  const gone = real === 'out' || (real === 'case' && d.held);
  if (gone) { costs(d, t.lost[0], k); return {right: true, cls: 'bad', text: (real === 'out' ? at === 'bin' ? 'It went in the bin at security. ' : 'It’s at home. ' : 'It’s in the suitcase, and the suitcase isn’t here. ') + t.lost[1]}; }
  if (real === 'me') return {right: true, cls: 'good', text: 'It’s in your hand before they’ve finished asking.'};
  if (real === 'day') { if (t.home !== 'me') return {right: true, cls: 'good', text: 'You reach down, and there it is.'}; costs(d, 2, k); return {right: true, cls: 'bad', text: 'It’s in there somewhere. You dig, and people sigh.'}; }
  if (t.home === 'case') return {right: true, cls: 'good', text: 'It’s right where you packed it.'};
  costs(d, 8, k); return {right: true, cls: 'bad', text: 'You open the suitcase in the middle of the floor and hold your socks while you look.'};
}
if (typeof module !== 'undefined') module.exports = {THINGS, BAGS, TRIPS, FOUR, anyTrip, pack, begin, happen, answer, size, turns, dims};
