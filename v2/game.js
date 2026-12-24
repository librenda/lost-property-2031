'use strict';
// Where each cubby sits in the two cabinet pictures, in percent: x, y, width, height.
const RECTS = /*RECTS*/{
  wide: {reader: [3.75, 10.68, 17.76, 38.36], ring: [22.43, 10.68, 17.77, 38.36], slate: [41.11, 10.68, 17.78, 38.36], buds: [59.8, 10.68, 17.79, 38.36], umbrella: [78.48, 10.68, 17.8, 38.36], key: [3.77, 54.26, 17.75, 38.32], shell: [22.45, 54.26, 17.76, 38.32], glasses: [41.12, 54.26, 17.77, 38.32], book: [59.79, 54.26, 17.78, 38.32], box: [78.46, 54.26, 17.79, 38.32]},
  tall: {reader: [5.92, 5.68, 28.4, 20.57], ring: [35.79, 5.68, 28.44, 20.57], slate: [65.66, 5.68, 28.48, 20.57], buds: [5.98, 29.05, 28.36, 20.51], umbrella: [35.81, 29.05, 28.4, 20.51], glasses: [65.64, 29.05, 28.43, 20.51], shell: [6.05, 52.35, 28.32, 20.45], key: [35.83, 52.35, 28.36, 20.45], box: [65.62, 52.35, 28.39, 20.45], book: [35.85, 75.58, 28.31, 20.4]}
}/*END*/;

// k: picture name. found: where it turned up. act: what the button says. tried: what happens.
// want: how the object is described on the player's own list, never by a product name.
const THINGS = [
  {k:'reader', no:14, label:'a pale reader on a stand', found:'Left on the 7:40 northbound, seat 12, still open at chapter three.', act:'Pull the leather tab', tried:'The battery slides out in your fingers, then the charging port follows. The page never goes blank.', want:'the reader whose battery you swap by hand'},
  {k:'ring', no:3, label:'a plain metal ring', found:'Handed in by the cleaner at the swimming baths.', act:'Hold it in your palm', tried:'The small green lights inside warm to amber, as if it has noticed something about you.', want:'the ring that notices a fever first'},
  {k:'slate', no:9, label:'a large green writing slate', found:'Under a bench in the botanical garden. Someone has been arguing with the author.', act:'Take the pen', tried:'It lifts out of its leather sleeve and settles over the margin, where the last note was left.', want:'the big page you can write on'},
  {k:'buds', no:17, label:'two speckled stones in a walnut case', found:'On a kitchen chair at a wedding, long after the band had gone.', act:'Lift them out', tried:'Two small stones, light as beans. Each one glows and murmurs hello, once in your language and once in another.', want:'the two stones that let a family talk'},
  {k:'umbrella', no:11, label:'a blue umbrella in a pot', found:'Left behind every Tuesday. Nobody has ever asked for it.', want:''},
  {k:'key', no:25, label:'a brass key on a hook', found:'Found in a coat from the charity shop. It fits nothing on this street any more.', want:''},
  {k:'shell', no:22, label:'something in a clay-coloured cover', found:'In the basket of a hired bicycle, wrapped in a scarf.', act:'Lift the cover', tried:'It unclips like a coat coming off a shoulder. Underneath, the thing itself is perfectly plain.', want:'the coat with the almond branch on it'},
  {k:'glasses', no:6, label:'a pair of tortoiseshell glasses', found:'On the bar at the Anchor, quiz night.', act:'Say something to them', tried:'Your words arrive along the bottom of the lenses, a moment after you say them.', want:'the glasses that write down what people say'},
  {k:'book', no:1, label:'a red book', found:'On the sea wall, weighted with a stone so the wind would not take it.', want:'the red book'},
  {k:'box', no:30, label:'an oak box with a line of light', found:'Left behind by the movers when the family at number 8 changed flats.', act:'Turn the brass dial', tried:'The line of light fills from left to right. It hums, very quietly, like someone thinking.', want:'the box that keeps its thinking at home'}
];
const thing = k => THINGS.find(t => t.k === k);

