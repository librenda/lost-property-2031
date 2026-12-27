// Every game, the most recently changed first. Each version of a game is its own folder and is never edited
// once a newer one exists, so all of them stay playable. If you roll the repo back, the newer folders and their
// lines here go together, and the version menu shows only what is left.
const GAMES = [
  {id: 'lost-property', name: 'Lost property', about: 'Run the lost property window for a week. Work out what belongs to whom, spot the chancers, and give away what nobody comes for.', versions: [
    {n: 3, dir: 'v2/e2', name: 'A week at the found shelf', added: '2026-12-27', img: 'screenshots/shelf-3.jpg', alt: 'A person in a hat behind reeded glass at a wooden counter, beside a cabinet of numbered cubbyholes', what: 'A whole week to run, with a town that remembers what you did.'},
    {n: 2, dir: 'v2', name: 'The found shelf', added: '2026-12-24', img: 'screenshots/shelf.jpg', alt: 'An oak cabinet with ten lost objects in numbered cubbyholes', what: 'Realistic objects you can turn around and try.'},
    {n: 1, dir: 'v1', name: 'The first version', added: '2026-12-24', img: 'screenshots/v1.jpg', alt: 'A drawn lost property window with a visitor and a shelf', what: 'Where it started, drawn in code.'}]},
  {id: 'mending-table', name: 'The mending table', about: 'Take the lid off, find where the power stops, and bring it back to life. Then get help mending something real.', versions: [
    {n: 1, dir: 'v5', name: 'The mending table', added: '2026-12-27', img: 'screenshots/v5.jpg', alt: 'A wooden box with its lid off on a dark workbench, showing the parts and wires inside', what: 'Six jobs, then anyone who walks in.'}]},
  {id: 'one-small-suitcase', name: 'One small suitcase', about: 'Which bag does it go in? Pack three of them, live the travel day, and leave with a real packing list for your next trip.', versions: [
    {n: 2, dir: 'v4', name: 'Which bag does it go in?', added: '2026-12-26', img: 'screenshots/v4.jpg', alt: 'Three open bags and a yellow note on a striped bedspread, half packed', what: 'Three bags, a travel day, and a real packing list.'},
    {n: 1, dir: 'v3', name: 'One small suitcase', added: '2026-12-26', img: 'screenshots/v3.jpg', alt: 'An open leather suitcase on painted floorboards, half packed, with more things laid out beside it', what: 'Fit what each trip needs into one bag.'}]}
];
