// Why each version is the way it is. One entry per version, by folder.
// verdict: 'yes' has a good reason and stays, 'maybe' has a reason but nothing shows it works yet, 'no' would not pass today.
// from: a key in STUDIES, 'test' for something we measured ourselves, or nothing when it is only our judgement.
const STUDIES = {
  looks: {who: 'Andersen and others, 2011', url: 'https://grail.cs.washington.edu/projects/game-abtesting/chi2011', found: 'Tests in two online games. Animation kept people playing longer, music and sound made little or no difference, and in one game a change to the play mattered three times as much as the biggest change to the looks.'},
  extras: {who: 'Andersen and others, 2011', url: 'https://grail.cs.washington.edu/projects/game-abtesting/fdg2011', found: 'Over 27,000 players in two games. Side goals made many people leave sooner, unless the side goal supported the main one.'},
  help: {who: 'Andersen and others, 2012', url: 'https://grail.cs.washington.edu/projects/game-abtesting/chi2012/', found: 'Over 45,000 players in three games. Tutorials helped only in the most complicated game, and there, help given at the moment it was needed beat a manual.'},
  juice: {who: 'Kao and others, 2024', url: 'https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d', found: '1,699 players. Curiosity was the strongest source of enjoyment. Feedback that depended on doing well helped. Making effects bigger for its own sake made things worse.'},
  fidelity: {who: 'A University of Calgary thesis', url: 'https://prism.ucalgary.ca/items/fe657b76-298e-4f14-a0b3-517b24fa3d66/full', found: 'Detailed graphics gave a better impression of a game, but simple casual games were still enjoyable with simple pictures.'},
  needs: {who: 'Ryan, Rigby and Przybylski, 2006', url: 'https://sciencedaily.com/releases/2006/12/061226134706.htm', found: 'About 1,000 players. People enjoyed games most when they felt capable, free to choose, and connected to others.'},
  choices: {who: 'Steinemann, 2019', url: 'https://core.ac.uk/download/335373797.pdf', found: 'Choices felt meaningful when they had consequences, involved another character and were morally difficult. Choices without that added nothing.'},
  choices2: {who: 'A 70-person study of story choices', url: 'https://scholarspace.manoa.hawaii.edu/server/api/core/bitstreams/2a44aad6-2af7-4821-b595-14c2f8dafce8/content', found: 'A choice that changed the ending did not feel measurably more meaningful than one that didn’t. It was a small study.'},
  unsure: {who: 'Kumari, Deterding and Freeman, 2019', url: 'https://eprints.whiterose.ac.uk/id/eprint/149801/', found: 'Interviews with players. Not knowing yet is a key part of what keeps people playing from moment to moment, mostly through curiosity and wanting to get good at it.'},
  recall: {who: 'Karpicke, 2025 review', url: 'https://learninglab.psych.purdue.edu/downloads/2025/2025_Karpicke_Retrieval_Based_Learning_Review.pdf', found: 'Having to remember something teaches it better than reading it again. The benefit is larger when the test comes a day or more later.'},
  cues: {who: 'Rogers and Milkman, 2016', url: 'https://www.hks.harvard.edu/publications/reminders-through-association', found: 'A distinctive object placed where you’ll see it can work better than a written reminder.'},
  leaving: {who: 'Li and others, 2008', url: 'https://www-users.york.ac.uk/~pc530/pubs/Li_JEP2008.pdf', found: 'Two lab studies, with 31 and 34 people. People forget the last step once the main job is done, like the page left in the copier. An interruption just before it made that much more likely: 29.8% against 8.9% in the first study.'},
  ifthen: {who: 'Gollwitzer and Sheeran, 2006', url: 'https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions', found: 'A summary of 94 studies. Plans worded as “when this happens, I’ll do that” helped people do what they meant to, with a medium to large effect. Vague plans didn’t.'},
  picking: {who: 'A 66-person study of customizing a game', url: 'https://cyberpsychology.eu/article/view/4340', found: 'Being able to choose made people more willing to play again at first. The effect wasn’t clear in the later sessions, and enjoyment wasn’t measured directly.'},
  energy: {who: 'Attari and others, 2010', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2941272', found: 'A survey of 505 people. They guessed that household things use far less energy than they do, and were furthest out on the biggest users. Asked for the best way to save, the most common answer was turning off the lights.'},
  watts: {who: 'National Energy Action, 2022', url: 'https://www.nea.org.uk/wp-content/uploads/2023/06/How-much-do-my-appliances-cost-to-use-2022.pdf', found: 'Typical ratings: electric shower 7 to 10.5 kW, kettle 2.5 to 3, fan heater 1 to 3, oven 2 to 2.4, television under 0.2, and an LED bulb 0.006 to 0.01.'},
  hard: {who: 'Lomas and others, 2017', url: 'https://repository.tudelft.nl/record/uuid:c8957097-737e-4587-9ec8-c42984c48957', found: 'Over 15,000 players. When the game picked the difficulty, the easiest was the most motivating. When people picked for themselves, medium was. A moderate amount of newness worked best.'}
};
const WHY = {
  'v6': {goal: 'Learn what really uses the power in a house.', changes: [
    ['You aren’t told what uses the most', 'yes', 'Most people guess wrong, and lights are the usual guess. Finding out by watching a box go down is the point of the game.', 'energy', 'unsure'],
    ['Each house will give up only one thing a night', 'yes', 'It makes you decide what matters. In our scripted games, a street that gave up its lights and screens stayed lit for about 12 of the 30 hours. One that gave up the right things and shared stayed lit for all 30.', 'test'],
    ['What you learn is kept from night to night', 'yes', 'Nothing else carries over, so you get better because you know more. The bars only appear for things you’ve seen running. This is our own judgement.', ''],
    ['The numbers are close to real ones', 'yes', 'The game is only worth learning from if it’s true at home. They’re typical ratings multiplied by how long each thing runs, then rounded.', 'watts'],
    ['The same five people every night, with their own routines', 'yes', 'You plan around people you’ve got to know, and every request is to somebody.', 'needs'],
    ['Later nights add one thing at a time: a broken wire, then a car', 'yes', 'Each changes the plan without adding a new control. The car is a second, bigger box that arrives late.', 'hard'],
    ['At the end, you see what the best thing to ask for would have been', 'yes', 'It comes straight after the choice it’s about, so the next try is a better one.', 'help'],
    ['Realistic houses with windows that go dark', 'maybe', 'The windows tell you how you’re doing at a glance. The rest of the detail is there for the first impression.', 'looks']]},
  'v1': {goal: 'Can you recognise a thing from what it did for someone?', changes: [
    ['People describe what a thing did, and nobody says what it’s called', 'yes', 'The gap between the description and the object is the whole game. Working it out is the fun part.', 'unsure'],
    ['A wrong guess costs nothing and gets you a second clue', 'yes', 'The player didn’t choose the difficulty, so a mistake should help them on and not punish them.', 'hard'],
    ['Ordinary things sit among the new ones', 'yes', 'Without them, anything unfamiliar would be the answer. There are too few of them, though, and the puzzle is still easy.', ''],
    ['Designer’s notes underneath the game', 'no', 'They list every object and its clue on the same page as the puzzle, so scrolling down gives away the answers. They belong on a page of their own.', '']]},
  'v2': {goal: 'The same puzzle, with objects that feel real enough to pick up.', changes: [
    ['Drawn objects became realistic 3D pictures', 'yes', 'The game is about looking at things closely, so there has to be something to look at. This improves the first impression more than the play: the puzzle underneath didn’t change.', 'fidelity'],
    ['You can try each object and see what it does', 'yes', 'People describe what a thing does, so seeing it do that is a real clue.', 'unsure'],
    ['You can turn each object around', 'maybe', 'It’s pleasant, but you never need it. No clue is on the back. Version 3 fixed that by putting the marks there.', 'looks'],
    ['Visitors at a window became letters', 'no', 'No reason was written down at the time, and we can’t find a good one now. It took the people out of a game about people.', 'needs'],
    ['A photo and a note from a year later when you get one right', 'yes', 'The reward only comes from solving the puzzle, and it finishes that person’s story.', 'juice'],
    ['A list of the things you’d want yourself', 'no', 'It’s a second goal that has nothing to do with the first one. It doesn’t help you solve anything.', 'extras']]},
  'v2/e2': {goal: 'Can you tell who’s being honest, and decide what to do with what’s left?', changes: [
    ['Some people lie, and you only get a few questions', 'yes', 'The older versions had one obvious answer each time. Now you have to weigh up what you’ve heard.', 'unsure'],
    ['Four different questions to choose from', 'no', 'The idea is right, but the balance is wrong. We had a script play 300 weeks. Asking only about marks sent as many things home as asking everything (about 11 a week). It made about 2.5 mistakes a week, against 0.7. The choice should be harder than that.', 'test'],
    ['Each object helps you until you give it back', 'yes', 'It teaches what the thing is good for by letting you rely on it, and it makes doing the right thing cost something.', 'needs'],
    ['Stories where your choice comes back days later', 'yes', 'Each one involves a person, a hard choice and a consequence. The evidence is mixed: a smaller study found that consequences made no measurable difference.', 'choices', 'choices2'],
    ['One new rule each morning', 'yes', 'This is the most complicated game here, which is where help makes a difference, and it comes on the day you need it.', 'help'],
    ['A trust score beside the coins', 'maybe', 'It changes your tips and how many liars turn up, but the game never says so. A number people can’t act on is clutter.', ''],
    ['Things to buy for the office', 'maybe', 'They all help with the main job, so they shouldn’t distract. We haven’t seen whether anyone cares about them.', 'extras'],
    ['People seen as shapes behind ribbed glass', 'maybe', 'It gives you someone to talk to again. But you can’t read a face through it, so it adds mood and no information.', 'looks'],
    ['Your list of things sits under the shelf', 'no', 'This fails on phones. The list starts about 1,000 pixels below the answer you’re comparing it with, and that’s more than a full screen of scrolling for every person. It works on a computer.', 'test'],
    ['About 40 people in a week', 'maybe', 'Long enough for the stories to come back, but possibly too long for one sitting. Only real players can tell us.', '']]},
  'v3': {goal: 'What would help on this trip, and what can you leave behind?', changes: [
    ['Everything has to fit in one suitcase', 'yes', 'The limit makes every choice cost you another one, and there’s more than one way to do it well.', 'needs'],
    ['Letters describe the trip, never what to bring', 'yes', 'You work out the need yourself, so a good bag feels like your own idea.', 'unsure'],
    ['Things run out of charge, depending on nights, weather and sockets', 'maybe', 'It makes objects work together, but it’s a lot to hold in your head on top of the space puzzle.', 'hard'],
    ['A result card with a picture of the bag you packed', 'yes', 'It answers what you actually did, and doesn’t just say well done.', 'juice'],
    ['Endless made-up trips after the first six', 'maybe', 'It’s more of the same with thinner letters. More isn’t a reason by itself.', 'hard']]},
  'v4': {goal: 'Learn which bag each thing belongs in, well enough to use it on a real trip.', changes: [
    ['After packing, the day asks you where things are', 'yes', 'Having to remember is how it sticks. It would work better if an earlier habit came back on a later trip.', 'recall'],
    ['One habit for each trip', 'yes', 'One idea at a time, straight after the moment where it mattered.', 'help'],
    ['A note on the front door for last-minute things', 'yes', 'You see it at the moment you need it. The study suggests an unusual object by the door could work even better than a note.', 'cues'],
    ['Things still have to fit together like a puzzle', 'no', 'It was carried over from version 1. The lesson is which bag, not how to stack it, so the fitting is work that doesn’t teach anything.', 'extras'],
    ['A real packing list you can take away', 'yes', 'The point is a real trip, so the game should end with something you can use on one.', '']]},
  'one-small-suitcase/3': {goal: 'Learn which bag each thing belongs in, and get all of it home again.', changes: [
    ['Things no longer have to fit together', 'yes', 'The list below said this wouldn’t pass in version 2. Now a bag holds a number of things, so the only question is which bag.', 'extras'],
    ['You use things along the way, put them down, and then have to leave', 'yes', 'Version 2 stopped once you’d found a thing. Most things are lost afterwards, when you’ve finished with them and somebody calls you away.', 'leaving'],
    ['Everything is one of two questions: where is it, and where does it go now?', 'yes', 'The day now takes the same few taps all the way through, so the thinking goes on the answer and not on the controls. This is our own judgement.', ''],
    ['Putting a thing down is free, and putting it away takes time', 'yes', 'That’s how it is on a real trip. In our scripted games, players who asked “will I need this again before I leave?” lost far less than players who never thought about it: under one thing a journey, against nine or ten.', 'test'],
    ['Things you put down fade from view after a while', 'yes', 'If they stayed in sight there would be nothing to remember, and remembering is what teaches it.', 'recall'],
    ['Habits are written as “when this happens, I do that”', 'yes', 'It’s the wording that has been shown to help. The ones you keep are printed on your real packing list.', 'ifthen'],
    ['After a journey you pick one habit out of three', 'maybe', 'It gives you a reason to play again, and you pick what suits you. The evidence is from one small study, so this is one to watch.', 'picking'],
    ['One habit is a sock on the door handle', 'yes', 'Version 2 used a note on the door. An odd object in the way is harder to stop noticing.', 'cues'],
    ['Leaving with time to spare earns something nice, like a sit-down coffee', 'maybe', 'It’s a second goal, but good packing is the only way to get it, so it should help the first one.', 'extras'],
    ['The picture, the question and the bags all fit on one phone screen', 'yes', 'You compare the three all the time. In our own check, a turn on a phone needed almost no scrolling.', 'test']]},
  'v5': {goal: 'Learn how to find out what’s wrong with a thing before you replace it.', changes: [
    ['Touch a dot to see if power gets that far', 'yes', 'Every test answers a question straight away and narrows down the next one.', 'unsure'],
    ['Six jobs, each with one habit', 'yes', 'Each job needs the new habit to solve it, so you use it before it’s explained.', 'help'],
    ['Rubbing parts clean by hand', 'maybe', 'It feels good, but by then you’ve already made the decision. It could get dull by the fourth time.', 'juice'],
    ['Counting minutes, tests and parts thrown away', 'no', 'The numbers go up and nothing depends on them. They should change how a job ends, or go.', 'extras'],
    ['Help with something that’s really broken', 'yes', 'It uses the same steps on your own things, and it says when to stop.', '']]}
};
