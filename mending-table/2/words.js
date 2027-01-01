'use strict';
const NAMES = ['Mina', 'Walt', 'Priya', 'Otto', 'Bette', 'Sten', 'Ama', 'Jules', 'Finch', 'Tove', 'Ravi', 'Celia', 'Bo', 'Adi', 'Lucho', 'Hanne', 'Ines', 'Dov', 'Kit', 'Marit', 'Omar', 'Pip', 'Noor', 'Gus', 'Lena', 'Yuki', 'Rosa'];
const THING = {
  lamp: {n: 'lamp', does: 'A light that swings round to wherever you’re looking', on: 'It swings round, finds you, and lights up your hands.'}, page: {n: 'page', does: 'One page that can be any book you like', on: 'The page fills with words, right where they left off.'},
  stone: {n: 'stone', does: 'A stone that keeps a bed warm all night', on: 'The line across it glows, and it’s already getting warm.'}, box: {n: 'box', does: 'A box you can ask anything. It does its own thinking', on: '“Good morning,” it says. “You’ve been gone a while.”'},
  nose: {n: 'tasting spoon', does: 'It smells a plate of food and tells you what you can’t eat', on: 'It takes one sniff of a sandwich, and the light turns green.'}
};
// What people say. Each line fits one kind of trouble.
const SAY = {
  cell: ['It used to last all week. Then a day. Then an hour.', 'I charge it all night, and it’s flat by breakfast.', 'It’s ten years old. Every winter it’s got a bit weaker.'], light: ['It got dimmer and dimmer every week, and then it went dark.', 'It’s been fading since spring. Now there’s nothing.'],
  board: ['There was a pop, and a burning smell, and that was that.', 'It got very hot, and then it got very quiet.'], coil: ['It’s been getting weaker for years, and now it’s stone cold.', 'There was a burnt smell one night, and it’s been cold ever since.'], speaker: ['It went crackly, then faint, then quiet. The light still comes on.', 'It’s been getting hoarse for years. Now it only lights up.'],
  contact: ['It’s been in the damp cellar for three winters.', 'I opened the back, and there was green stuff all over the spring.'], switch: ['Somebody’s juice may have been involved.', 'The button’s gone sticky. I eat toast near it.', 'There’s jam in the button. I’m not saying whose.'], fan: ['It lights up, but it can’t smell. It lives in my coat pocket, with the crumbs.', 'We have two cats. They sleep on it. It lights up, but that’s all.'],
  join: ['It works if I hold it at an angle.', 'It works until I put it down.', 'It fell off the table. Now it comes and goes.', 'I have to tap it. Then it stops again.'],
  '': ['It worked perfectly at my sister’s house.', 'It works everywhere except my kitchen.', 'It stopped the day we moved the furniture.', 'It works for everybody but me.']
};
const SHRUG = ['It just stopped. I didn’t do anything.', 'I don’t know. It doesn’t work.', 'My neighbour said you’d know.', 'I nearly threw it away.'];
const KEPT = {
  lamp: ['“Behind the big plant.” It follows people’s eyes, and it can’t see any. They’re going to move the plant.', 'Behind the big plant'], page: ['“In the window, in full sun.” It’s been bright enough all along. You just couldn’t see it. They’re going to sit in the shade.', 'In the sunny window'], stone: ['“On the radiator, so it’s nice and warm.” It turns itself off when it’s warm enough. It’s been doing its job.', 'On the radiator'],
  box: ['“In the cupboard. It was listening to us.” Well, now it can’t. They’re going to take it out of the cupboard.', 'In the cupboard'], nose: ['“Next to the bin.” It can only smell one thing at a time, and it’s been smelling the bin.', 'Next to the bin']
};
const CAN = {swap: 'changes worn-out parts', clean: 'cleans what’s stuck or dirty', join: 'joins loose wires', place: 'asks where it’s kept'}, LEARN = {swap: 'to find a worn-out part and change it', clean: 'to clean a thing before giving up on it', join: 'to find a loose wire and join it', place: 'to try it somewhere else first'};
const DOES = {swap: 'change a part', clean: 'clean things', join: 'join wires', place: 'ask the right question'};
const LISTEN = [['It faded, or burnt, or doesn’t last', 'Something’s worn out.'], ['Damp, sticky, crumbs, cats', 'It wants cleaning.'], ['It comes and goes', 'Something’s loose.'], ['It works somewhere else', 'It may not be broken. Ask where it’s kept.']];
const nameOf = p => NAMES[p.face], sayOf = p => { const a = SAY[p.part]; return a[Math.floor(p.line * a.length)]; }, shrugOf = p => SHRUG[Math.floor(p.line * SHRUG.length)];
const WRONG = {cell: 'It was the battery', contact: 'It was the spring', switch: 'It was the button', join: 'It was a loose joint', board: 'It was the circuit board', light: 'It was the light', speaker: 'It was the speaker', fan: 'It was the fan', coil: 'It was the heating wire', '': 'There was nothing wrong with it'};
const KNOWN = {swap: 'It needs a new part.', clean: 'It needs cleaning.', join: 'It has a loose wire.', place: 'It isn’t broken. Somebody should ask where it’s kept.'};
