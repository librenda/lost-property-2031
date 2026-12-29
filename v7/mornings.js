'use strict';
if (typeof require !== 'undefined' && typeof dice === 'undefined') globalThis.dice = require('./rules.js').dice;
// The week. cards is one answer, never the only one. o says what the rooms are like.
const WEEK = [
  {day: 'Monday', name: 'Tea', thing: 'mug', seed: 3, cards: [['step', '']], o: {solid: [2, 3], far: 3, things: 1}, acts: ['step', 'right'], when: [], slots: 3,
    say: 'Gran takes her tea in her slippers. They’re never in the same place twice.', idea: 'It goes back to the top when it runs out of cards. How few do you need?', won: 'One card was enough, because it starts again from the top. You never had to say how far.'},
  {day: 'Tuesday', name: 'The post', thing: 'post', seed: 5, cards: [['until', ''], ['right', '']], o: {solid: [2, 4], far: 6, things: 1}, acts: ['until', 'step', 'right', 'left'], when: [], slots: 4,
    say: 'The post’s on the floor somewhere. Somebody has moved the chairs.', idea: 'Don’t count the steps, they’re different every morning. What’s the same is what happens when it meets something.', won: '“Until something’s in the way” works in a big room and a small one. A number of steps wouldn’t.'},
  {day: 'Wednesday', name: 'The rug', thing: 'mug', seed: 4, cards: [['step', ''], ['right', 'rug']], o: {solid: [1, 3], rug: 2, far: 6, things: 1}, acts: ['step', 'right', 'left'], when: ['rug'], slots: 3,
    say: 'Gran has started moving the rugs, to help it. From today a card can wait for something: tap “Always” to change it.', idea: 'The rug is a sign. What should it do when it finds itself on one?', won: 'You used the rug as a sign. Wherever she puts it, that’s where it turns.'},
  {day: 'Thursday', name: 'Both ways', thing: 'glasses', seed: 6, cards: [['until', ''], ['right', ''], ['until', ''], ['left', '']], o: {solid: [3, 6], far: 9, things: 1}, acts: ['until', 'right', 'left'], when: [], slots: 5,
    say: 'She’s lost her glasses, and it’s crowded in there. Always turning the same way only takes it round the edge.', idea: 'If it turns right the first time, which way should it turn the next time?', won: 'Right, then left, then right again. It zigzags across the room instead of going round it.'},
  {day: 'Friday', name: 'Two signs', thing: 'post', seed: 2, cards: [['step', ''], ['right', 'rug'], ['left', 'blocked']], o: {solid: [3, 5], rug: 2, far: 7, things: 1, trap: 1}, acts: ['step', 'until', 'right', 'left'], when: ['rug', 'blocked'], slots: 4,
    say: 'Rugs mean one thing. A chair in the way means something else.', idea: 'Two different things can happen to it. Give each one its own card.', won: 'One card for each thing that can happen. That’s most of what a good routine is.'},
  {day: 'Saturday', name: 'Coming back', thing: 'mug', seed: 3, cards: [['until', ''], ['right', 'full'], ['left', 'empty']], o: {solid: [4, 7], far: 5, things: 1, after: 1, trap: 1}, acts: ['until', 'step', 'right', 'left'], when: ['full', 'empty', 'blocked'], slots: 5,
    say: 'The slippers are easy to find today. The tea isn’t near them.', idea: 'It has two jobs: finding the tea, and bringing it. It could turn one way for the first and the other way for the second.', won: 'The same room, but it behaves differently once its tray is full. It knew which half of the job it was on.'},
  {day: 'Sunday', name: 'Odd socks', thing: 'sock', seed: 4, cards: [['until', ''], ['left', ''], ['step', ''], ['left', '']], o: {solid: [1, 3], far: 9, things: 3}, acts: ['until', 'step', 'right', 'left'], when: ['blocked', 'clear', 'full'], slots: 6,
    say: 'Three socks, anywhere. It has to go over the whole floor.', idea: 'Think about mowing a lawn. You go to the end, move over by one, and come back.', won: 'Up one strip and down the next. You can’t know where a sock is, so you made sure it looked everywhere.'},
  {day: 'Your last morning', name: 'Everything everywhere', thing: 'mug', seed: 8, cards: [['right', ''], ['left', 'blocked'], ['left', 'blocked'], ['step', '']], o: {solid: [9, 13], far: 7, things: 1}, acts: ['step', 'until', 'right', 'left'], when: ['blocked', 'clear', 'rug', 'full', 'empty'], slots: 6,
    say: 'You go home today. Nobody knows what the room will look like next week, so teach it something that will last.', idea: 'In a maze, you can keep your right hand on the wall. Try right first, and only turn away if it’s blocked.', won: 'It keeps to the wall on its right. It’s an old trick for mazes, and it doesn’t need to know the room.'}
];
// Other houses: the same ideas in new rooms, some of them the other way round.
const flip = c => c.map(([a, w]) => [a === 'left' ? 'right' : a === 'right' ? 'left' : a, w]);
const HOUSES = ['Mr Osei', 'The Lindqvists', 'Aunt Bea', 'Number 12', 'The night nurse', 'Old Tomas', 'The twins', 'Mrs Ferreira', 'The bakery flat', 'Dr Imran'];
function house(seed) {
  const r = dice(seed), extra = [
    {cards: [['step', ''], ['left', 'full'], ['right', 'blocked']], o: {solid: [3, 6], far: 5, things: 1, after: 1, trap: 1}, idea: 'It should do one thing when it’s carrying something, and another when something’s in the way.', won: 'What it was carrying told it what to do next.'},
    {cards: [['until', ''], ['left', ''], ['step', ''], ['right', '']], o: {solid: [2, 5], far: 7, things: 1}, idea: 'It could go to the end, move over by one, and turn away again.', won: 'A small change to a routine you knew already.'}
  ], from = [...WEEK.slice(4, 8), ...extra], w = from[Math.floor(r() * from.length)], other = r() < .5;
  return {day: 'Another house', name: HOUSES[Math.floor(r() * HOUSES.length)], thing: ['mug', 'post', 'glasses', 'sock'][Math.floor(r() * 4)], seed: seed % 99991, cards: other ? flip(w.cards) : w.cards, o: w.o, acts: ['step', 'until', 'right', 'left'], when: ['blocked', 'clear', 'rug', 'full', 'empty'], slots: 6,
    say: 'A different house, and a helper that knows nothing yet.', idea: other ? 'It’s like something from your week at Gran’s, the other way round.' : w.idea, won: w.won, free: true};
}
if (typeof module !== 'undefined') module.exports = {WEEK, house};