const LETTERS = [
  {k:'reader', who:'Mara', say:'I was reading on the train and it ran low, so I slid the old battery out and put the spare in. No cable, no waiting. Then I missed my stop and left the whole thing on the seat.', ps:'It is the pale one. There is a little leather tab on the side.', card:'I dropped it in the bath in March. One new part came in an envelope, and I was back on the same page by Friday. I have not thrown a machine away in three years.'},
  {k:'slate', who:'Theo', say:'It is a big flat page that I write all over. The pen sleeps along the edge, so it is the only pen I have never lost. I seem to have lost the page instead.', ps:'It is bigger than a book. You will see my handwriting on it, and a boat.', card:'My sister borrowed it and answered every note I had left in the margins. We are on our fourth book this way. We never used to talk this much.'},
  {k:'shell', who:'Ines', say:'Mine was wearing its coat. I chose the branch and the blossoms myself, and you can feel them with your thumb in the dark.', ps:'It is the colour of a flower pot.', card:'My niece asked for one with a wave on it, and my father wanted plain wool. You can tell whose is whose on the hall table without looking.'},
  {k:'ring', who:'Dev', say:'It is small and it never says a word. But it turned amber the day before my fever came, and I cancelled everything and slept.', ps:'It has no screen at all. Look for tiny lights on the inside.', card:'It went amber again in November. I stayed in and made soup, and for once nobody else in the house caught it.'},
  {k:'buds', who:'Lia', say:'My grandmother speaks Tagalog and I never properly learned. We wear one each. At my cousin’s wedding we talked until they stacked the chairs around us.', ps:'They look like two little stones, in a wooden case.', card:'She told me how she met my grandfather. I had heard the story all my life, but this was the first time I heard it from her.'},
  {k:'box', who:'Rui', say:'It lives in our hall cupboard and does the thinking for the house. What we say at home stays at home. It is about the size of a loaf of bread, and the children say goodnight to it.', ps:'It is made of oak, with one line of light across the front.', card:'The whole stairwell shares ours now. When the internet went down for a day in the storm, we were the only building that did not notice.'},
  {k:'glasses', who:'Sol', say:'I am hard of hearing, and pubs were the worst. With these I read the room instead. I took them off for the photograph, and that was that.', ps:'The frames are tortoiseshell. You would never guess they did anything.', card:'I went back to quiz night on Thursday. I caught every question and both of the jokes. We came second.'},
  {k:'book', who:'Mr Okafor', say:'Mine is very old-fashioned, I am afraid. You turn it by hand and it never needs charging. My granddaughter finds it hilarious.', ps:'It has a red cover. No lights anywhere.', card:'She has stopped laughing and started borrowing. It lives next to hers now, and I could not tell you which of them gets picked up more.'}
];

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const KEY = 'found-shelf-1';
const fresh = () => ({i:0, wrong:false, done:[], keep:[], sound:true});
let S = fresh();
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} window.claude?.hot?.snapshot?.(() => S); };

// ---- sound, made in the browser
let ac;
function tone(freqs, len, vol, type = 'sine') {
  if (!S.sound) return;
  try {
    ac = ac || new AudioContext(); ac.resume();
    freqs.forEach((f, n) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n * .004;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol / (n + 1), t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len / (1 + n * .5));
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
    });
  } catch {}
}
const knock = () => tone([170, 263, 410], .13, .22, 'triangle');
const bell = () => tone([1046, 2093 * 1.19, 3140 * 1.7], 1.9, .14);
const thud = () => tone([92, 140], .22, .3, 'triangle');

// ---- the cabinet
const small = matchMedia('(max-width:640px)');
function drawCabinet() {
  const lay = small.matches ? 'tall' : 'wide', box = $('cubbies');
  box.replaceChildren();
  for (const t of THINGS) {
    const [x, y, w, h] = RECTS[lay][t.k];
    const e = el('i', S.done.includes(t.k) ? 'gone' : ''), b = el('button');
    for (const n of [e, b]) n.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
    e.dataset.k = t.k;
    e.style.backgroundImage = `url(img/${lay}_empty.webp)`;
    e.style.backgroundSize = `${1e4 / w}% ${1e4 / h}%`;
    e.style.backgroundPosition = `${x / (100 - w) * 100}% ${y / (100 - h) * 100}%`;
    box.append(e);
    if (S.done.includes(t.k)) continue;
    b.dataset.k = t.k; b.setAttribute('aria-label', `Number ${t.no}, ${t.label}`);
    b.onclick = () => openBench(t);
    b.onpointerenter = () => { new Image().src = `img/${t.k}_rest.webp`; };
    box.append(b);
  }
  $('dusk').style.opacity = S.i / LETTERS.length * .5;
}
function drawLetter(isNew) {
  const L = LETTERS[S.i], box = $('letter');
  $('room').hidden = !L; $('room').style.display = L ? '' : 'none'; $('end').hidden = !!L;
  if (!L) return drawEnd();
  box.replaceChildren(el('small', '', `Letter ${S.i + 1} of ${LETTERS.length}`), el('p', '', L.say));
  if (S.wrong) box.append(el('p', 'ps', 'That one isn’t mine, but thank you. ' + L.ps));
  box.append(el('p', 'sign', L.who));
  box.classList.remove('new'); if (isNew) { void box.offsetWidth; box.classList.add('new'); }
}

