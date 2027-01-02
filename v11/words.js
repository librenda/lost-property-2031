'use strict';
const SAID = {
  '2028 roof': 'The roofs over the road have gone dark and shiny. Everybody’s got them now.', '2028 seat': 'There’s one more at the table.',
  '2029 cables': 'The tangle’s gone. Nobody can remember what half of it was for.', '2029 bin': 'One bin turned into three. You argued about it for a week.', '2029 photo': 'The new one, asleep at last.',
  '2030 hob': 'There’s no flame now. You missed it until about Thursday.', '2030 marks': 'Somebody can stand up straight.',
  '2031 specs': 'They live by the door. They read you the bus times so you don’t have to find your other ones.', '2031 lamp': 'You’ve never changed the bulb, because there isn’t one.', '2031 seat': 'Too big for the high chair. That was announced very loudly.',
  '2032 slab': 'It always lay on the table. One day nobody brought it, and nobody noticed.', '2032 stick': 'It’s for Nan. It’s only until her hip’s better.',
  '2033 router': 'The box with the lights has gone. Everything still works.', '2033 car': 'You sold it in the spring. There are children playing where it stood.',
  '2034 fridge': 'It’s half the size, and hardly anything goes off.', '2034 tree': 'Nobody saw it do that.', '2034 talkbox': 'You knock on it when you want it to listen. The rest of the time it’s a box.',
  '2035 calendar': 'It fills itself in. You still write the birthdays on by hand.', '2035 robot': 'It brings your tea over, and then it goes away again.', '2035 marks': 'Another line on the door frame.',
  '2036 toaster': 'It finally gave up, and nobody bought another.', '2036 jars': 'The jars were full of dried things. These are still growing.',
  '2037 stick': 'She doesn’t need it now.', '2037 shawl': 'It was always on that chair.', '2037 bin': 'There wasn’t enough rubbish for three bins. Somebody planted something.',
  '2038 tree': 'There are birds in it. You can hear them now the road’s quiet.', '2038 seat': 'A chair of their own. They chose the colour.',
  '2039 marks': 'That one’s as tall as you.',
  '2040 tap': 'It boils. You still reach for the kettle.', '2040 kettle': 'Four o’clock is very quiet without the whistle.', '2040 photo2': 'It’s the best one of Nan.',
  '2041 shawl': 'It was at the bottom of a drawer. It still smells of her.', '2041 bench': 'There’s somewhere to sit, where the cars were.'
};
// For comparing any two years
const PLAIN = {roof: 'Panels on the roofs', seat: 'The seat at the end of the table', cables: 'The tangle of chargers', bin: 'The bins', photo: 'The baby’s picture', hob: 'The stove', marks: 'The lines on the door frame', specs: 'The glasses on the hook', lamp: 'The lamp', slab: 'The phone on the table', stick: 'Nan’s stick', router: 'The box with the lights', car: 'The car outside', fridge: 'The fridge', tree: 'The tree outside', talkbox: 'The box you knock on', calendar: 'The calendar', robot: 'The little table that brings tea', toaster: 'The toaster', jars: 'The jars', shawl: 'Nan’s shawl', tap: 'The tap', kettle: 'The kettle', photo2: 'Nan’s picture', bench: 'The bench outside'};
if (typeof module !== 'undefined') module.exports = {SAID, PLAIN};
