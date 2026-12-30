'use strict';
if (typeof require !== 'undefined' && typeof solve === 'undefined') Object.assign(globalThis, require('./rules.js'));
// A night's rooms. Each is built from strips, left to right: floor, something in the way, more floor.
// strips: a number is that many columns of floor. d, w, c: three columns of dark, drips or creaky boards. L cupboard door, M shutter, P gate, K a gap the cat sleeps in.
// things: [what, which piece of floor]. want: [what, which piece of floor]. x: the piece the cleaner starts on.
const ROOMS = [
  {n: 'The back bedroom', who: 'Pia', strips: [3, 'd', 3], things: [['lamp', 0], ['glasses', 0]], want: [['glasses', 1]], seed: 25,
    say: 'Pia can’t find a thing without her glasses, so they need to be by the bed. It’s dark over there, and you won’t roll into the dark. The lamp helps.', idea: 'You can only carry one thing. But the lamp still shines when you’ve put it down.', won: 'Pia puts her glasses on before she’s opened her eyes.'},
  {n: 'The hall', who: 'Sol', strips: [2, 'w', 3], things: [['umbrella', 1], ['shoes', 1]], want: [['shoes', 0], ['umbrella', 0]], x: 1, seed: 25,
    say: 'The roof’s dripping again. Sol’s shoes and the umbrella both belong by the front door.', idea: 'Leave the umbrella open in the middle of the drips. It’ll keep the squares around it dry until you come back for it.', won: 'Sol goes out in dry shoes, under a dry umbrella, and says nothing about it.'},
  {n: 'The landing', who: 'The baby', strips: [3, 'K', 4], things: [['basket', 0], ['bear', 0]], want: [['bear', 1]], seed: 18,
    say: 'The baby’s bear is on the wrong side of the cat. The cat isn’t moving for you.', idea: 'Cats like a basket. It only has to be near enough to notice.', won: 'The baby wakes up, finds the bear, and tells it everything.'},
  {n: 'The long corridor', who: 'Grandad', strips: [2, 'c', 2, 'd', 2], things: [['stones', 0], ['lamp', 1], ['book', 0]], want: [['book', 2]], seed: 19,
    say: 'Grandad sleeps with his door open, and the boards creak. The stones hush everything around them. His book goes at the far end.', idea: 'One strip needs the stones and one needs the lamp. Leave each where it’s useful, then go back for the book.', won: 'Grandad finds his page. He thinks he left it there himself.'},
  {n: 'The kitchen', who: 'Ines', strips: [3, 'L', 2, 'w', 2], things: [['keys', 0], ['umbrella', 1], ['bottle', 0]], want: [['bottle', 2]], seed: 3,
    say: 'Ines wants her water bottle by the back door. The kitchen is locked, and the sink has been left dripping.', idea: 'Once a door’s unlocked, it stays unlocked. You can leave the keys anywhere.', won: 'Ines fills the bottle and is only four minutes late.'},
  {n: 'The laundry', who: 'The twins', strips: [3, 'P', 3], plate: 1, things: [['basket', 0], ['bear', 0], ['shoes', 1]], want: [['bear', 1], ['shoes', 0]], seed: 2,
    say: 'The gate only opens while something’s sitting on the round plate. There’s one bear and one pair of shoes to swap over.', idea: 'Anything will hold the plate down. It doesn’t have to be you.', won: 'The twins each have the right thing, and argue about something else.'},
  {n: 'The workshop', who: 'Aunt Roz', strips: [2, 'd', 3, 'M', 2], things: [['lamp', 0], ['bank', 0], ['glasses', 0]], want: [['glasses', 2]], seed: 30,
    say: 'Aunt Roz’s shutter needs power, and there’s a socket for a battery beside it. Her glasses go on the bench behind it.', idea: 'The battery has to stay in the socket, so you’ll cross the dark more than once.', won: 'The shutter’s up when Roz comes down. She pats it.'},
  {n: 'The attic stairs', who: 'Pia, again', strips: [2, 'w', 2, 'K', 3], things: [['umbrella', 0], ['basket', 0], ['book', 0]], want: [['book', 2], ['umbrella', 2]], seed: 12,
    say: 'Pia’s reading in the attic tomorrow. She’ll want her book, and it’s going to rain, so she’ll want the umbrella too.', idea: 'The umbrella is the last thing to cross, because everything else needs it.', won: 'It rains on the attic all day. Pia reads the whole book.'},
  {n: 'The nursery', who: 'The baby', strips: [2, 'c', 2, 'P', 2], plate: 1, cat: 1, things: [['stones', 0], ['basket', 0], ['bear', 0]], want: [['bear', 2], ['stones', 2]], seed: 5,
    say: 'The bear’s gone walking again. The baby likes the stones beside the bed as well, so it stays quiet.', idea: 'You’ve got a cat that will sit wherever the basket is. A cat weighs plenty.', won: 'The baby sleeps until eight. Nobody can believe it.'},
  {n: 'The whole ground floor', who: 'Everybody', strips: [2, 'd', 2, 'w', 2], things: [['lamp', 0], ['umbrella', 0], ['glasses', 0], ['shoes', 0]], want: [['glasses', 2], ['shoes', 2]], seed: 28,
    say: 'It’s nearly light. Two things to go all the way across, and then you can go back under the stairs.', idea: 'Make the whole path safe first, starting at this end. Then carry things along it.', won: 'Everything is where they’ll look for it.'}
];
const rand = seed => { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const H = 6;
function build(L, seed) {
  const r = rand(seed * 7919 + 13), pick = n => Math.floor(r() * n), cols = [], floor = [], R = {h: H, things: [], want: [], cat: null}; let gap;
  for (const s of L.strips) {
    if (typeof s === 'number') { floor.push([cols.length, s]); for (let i = 0; i < s; i++) cols.push(Array(H).fill('.')); }
    else if ('dwc'.includes(s)) for (let i = 0; i < 3; i++) cols.push(Array(H).fill(s));
    else { gap = 1 + pick(H - 2); const c = Array(H).fill('#'); c[gap] = s === 'K' ? '.' : s; if (s === 'K') R.cat = [cols.length, gap]; cols.push(c); }
  }
  R.w = cols.length; const used = new Set(R.cat ? [R.cat.join()] : []), free = z => { for (let n = 0; n < 200; n++) { const [x0, w] = floor[z], x = x0 + pick(w), y = pick(H); if (cols[x][y] === '.' && !used.has(x + ',' + y)) { used.add(x + ',' + y); return [x, y]; } } return null; };
  // Wall ends, plates and sockets go beside the gate they work.
  L.strips.forEach((s, i) => { if (s === 'M' || s === 'P') { const f = free((L.strips.slice(0, i).filter(q => typeof q === 'number').length) - 1); if (f) cols[f[0]][f[1]] = s === 'M' ? 's' : 'p'; } });
  if (L.cat) R.cat = free(floor.length - 2); const st = free(L.x || 0); if (!st || L.cat && !R.cat) return null; [R.x, R.y] = st;
  for (const [k, z] of L.things) { const f = free(z); if (!f) return null; R.things.push([k, ...f]); } for (const [k, z] of L.want) { const f = free(z); if (!f) return null; R.want.push([k, ...f]); }
  // A few bits of furniture, never in a strip.
  for (let i = 0; i < 1 + floor.length; i++) { const f = free(pick(floor.length)); if (f && r() < .8) cols[f[0]][f[1]] = 'f'; }
  R.map = Array.from({length: H}, (_, y) => cols.map(c => c[y]).join('')); return R;
}
// Look through some layouts and keep the one that needs the most thought, without being long to walk.
function best(L, from = 1, tries = 14) { let b = null; for (let s = from; s < from + tries; s++) { const R = build(L, s); if (!R) continue; const a = solve(R); if (!a || a.len < 0) continue; const uses = a.uses, v = uses * 5 - Math.abs(a.len - (L.len || 40)) * .2; if (!b || v > b.v) b = {R, v, len: a.len, uses, seed: s}; } return b; }
function anyRoom(seed) {
  const r = rand(seed), pick = a => a[Math.floor(r() * a.length)], TOOL = {d: 'lamp', w: 'umbrella', c: 'stones', L: 'keys', M: 'bank', K: 'basket', P: null}, hard = ['d', 'w', 'c'], a = pick(hard), b = pick([...hard.filter(x => x !== a), 'L', 'M', 'K', 'P']), strips = r() < .5 || b === 'M' || b === 'P' ? [2, a, 3, b, 2] : [3, b, 2, a, 2];
  const goods = ['glasses', 'shoes', 'bear', 'book', 'bottle'].sort(), g1 = pick(goods), g2 = pick(goods.filter(x => x !== g1)), things = [[TOOL[strips[1]], 0]]; if (TOOL[strips[3]]) things.push([TOOL[strips[3]], r() < .5 ? 0 : 1]); else things.push([g2, 0]); things.push([g1, 0]);
  const want = [[g1, 2]]; if (r() < .4 && a !== 'K') want.push([TOOL[a], 2]);
  return {n: pick(['Next door', 'The house on the corner', 'Number 9', 'The flat upstairs', 'The boathouse', 'The old school']), who: 'Somebody', strips, things, want, made: 1, say: 'A different house. Everybody’s asleep here too.', idea: 'Which thing do you need to cross with, and which can you leave in the middle?', won: 'In the morning, somebody finds it straight away.'};
}
const OTHERS = [[977,3],[2931,1],[3908,3],[4885,3],[5862,1],[6839,2],[7816,3],[8793,1],[9770,3],[10747,1],[11724,3],[12701,3],[13678,1],[14655,2],[15632,3],[16609,1],[17586,2],[18563,3],[19540,3],[20517,3],[21494,3],[22471,3],[23448,3],[24425,2],[25402,3],[26379,2],[27356,2],[28333,1],[29310,1],[30287,3],[31264,3],[32241,3],[34195,3],[35172,3],[36149,3],[38103,2],[39080,3],[40057,3],[41034,3],[42011,3],[42988,3],[43965,3],[44942,2],[45919,3],[46896,3],[47873,3],[48850,3],[49827,3],[50804,3],[51781,2],[52758,3],[53735,3],[54712,2],[55689,3],[56666,1],[57643,2],[58620,1],[59597,3],[60574,3],[61551,3]];
if (typeof module !== 'undefined') module.exports = {ROOMS, build, best, anyRoom, rand, OTHERS};