// ---- the bench: turn an object, try it, give it away
const cv = $('view'), cx = cv.getContext('2d'), SPIN = 24, SPINCOLS = 6, ACT = 14, ACTCOLS = 5;
const still = matchMedia('(prefers-reduced-motion:reduce)');
let cur, imgs = {}, frame = 0, opened = false, playing = 0;
const ready = im => im && im.complete && im.naturalWidth;
function pic(name, then) { const im = new Image(); im.onload = () => then && then(im); im.src = `img/${name}.webp`; return im; }
function cell(im, n, cols, rows) { const w = im.naturalWidth / cols, h = im.naturalHeight / rows; cx.drawImage(im, n % cols * w, Math.floor(n / cols) * h, w, h, 0, 0, 880, 880); }
function paint() {
  if (frame === 0) { const im = opened ? imgs.open : imgs.rest; if (ready(im)) return cx.drawImage(im, 0, 0, 880, 880); if (opened && ready(imgs.act)) return cell(imgs.act, ACT - 1, ACTCOLS, 3); }
  if (ready(imgs.spin)) cell(imgs.spin, frame, SPINCOLS, 4);
}
function openBench(t) {
  knock(); cur = t; frame = 0; opened = false; cancelAnimationFrame(playing);
  cx.fillStyle = '#2f2016'; cx.fillRect(0, 0, 880, 880);
  const again = () => { if (cur === t) paint(); };
  imgs = {rest: pic(t.k + '_rest', again), spin: pic(t.k + '_spin', again)};
  if (t.act) { imgs.act = pic(t.k + '_act'); imgs.open = pic(t.k + '_open', again); }
  $('no').textContent = `No. ${t.no}`; $('found').textContent = t.found; $('tried').textContent = '';
  $('try').hidden = !t.act; $('try').textContent = t.act || '';
  const L = LETTERS[S.i]; $('recall').textContent = L.say; $('give').textContent = `Send it to ${L.who}`;
  cv.setAttribute('aria-label', `A closer look at ${t.label}. Use the left and right arrow keys to turn it.`);
  $('turn').style.opacity = 1; $('bench').showModal(); $('bench').scrollTop = 0; cv.focus({preventScroll: true});
}
function shut() { opened = false; $('try').textContent = cur.act || ''; }
function turnTo(n) { cancelAnimationFrame(playing); if (opened) shut(); frame = (n % SPIN + SPIN) % SPIN; $('turn').style.opacity = 0; paint(); }
let drag = null;
cv.onpointerdown = e => { drag = {x: e.clientX, f: frame, moved: false}; cv.setPointerCapture(e.pointerId); };
cv.onpointermove = e => { if (!drag) return; const d = Math.round((e.clientX - drag.x) / (cv.clientWidth / 26)); if (d || drag.moved) { drag.moved = true; const n = ((drag.f + d) % SPIN + SPIN) % SPIN; if (n !== frame || opened) turnTo(n); } };
cv.onpointerup = cv.onpointercancel = () => { drag = null; };
cv.onkeydown = e => { const d = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (d) { e.preventDefault(); turnTo(frame + d); } };
$('try').onclick = () => {
  const t = cur, back = opened; cancelAnimationFrame(playing); frame = 0; $('turn').style.opacity = 0; knock();
  $('try').textContent = back ? t.act : 'Put it back as it was'; $('tried').textContent = back ? '' : t.tried;
  opened = !back;
  if (still.matches || !ready(imgs.act)) return paint();
  const t0 = performance.now(), len = t.k === 'box' || t.k === 'ring' ? 1700 : 1250;
  (function step(now) {
    if (cur !== t) return;
    const p = Math.max(0, Math.min(1, (now - t0) / len)), n = Math.round((back ? 1 - p : p) * (ACT - 1));
    cell(imgs.act, n, ACTCOLS, 3);
    if (p < 1) playing = requestAnimationFrame(step); else paint();
  })(t0);
};
$('back').onclick = () => $('bench').close();
$('bench').addEventListener('close', () => { cancelAnimationFrame(playing); });
$('bench').onclick = e => { if (e.target === $('bench')) $('bench').close(); };
$('give').onclick = () => {
  const L = LETTERS[S.i]; $('bench').close();
  if (cur.k !== L.k) { thud(); S.wrong = true; save(); drawLetter(); $('letter').scrollIntoView({block: 'nearest', behavior: still.matches ? 'auto' : 'smooth'}); return; }
  bell(); S.done.push(L.k); S.i++; S.wrong = false; save();
  $('cubbies').querySelector(`i[data-k=${L.k}]`).classList.add('gone');
  $('photo').src = `img/card_${L.k}.webp`; $('photo').alt = `A photograph of ${thing(L.k).label} on a wooden table by a window`;
  $('cardname').textContent = `A year later, from ${L.who}`; $('cardtext').textContent = L.card;
  $('next').textContent = S.i < LETTERS.length ? 'Next letter' : 'Close up for the night';
  $('keep').dataset.k = L.k; keepLook(); $('card').showModal(); $('card').scrollTop = 0; $('next').focus({preventScroll: true});
};
// ---- the postcard
const toggle = k => { S.keep = S.keep.includes(k) ? S.keep.filter(x => x !== k) : [...S.keep, k]; save(); knock(); };
const keepLook = () => { const on = S.keep.includes($('keep').dataset.k); $('keep').setAttribute('aria-pressed', on); $('keep').textContent = on ? 'On your list' : 'I’d want one of these'; };
$('keep').onclick = () => { toggle($('keep').dataset.k); keepLook(); };
$('next').onclick = () => $('card').close();
$('card').addEventListener('close', () => { drawCabinet(); drawLetter(true); scrollTo({top: 0, behavior: 'auto'}); });

