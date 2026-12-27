'use strict';
// Where everything sits inside each object, in units on a 12 by 8 board with the origin in the middle and y up.
const LAYOUT = {"lamp": {"parts": {"cell": [-3.1, 1.4], "contact": [-0.75, 1.4], "switch": [1.25, 1.4], "join": [3.35, 1.4], "board": [2.55, -1.35], "light": [-2.1, -1.35]}, "wires": [[[-1.8, 1.4], [-1.3, 1.4]], [[-0.2, 1.4], [0.6, 1.4]], [[1.9, 1.4], [3.0, 1.4]], [[3.7, 1.4], [4.3, 1.2], [4.4, -1.0], [4.0, -1.35], [3.5, -1.35]], [[1.6, -1.35], [0.2, -1.1], [-0.4, -1.6], [-1.2, -1.35]]], "tests": {"cell": [-1.55, 1.4], "contact": [0.2, 1.4], "switch": [2.45, 1.4], "join": [4.4, 0.1], "board": [0.4, -1.18]}, "screws": [[-4.45, 2.35], [4.45, 2.35], [-4.45, -2.35], [4.45, -2.35]]}, "page": {"parts": {"cell": [-3.1, 1.4], "contact": [-0.75, 1.4], "switch": [1.25, 1.4], "join": [3.35, 1.4], "board": [2.55, -1.35], "light": [-2.1, -1.35]}, "wires": [[[-1.8, 1.4], [-1.3, 1.4]], [[-0.2, 1.4], [0.6, 1.4]], [[1.9, 1.4], [3.0, 1.4]], [[3.7, 1.4], [4.3, 1.2], [4.4, -1.0], [4.0, -1.35], [3.5, -1.35]], [[1.6, -1.35], [0.2, -1.1], [-0.4, -1.6], [-1.2, -1.35]]], "tests": {"cell": [-1.55, 1.4], "contact": [0.2, 1.4], "switch": [2.45, 1.4], "join": [4.4, 0.1], "board": [0.4, -1.18]}, "screws": [[-4.45, 2.45], [4.45, 2.45], [-4.45, -2.45], [4.45, -2.45]]}, "box": {"parts": {"cell": [-3.1, 1.4], "contact": [-0.75, 1.4], "switch": [1.25, 1.4], "board": [3.2, 0.1], "speaker": [0.75, -1.05], "join": [-1.35, -1.9], "light": [-3.3, -1.15]}, "wires": [[[-1.8, 1.4], [-1.3, 1.4]], [[-0.2, 1.4], [0.6, 1.4]], [[1.9, 1.4], [2.9, 1.7], [3.3, 1.35], [3.3, 0.9]], [[3.2, -0.7], [3.1, -1.2], [2.5, -1.4], [1.6, -1.15]], [[3.2, -0.7], [3.1, -1.7], [2.2, -2.35], [0.2, -2.35], [-0.6, -2.05], [-1.0, -1.9]], [[-1.7, -1.9], [-2.2, -1.75], [-2.5, -1.4]]], "tests": {"cell": [-1.55, 1.4], "contact": [0.2, 1.4], "switch": [2.75, 1.68], "board": [3.2, -0.95], "join": [-2.12, -1.78]}, "screws": [[-4.45, 2.4], [4.45, 2.4], [-4.45, -2.4], [4.45, -2.4]]}, "nose": {"parts": {"cell": [-3.1, 1.4], "contact": [-0.75, 1.4], "switch": [1.25, 1.4], "board": [3.2, 0.1], "fan": [0.75, -1.05], "join": [-1.35, -1.9], "light": [-3.3, -1.15]}, "wires": [[[-1.8, 1.4], [-1.3, 1.4]], [[-0.2, 1.4], [0.6, 1.4]], [[1.9, 1.4], [2.9, 1.7], [3.3, 1.35], [3.3, 0.9]], [[3.2, -0.7], [3.1, -1.2], [2.5, -1.4], [1.6, -1.15]], [[3.2, -0.7], [3.1, -1.7], [2.2, -2.35], [0.2, -2.35], [-0.6, -2.05], [-1.0, -1.9]], [[-1.7, -1.9], [-2.2, -1.75], [-2.5, -1.4]]], "tests": {"cell": [-1.55, 1.4], "contact": [0.2, 1.4], "switch": [2.75, 1.68], "board": [3.2, -0.95], "join": [-2.12, -1.78]}, "screws": [[-4.3, 2.3], [4.3, 2.3], [-4.3, -2.3], [4.3, -2.3]]}, "stone": {"parts": {"cell": [-2.0, 1.25], "contact": [0.3, 1.25], "switch": [2.3, 1.25], "join": [2.9, -0.9], "coil": [-0.75, -1.2]}, "wires": [[[-0.7, 1.25], [-0.25, 1.25]], [[0.85, 1.25], [1.65, 1.25]], [[2.95, 1.25], [3.7, 0.95], [3.75, -0.4], [3.25, -0.9]], [[2.55, -0.9], [1.7, -1.2], [0.5, -1.2]]], "tests": {"cell": [-0.48, 1.25], "contact": [1.25, 1.25], "switch": [3.75, 0.35], "join": [1.7, -1.18]}, "screws": [[-3.6, 1.4], [3.6, 1.4], [-3.6, -1.4], [3.6, -1.4]]}};
// ---- the parts. fix: what mends it. bad / ok: what you see underneath.
const PARTS = {
  cell: {n: 'battery', w: 2.6, h: 1.3, fix: 'swap', ok: 'A battery, with all four lights on. It’s full.', bad: 'A battery. All four lights are out, and charging it doesn’t bring them back. It’s worn out.', puff: 'The battery has swollen up like a cushion.'},
  contact: {n: 'spring contact', w: 1.1, h: 1.2, fix: 'clean', ok: 'The spring that presses on the battery. Clean and bright.', bad: 'The spring that presses on the battery. An old battery leaked here once, and it’s crusted green and white.'},
  switch: {n: 'button', w: 1.3, h: 1.3, fix: 'clean', ok: 'The button. It clicks the way it should.', bad: 'The button. Something sweet dried on it a long time ago, and it’s stuck halfway.'},
  join: {n: 'joint', w: .8, h: .8, fix: 'join', ok: 'Two wires meet here in a neat drop of solder.', bad: 'Two wires should meet here. One has come away.', loose: 'Two wires should meet here. One is only resting against the other.'},
  board: {n: 'circuit board', w: 1.9, h: 1.6, fix: 'swap', ok: 'The circuit board. It does the thinking, and nothing on it looks upset.', bad: 'The circuit board. The big chip has burnt, and it smells like it.'},
  light: {n: 'light', w: 1.8, h: 1.8, fix: 'swap', ok: 'The light. Seven small squares, all of them clean and yellow.', bad: 'The light. All seven squares have gone black.'},
  speaker: {n: 'speaker', w: 1.8, h: 1.8, fix: 'swap', ok: 'The speaker. The paper is smooth all the way round.', bad: 'The speaker. The paper has torn.'},
  fan: {n: 'little fan', w: 1.8, h: 1.8, fix: 'clean', ok: 'The fan that draws the air in. It spins if you breathe on it.', bad: 'The fan that draws the air in. It’s packed solid with fluff.'},
  coil: {n: 'heating wire', w: 2.5, h: 1.4, fix: 'swap', ok: 'The heating wire, bent back and forth. No breaks.', bad: 'The heating wire. It has burnt through in the middle.'}
};
const PATH = {lamp: ['cell', 'contact', 'switch', 'join', 'board', 'light'], page: ['cell', 'contact', 'switch', 'join', 'board', 'light'], stone: ['cell', 'contact', 'switch', 'join', 'coil'], box: ['cell', 'contact', 'switch', 'board'], nose: ['cell', 'contact', 'switch', 'board']};
const ENDS = {lamp: ['light'], page: ['light'], stone: ['coil'], box: ['speaker', 'light'], nose: ['fan', 'light']};
const THING = {
  lamp: {does: 'A light that swings round to wherever you’re looking.', on: 'It swings round, finds you, and lights up your hands.'},
  page: {does: 'One page that can be any book you like.', on: 'The page fills with words, right where you left off.'},
  stone: {does: 'A stone that keeps a bed warm all night.', on: 'The line across it glows, and it’s warm by the time you’ve put your tools away.'},
  box: {does: 'A box you can ask anything. It does its own thinking.', on: '“Good morning,” it says. “You’ve been gone a while.”'},
  nose: {does: 'It smells a plate of food and tells you what you can’t eat.', on: 'It takes one sniff of your sandwich, and the light turns green.'}
};
// ---- how it works. broken: part -> 'bad' | 'loose' | 'puff'
const feeds = (o, p) => PATH[o].includes(p) ? PATH[o].slice(0, PATH[o].indexOf(p)) : p === 'light' && ENDS[o].length > 1 ? [...PATH[o], 'join'] : [...PATH[o]];   // everything power passes through before it
const parts = o => Object.keys(LAYOUT[o].parts);
// What a test just after a part shows: 'yes', 'no' or 'flicker'.
function probe(o, broken, after) { const line = [...feeds(o, after), after].map(p => broken[p]).filter(Boolean); return !line.length ? 'yes' : line.every(b => b !== 'bad') ? 'flicker' : 'no'; }
const works = (o, broken, end) => ![...feeds(o, end), end].some(p => broken[p]);
const mended = (o, broken) => ENDS[o].every(e => works(o, broken, e)) && !Object.keys(broken).length;
// ---- the jobs
const JOBS = [
  {o: 'lamp', who: 'Mina', broken: {contact: 'bad'}, say: ['It’s been in a drawer for two years. Now nothing happens when I press the button.'], tip: 'Take the lid off, then touch the gold dots. A dot lights up if power gets that far.',
    habit: 'Follow the power until it stops.', why: 'Power starts at the battery and goes from part to part. The trouble is between the last place that has power and the first place that doesn’t.'},
  {o: 'page', who: 'Walt', broken: {board: 'bad'}, say: ['There was a small pop, and then no page. I was four pages from the end.'], tip: 'Five dots this time. You don’t have to start at the battery.',
    habit: 'Start in the middle.', why: 'If the middle has power, everything before it is fine. If it doesn’t, everything after it can wait. Either way, one test rules out about half.'},
  {o: 'box', who: 'Priya', broken: {speaker: 'bad'}, say: ['The light still comes on when I talk to it. It just won’t answer me any more.'], tip: 'The power splits in two after the circuit board. One branch goes to the voice, the other to the light.',
    habit: 'What still works tells you where not to look.', why: 'If the light comes on, the battery, the button and the board are all doing their jobs. Write down what works before you open anything.'},
  {o: 'stone', who: 'Otto', broken: {join: 'loose'}, say: ['It works if I tap it. Then I turn over in bed, and it stops.'], tip: 'Watch the dots. Some of them can’t make up their minds.',
    habit: 'If it comes and goes, something is loose.', why: 'A worn-out part stays broken. A loose wire changes its mind when you move it, so wiggle one end at a time until you find it.'},
  {o: 'nose', who: 'Bette', broken: {fan: 'bad'}, say: ['It lights up, but it can’t smell a thing. I put it next to an onion.', 'Do I need a new one? I keep it in my coat pocket.'], tip: 'You have new parts in the drawer, but they aren’t always the answer.',
    habit: 'Clean it before you replace it.', why: 'Fluff, crumbs, dried drinks and old battery crust stop a lot of good machines. A brush and ten minutes cost nothing.'},
  {o: 'lamp', who: 'Sten', broken: {cell: 'puff'}, say: ['It still works, some of the time. But the lid doesn’t sit flat any more.', 'I’ve been pressing it down with a book.'], tip: 'Look before you touch.',
    habit: 'Know when to stop.', why: 'A swollen battery can catch fire if it’s pressed, pierced or charged. Stop using it, keep it away from anything that burns, and ask your local hazardous waste centre. It never goes in the bin.'}
];
const TELL = {
  cell: ['It used to last all week. Then a day. Then an hour.', 'I left it charging all night, and it still does nothing.'], contact: ['It’s been in the cellar since the last batteries leaked.', 'It was fine when I put it away. That was three winters ago.'],
  switch: ['The button feels crunchy.', 'Somebody’s juice may have been involved.'], join: ['It fell off the table. It was a small table.', 'It stopped when my brother sat on it.'], loose: ['It works if I hold it at an angle.', 'It works until I put it down.'],
  board: ['There was a pop, and a smell.', 'It got very hot, and then it got very quiet.'], light: ['It got dimmer and dimmer, and then it stopped.', 'It flashed once, very brightly.'], coil: ['It got too hot one night, and it’s been cold ever since.', 'There’s a small brown mark on it.'],
  speaker: ['It went crackly, and then it went quiet.', 'My daughter posted a coin through the slots.'], fan: ['We have two cats.', 'It lives at the bottom of my bag.'], puff: ['The lid has started to lift at one side.', 'It’s got fatter. Can they get fatter?']
};
const VAGUE = ['I don’t know what happened. I didn’t do anything.', 'It just stopped.', 'My neighbour says you’re good at this.', 'I can’t throw it away. It was my mother’s.'];
const OWNERS = ['Ama', 'Jules', 'Mr Finch', 'Tove', 'Ravi', 'Celia', 'Bo', 'Mrs Adeyemi', 'Lucho', 'Hanne', 'Ines', 'Dov'];
function state(o, broken) {   // what the owner can see without opening it
  const good = ENDS[o].filter(e => works(o, broken, e)), dead = ENDS[o].filter(e => !works(o, broken, e)), word = {light: 'the light', speaker: 'the voice', fan: 'the sniffing', coil: 'the heat'};
  if (Object.values(broken).every(b => b !== 'bad') && Object.keys(broken).length) return good.length ? `${word[dead[0]][0].toUpperCase() + word[dead[0]].slice(1)} comes and goes. The rest is fine.` : 'It comes and goes.';
  return good.length && dead.length ? `${word[good[0]][0].toUpperCase() + word[good[0]].slice(1)} still works, but ${word[dead[0]]} doesn’t.` : dead.length ? 'Nothing happens when I press the button.' : 'It works, for now.';
}
function anyJob(last, rnd = Math.random) {
  const pick = a => a[Math.floor(rnd() * a.length)], o = pick(Object.keys(PATH).filter(k => k !== last)), broken = {}, first = pick(parts(o)), kind = p => p === 'join' && rnd() < .5 ? 'loose' : p === 'cell' && rnd() < .4 ? 'puff' : 'bad';
  broken[first] = kind(first);
  if (broken[first] !== 'puff' && rnd() < .25) { const p = pick(parts(o).filter(q => q !== first && q !== 'cell')); broken[p] = 'bad'; }
  const hint = pick(TELL[broken[first] === 'bad' ? first : broken[first]]), two = Object.keys(broken).length > 1;
  return {o, broken, who: pick(OWNERS), made: true, say: [state(o, broken), rnd() < .6 ? hint : pick(VAGUE)], tip: two ? 'This one may have more than one thing wrong with it.' : '',
    habit: broken[first] === 'puff' ? 'Know when to stop.' : two ? 'Test again after every repair.' : 'Listen, test, look, clean. Then replace.', why: broken[first] === 'puff' ? 'A swollen battery isn’t a repair. Leave it alone, keep it away from anything that burns, and ask your local hazardous waste centre.' : two ? 'One fault can hide behind another. When a repair doesn’t bring it back, the repair may still have been right.' : 'In that order, because each step is cheaper than the next one.'};
}
if (typeof module !== 'undefined') module.exports = {LAYOUT, PARTS, PATH, ENDS, JOBS, parts, probe, works, mended, anyJob, feeds, state};
