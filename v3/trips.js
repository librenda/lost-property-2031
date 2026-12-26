'use strict';
// ---- the things. w,h: squares they fill. days: how long they run on a charge (0 = never needs one).
// does: what they are good for, and passive: what they do even when flat.
const L_SHAPE = [[[0,0],[0,1],[1,1]], [[0,0],[1,0],[0,1]], [[0,0],[1,0],[1,1]], [[1,0],[0,1],[1,1]]];
const THINGS = {
  reader: {w:2, h:3, days:21, does:['read'], text:'A page that turns into any book you like, and still reads in full sun.'},
  book: {w:2, h:2, days:0, does:['read'], text:'One story, on paper. It has never once needed charging.'},
  slate: {w:3, h:3, days:6, does:['read','write'], text:'A wide page you can write on, with a pen that lives in its spine. It keeps every note.'},
  buds: {w:2, h:1, days:2, does:['talk'], text:'Two warm stones for two pairs of ears. You each speak your own language and both understand.'},
  glasses: {w:3, h:1, days:1, does:['hear'], text:'They write what people are saying along the bottom of the lens, as they say it.'},
  ring: {w:1, h:1, days:7, does:['fever'], text:'It turns amber the day before you fall ill.'},
  bottle: {w:1, h:3, days:5, does:['water'], text:'Fill it from any stream. When the band glows, it is safe to drink.'},
  stone: {w:2, h:1, days:0, does:['bed'], text:'Leave it by a kettle or on a sunny sill. It gives the heat back slowly, all night.'},
  jacket: {w:3, h:2, days:2, does:['bed','warm'], passive:['dry'], text:'It warms itself when the air turns cold. It sheds rain whether it is charged or not.'},
  umbrella: {w:1, h:4, days:0, does:['dry'], text:'Rain has not changed much, and neither has this.'},
  lamp: {w:2, h:2, cells:L_SHAPE, days:4, does:['light'], text:'It bends to where you are looking, and dims itself when you fall asleep.'},
  box: {w:2, h:2, days:3, does:['answers'], text:'Ask it anything, out loud. It does its own thinking, so it works where there is no signal.'},
  nose: {w:1, h:2, days:9, does:['food'], text:'Hold it over a plate. The small light turns red if there is anything in there you can’t eat.'},
  suncloth: {w:1, h:4, days:0, power:'sun', text:'Unroll it in the sun and it charges everything you brought. Under cloud it is just a cloth.'},
  crank: {w:2, h:2, days:0, power:'crank', text:'Ten minutes of winding each evening keeps one thing charged, in any weather.'},
  cell: {w:1, h:2, days:0, power:'cell', text:'A spare charge for everything you brought, once. Things run twice as long.'}
};
const OWN = {
  shirts: {w:3, h:2, text:'Shirts, folded by someone who cares about it.'},
  present: {w:2, h:2, text:'The present. It can’t be squashed, and it can’t be left.'},
  roll: {w:3, h:1, text:'A washbag, rolled tight.'},
  jam: {w:1, h:1, text:'Cherry jam. It was promised.'},
  blanket: {w:3, h:3, text:'The blanket. There is no arguing about the blanket.'}
};
const ALL = {...THINGS, ...OWN};
// ---- the needs: how a letter asks, and how the postcard answers
const NEEDS = {
  read: {ask:'I can’t sleep without a few pages of something first.', ok:'I read every night until my eyes gave up.', no:'I had nothing to read, so I read the safety notice. Eleven times.', flat:'My book went blank halfway through a chapter. I will never know.'},
  write: {ask:'I want to draw what I see and write notes beside it.', ok:'I filled page after page, all of it in one place.', no:'I had nowhere to write any of it down, and I have already forgotten the good parts.', flat:'The page I was writing on ran flat, with the best days still to come.'},
  talk: {ask:'We don’t share a language, and this time I would like to talk properly.', ok:'We talked for hours, each in our own words.', no:'We smiled at each other a great deal. It isn’t the same.', flat:'We talked and talked, and then the little stones went quiet in the middle of a story.'},
  hear: {ask:'My hearing isn’t good, and there will be a crowd all talking at once.', ok:'I followed every word, even the whispered ones.', no:'I nodded through every speech and laughed in the wrong places.', flat:'The words along my glasses stopped on the second day, just before the speeches.'},
  fever: {ask:'I fall ill when I travel, and I would like a day’s warning.', ok:'It went amber once. I rested, and that was the end of it.', no:'I was ill by the third day, and I never saw it coming.', flat:'The ring had gone flat by the time I needed it.'},
  water: {ask:'The only water comes straight from outdoors.', ok:'I drank from the stream every morning, and it was the best water I have ever had.', no:'I boiled every drop, and it still tasted of leaves.', flat:'The bottle stopped glowing before the end, so I went thirsty and careful.'},
  bed: {ask:'I am told the beds are freezing.', ok:'I slept warm to my toes.', no:'I slept in everything I owned, including the bag.', flat:'I was warm for the first nights and not for the rest.'},
  warm: {ask:'I will be outdoors in the cold from morning till night.', ok:'I was outside from dawn to dark and never felt the wind.', no:'I saw most of it through a window, wrapped in a curtain.', flat:'My coat went cold on the mountain, and so did I.'},
  dry: {ask:'It is going to rain. It always does.', ok:'It poured, and I arrived dry.', no:'I arrived looking like something from the river.', flat:''},
  light: {ask:'There isn’t a single lamp in the place.', ok:'I had a pool of light wherever I sat.', no:'After sunset I went about by touch. I have a bruise to show you.', flat:'The light gave out before the trip did, and I finished it by touch.'},
  answers: {ask:'There is no signal, and I will have a hundred questions.', ok:'It answered everything I asked, out there with nothing else around.', no:'I came home with all one hundred questions.', flat:'It stopped answering after a few days, just as my questions got good.'},
  food: {ask:'I can’t eat nuts, and nobody ever remembers to tell me.', ok:'It blushed at the cake. I had the cheese instead, and a lovely evening.', no:'I ate plain bread the whole time, to be on the safe side.', flat:'By the last days I was back to guessing, so I ate bread.'}
};
const TRIPS = [
  {who:'Mara', to:'The night train', bag:[5,4], nights:2, sun:false, sockets:true, own:['shirts','present'], needs:['read','dry'], say:'I am going to see an old friend, two nights on the sleeper. There is a socket by the bunk.'},
  {who:'Lia', to:'Grandmother’s village', bag:[5,4], nights:4, sun:true, sockets:false, own:['shirts','jam'], needs:['talk','fever','read'], say:'It is just my grandmother, her goats and a great deal of sunshine. The house has never been wired.'},
  {who:'Sol', to:'The wedding on the island', bag:[6,4], nights:3, sun:false, sockets:false, own:['shirts','present'], needs:['hear','food','dry'], say:'They are getting married in a tent on an island, so there is nothing to plug into.'},
  {who:'Theo', to:'The boat to the ice', bag:[6,5], nights:8, sun:true, sockets:false, own:['shirts','roll'], needs:['write','answers','water'], say:'Eight days on a small sailing boat, counting birds. It is bright up there almost all night.'},
  {who:'Ines', to:'The hut above the clouds', bag:[6,5], nights:6, sun:false, sockets:false, own:['blanket'], needs:['light','warm','water'], say:'Six nights in a stone hut. It sits just inside the cloud, whatever the name says.'},
  {who:'Rui', to:'The long way round', bag:[6,5], nights:10, sun:true, sockets:false, own:['shirts','present'], needs:['talk','fever','light','read','bed'], say:'Ten nights, a different farmhouse each time, and a different country every other day. It should be sunny all the way.'}
];
// ---- rules, shared by the game and its tests
const shape = (k, r) => { const t = ALL[k]; if (t.cells) return t.cells[r % 4]; const [w, h] = r % 2 ? [t.h, t.w] : [t.w, t.h], c = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) c.push([x, y]); return c; };
const turns = k => ALL[k].cells ? 4 : ALL[k].w === ALL[k].h ? 1 : 2;
const size = k => shape(k, 0).length;
// Which needs a set of things meets: 'ok', 'flat' (ran out of charge) or 'no'.
function judge(trip, kit) {
  const spare = kit.includes('cell') ? 2 : 1, sun = trip.sockets || (trip.sun && kit.includes('suncloth'));
  const lasts = k => !THINGS[k].days || sun || THINGS[k].days * spare >= trip.nights;
  const score = wound => Object.fromEntries(trip.needs.map(n => {
    let r = 'no';
    for (const k of kit) { const t = THINGS[k]; if (!t) continue; if (t.passive?.includes(n)) r = 'ok'; else if (t.does?.includes(n)) { if (lasts(k) || k === wound) r = 'ok'; else if (r === 'no') r = 'flat'; } }
    return [n, r];
  }));
  const tries = kit.includes('crank') ? kit.filter(k => THINGS[k]?.days) : [];
  let best = score(null), good = r => Object.values(r).filter(v => v === 'ok').length, wound = null;
  for (const k of tries) { const r = score(k); if (good(r) > good(best)) { best = r; wound = k; } }
  return {needs: best, wound, all: good(best) === trip.needs.length};
}
// Find a way to fit everything, or null.
function pack(kit, W, H) {
  const list = [...kit].sort((a, b) => size(b) - size(a)), grid = Array(W * H).fill(0), out = {};
  let steps = 0;
  const go = n => {
    if (n === list.length) return true;
    if (++steps > 60000) return false;
    const k = list[n];
    for (let r = 0; r < turns(k); r++) { const c = shape(k, r);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!c.every(([a, b]) => x + a < W && y + b < H && !grid[(y + b) * W + x + a])) continue;
        c.forEach(([a, b]) => { grid[(y + b) * W + x + a] = 1; }); out[k] = {x, y, r};
        if (go(n + 1)) return true;
        c.forEach(([a, b]) => { grid[(y + b) * W + x + a] = 0; });
      } }
    return false;
  };
  return list.reduce((s, k) => s + size(k), 0) <= W * H && go(0) ? out : null;
}
// The smallest kits that meet every need and fit the bag.
function solve(trip, most = 1) {
  const [W, H] = trip.bag, room = W * H - trip.own.reduce((s, k) => s + size(k), 0);
  const useful = Object.keys(THINGS).filter(k => THINGS[k].power || [...(THINGS[k].does || []), ...(THINGS[k].passive || [])].some(n => trip.needs.includes(n)));
  const kits = [];
  for (let m = 1; m < 1 << useful.length; m++) { const kit = useful.filter((_, i) => m >> i & 1), a = kit.reduce((s, k) => s + size(k), 0); if (a <= room && judge(trip, kit).all) kits.push([a, kit]); }
  kits.sort((p, q) => p[0] - q[0]);
  const found = [];
  for (const [a, kit] of kits) { const at = pack([...trip.own, ...kit], W, H); if (at) { found.push({kit, at, spare: room - a}); if (found.length >= most) break; } }
  return found;
}
const PEOPLE = ['Dev','Noor','Agnes','Kofi','Yuki','Elin','Tomas','Bea','Mr Okafor','Pilar','Anouk','Sami'];
const PLACES = ['The lighthouse','The salt flats','The last stop on the line','The orchard in October','The house on stilts','The monastery guest room','The canal boat','The weather station','The island with one shop','The forest school','The border market','The observatory'];
function madeUp(rnd = Math.random) {
  const pick = a => a[Math.floor(rnd() * a.length)], some = (a, n) => { a = [...a]; const o = []; while (n--) o.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return o; };
  for (let tries = 0; tries < 400; tries++) {
    const bag = pick([[5,4],[6,4],[6,5]]), trip = {who: pick(PEOPLE), to: pick(PLACES), bag, nights: 2 + Math.floor(rnd() * 9), sun: rnd() < .5, sockets: rnd() < .15, own: some(Object.keys(OWN), rnd() < .5 ? 1 : 2), needs: some(Object.keys(NEEDS), bag[1] === 5 ? 4 : 3), made: true};
    if (trip.sun && trip.needs.includes('dry')) continue;
    if (trip.sockets && ['answers','light'].some(n => trip.needs.includes(n))) continue;
    const s = solve(trip, 1)[0]; if (!s || s.spare > 4) continue;
    trip.say = `I am away for ${trip.nights} nights and I have packed badly every time so far.`;
    return trip;
  }
  return TRIPS[2];
}
if (typeof module !== 'undefined') module.exports = {THINGS, OWN, ALL, NEEDS, TRIPS, shape, turns, size, judge, pack, solve, madeUp};