// ---- closing time
function drawEnd() {
  const box = $('end'), shots = el('div', 'shots'), row = el('div', 'row'), copy = el('button', 'main', 'Copy my list'), again = el('button', 'line', 'Open the room again');
  for (const L of LETTERS) {
    const t = thing(L.k), b = el('button'), im = el('img'); im.src = `img/card_${L.k}.webp`; im.alt = ''; im.width = 1040; im.height = 780; im.loading = 'lazy';
    b.setAttribute('aria-pressed', S.keep.includes(L.k)); b.append(im, el('span', '', t.want[0].toUpperCase() + t.want.slice(1)));
    b.onclick = () => { toggle(L.k); b.setAttribute('aria-pressed', S.keep.includes(L.k)); copy.disabled = !S.keep.length; copy.style.opacity = S.keep.length ? 1 : .45; };
    shots.append(b);
  }
  copy.disabled = !S.keep.length; copy.style.opacity = S.keep.length ? 1 : .45;
  copy.onclick = async () => {
    const txt = 'From the found shelf, 2031, I’d want: ' + LETTERS.filter(L => S.keep.includes(L.k)).map(L => thing(L.k).want).join('; ') + '.';
    try { await navigator.clipboard.writeText(txt); copy.textContent = 'Copied'; } catch { copy.replaceWith(el('p', '', txt)); }
    setTimeout(() => { copy.textContent = 'Copy my list'; }, 1800);
  };
  again.onclick = () => { S = {...fresh(), sound: S.sound}; save(); drawCabinet(); drawLetter(true); scrollTo(0, 0); };
  row.append(copy, again);
  box.replaceChildren(el('h2', '', 'Everything went home but the umbrella and the key'), el('p', '', 'If one of the others had been left for you, which would it be? The ones on your list are outlined. Tap any to add or remove it.'), shots, row);
}

const soundLook = () => { $('sound').textContent = S.sound ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', S.sound); };
$('sound').onclick = () => { S.sound = !S.sound; save(); soundLook(); knock(); };
small.addEventListener('change', drawCabinet);
function start(d) { if (d && Array.isArray(d.done)) Object.assign(S, d); soundLook(); drawCabinet(); drawLetter(); }
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start();
