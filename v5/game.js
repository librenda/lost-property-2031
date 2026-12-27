'use strict';
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const KEY = 'mending-table-1', fresh = () => ({job: 0, done: {}, count: 0, last: null, made: null, sound: true, help: freshHelp()});
let S = fresh();
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const job = () => S.job === 'made' ? S.made : JOBS[S.job];
let B = null;      // the bench: {o, broken, screws, open, dots, seen, tests, looks, mins, binned, on}
let ac;
function tone(freqs, len, vol, type = 'sine', gap = .06) {
  if (!S.sound) return;
  try { ac = ac || new AudioContext(); ac.resume(); freqs.forEach((f, n) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n * gap; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); }); } catch {}
}
const HUM = {lamp: [392, 523, 659], page: [330, 440, 554], stone: [110, 165, 220], box: [440, 587, 494], nose: [587, 784]};
const at = (e, [x, y]) => { e.style.left = (x + 6) / 12 * 100 + '%'; e.style.top = (3.6 - y) / 7.2 * 100 + '%'; };
const image = (src, cls) => { const i = el('img', cls); i.src = `img/${src}.webp`; i.alt = ''; i.draggable = false; return i; };
const sprite = p => PARTS[p] && !B.seen.has(p) && B.broken[p] !== 'puff' ? p + '_ok' : p + '_' + (B.broken[p] === 'puff' ? 'puff' : B.broken[p] ? 'bad' : 'ok');   // from above, everything looks fine

function start(i) {
  S.job = i; show('play'); const j = job(); B = {o: j.o, broken: {...j.broken}, screws: [0, 1, 2, 3], open: false, dots: {}, seen: new Set(), tests: 0, looks: 0, mins: 0, binned: 0, on: false, said: ''};
  save(); draw(); scrollTo(0, 0);
}
function made() { S.made = anyJob(S.made?.o || S.last); start('made'); }
function tell(s) { B.said = s; $('told').textContent = s; }
function draw() {
  const j = job(), tag = $('tag'), box = $('board'), L = LAYOUT[B.o], swollen = B.open && B.broken.cell === 'puff'; tag.replaceChildren(el('h2', '', THING[B.o].does)); const words = el('div');
  for (const s of j.say) words.append(el('p', 'say', `“${s}”`)); words.append(el('p', '', j.who)); tag.append(words); if (j.tip) tag.append(el('p', 'tip', j.tip));
  const c = el('div', 'count'); for (const [n, s] of [[B.mins, B.mins === 1 ? 'minute' : 'minutes'], [B.tests, B.tests === 1 ? 'test' : 'tests'], [B.binned, B.binned === 1 ? 'part binned' : 'parts binned']]) { const d = el('div'); d.append(el('b', '', String(n)), document.createTextNode(s)); c.append(d); } tag.append(c);
  box.replaceChildren();
  const lights = works(B.o, B.broken, ENDS[B.o].at(-1)) || B.on, lid = image(`${B.o}_${lights ? 'on' : 'off'}`); lid.id = 'lid';
  if (B.open) {
    box.append(image(B.o + '_open'));
    for (const p of parts(B.o)) { const P = PARTS[p], b = el('button', 'part' + (B.seen.has(p) ? ' seen' : '')); at(b, L.parts[p]); b.style.width = P.w / 12 * 100 + '%'; b.style.height = P.h / 7.2 * 100 + '%'; b.dataset.p = p; b.setAttribute('aria-label', `Look under the ${P.n}`); const im = image(sprite(p)); im.style.width = (P.w + .5) / P.w * 100 + '%'; b.append(im); b.onclick = () => look(p); box.append(b); }
    if (!swollen) for (const [p, xy] of Object.entries(L.tests)) { const b = el('button', 'dot ' + (B.dots[p] || '')); at(b, xy); b.dataset.t = p; b.setAttribute('aria-label', `Test after the ${PARTS[p].n}` + (B.dots[p] ? {yes: ', has power', no: ', no power', flicker: ', comes and goes'}[B.dots[p]] : '')); b.onclick = () => test(p); box.append(b); }
  } else {
    const halo = el('div', 'halo' + (lights ? ' lit' : '')); box.append(lid, halo);
    if (!B.on) for (const n of B.screws) { const b = el('button', 'screw'); at(b, L.screws[n]); b.setAttribute('aria-label', `Undo screw ${n + 1}`); b.append(image('screw_ok')); b.onclick = () => unscrew(n, b); box.append(b); }
  }
  const acts = $('acts'), btn = (s, cls, f) => { const b = el('button', cls, s); b.onclick = f; acts.append(b); return b; }; acts.replaceChildren();
  if (!B.on && !B.open) btn('Undo all four screws', 'go', () => { for (const b of box.querySelectorAll('.screw')) b.classList.add('out'); B.screws = []; tone([300, 340, 380, 420], .08, .1, 'triangle', .09); lift(); });
  if (B.open && !swollen) btn('Put the lid back and try it', 'go', close);
  if (swollen) { btn('Stop here', 'go', stop); btn('Swap the battery', 'pale', () => { B.mins += 5; tone([150, 120], .3, .2, 'triangle'); draw(); tell('You reach for it, and it’s warm. You put your hands back in your lap.'); }); }
  $('told').textContent = B.said || (B.open ? swollen ? 'The battery has swollen up like a cushion.' : 'Touch a gold dot to test it. Tap a part to lift it and look underneath.' : B.on ? '' : 'Undo the screws to open it up.');
  $('jobs').replaceChildren(...[...JOBS.map((q, i) => [i, String(i + 1), `Job ${i + 1}, for ${q.who}`]), ['made', S.count ? `Anyone (${S.count})` : 'Anyone', 'The next person in the queue']].map(([i, s, name]) => { const b = el('button', S.done[i] ? 'done' : '', s); b.setAttribute('aria-label', name); if (S.job === i) b.setAttribute('aria-current', 'true'); b.disabled = i === 'made' ? !S.done[JOBS.length - 1] : i > 0 && !S.done[i - 1] && !S.done[i]; b.onclick = () => i === 'made' ? made() : start(i); return b; }));
}
function unscrew(n, b) { if (b.classList.contains('out')) return; b.classList.add('out'); B.screws = B.screws.filter(x => x !== n); tone([300 + n * 30], .1, .12, 'triangle'); if (!B.screws.length) lift(); }
function lift() { $('acts').replaceChildren(); const b = B; setTimeout(() => $('lid')?.classList.add('gone'), 350); setTimeout(() => { if (b !== B) return; B.open = true; B.said = ''; B.mins += 1; draw(); if (B.broken.cell === 'puff') tone([150, 120], .3, .2, 'triangle'); }, 900); }
const WORD = {yes: 'Power gets this far.', no: 'No power here.', flicker: 'It’s there, then it isn’t.'};
function test(p) { const r = probe(B.o, B.broken, p); if (B.dots[p] !== r) { B.tests++; B.mins++; } B.dots[p] = r; r === 'yes' ? tone([660, 880], .12, .1) : r === 'no' ? tone([170], .16, .16, 'triangle') : tone([660, 620, 660], .05, .09, 'sine', .11); draw(); tell(WORD[r]); $('board').querySelector(`[data-t=${p}]`).focus({preventScroll: true}); }

// ---- lifting a part
const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `img/${src}.webp`; });
let rub = null;
async function look(p) {
  const P = PARTS[p], d = $('look'), cv = $('lens'), c = cv.getContext('2d'); if (!B.seen.has(p)) { B.seen.add(p); B.looks++; B.mins += 2; } rub = null; cv.classList.remove('rub'); tone([240], .07, .12, 'triangle');
  const [wood, good, bad] = await Promise.all([load('bench'), load(p + '_ok'), load(p + '_' + (B.broken[p] === 'puff' ? 'puff' : 'bad'))]), s = Math.min(620 / (P.w + .5), 400 / (P.h + .5)), w = (P.w + .5) * s, h = (P.h + .5) * s, x = (720 - w) / 2, y = (460 - h) / 2;
  const mask = document.createElement('canvas'); mask.width = 720; mask.height = 460; const m = mask.getContext('2d'); if (bad) m.drawImage(bad, x, y, w, h);
  const paint = () => { c.drawImage(wood, 380, 260, 720, 460, 0, 0, 720, 460); if (good && (rub || !B.broken[p])) c.drawImage(good, x, y, w, h); if (B.broken[p]) c.drawImage(mask, 0, 0); };
  const say = t => { $('looktext').textContent = t; }, acts = $('lookacts'), btn = (t, cls, f) => { const b = el('button', cls, t); b.onclick = f; acts.append(b); return b; }, back = (t = 'Put it back') => btn(t, B.broken[p] ? 'pale' : 'go', () => d.close());
  const good_ = t => { delete B.broken[p]; B.dots = {}; rub = null; cv.classList.remove('rub'); paint(); say(t); acts.replaceChildren(); back().focus({preventScroll: true}); tone([523, 659], .3, .1); };
  const menu = () => { acts.replaceChildren();
    if (B.broken[p] === 'puff') { back(); return; }
    btn('Wipe it clean', 'pale', clean); btn('Solder it', 'pale', solder); btn('Fit a new one', 'pale', swap); back(); };
  const clean = () => { if (!B.broken[p]) { B.mins += 3; return say('You wipe it. It was clean before, and it’s clean now.'); }
    if (P.fix !== 'clean') { B.mins += 3; tone([170], .16, .16, 'triangle'); return say('You wipe it for a while. It’s cleaner, but it’s just as broken.'); }
    B.mins += 3; rub = {m, left: 0, n: 0}; cv.classList.add('rub'); say('Rub it with your finger or the mouse until it’s bright.'); const px = m.getImageData(0, 0, 720, 460).data; for (let i = 3; i < px.length; i += 160) if (px[i] > 200) rub.left++; rub.all = rub.left; paint();
    acts.replaceChildren(); btn('Scrub', 'pale', () => { rub.n++; for (let i = 0; i < 26; i++) wipe(x + Math.random() * w, y + Math.random() * h, 46); }); };
  const wipe = (a, b, r = 40) => { if (!rub) return; m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.arc(a, b, r, 0, 7); m.fill(); m.globalCompositeOperation = 'source-over'; paint(); if (++rub.n % 6 === 0) { tone([900 + Math.random() * 500], .04, .02, 'triangle'); let left = 0; const px = m.getImageData(0, 0, 720, 460).data; for (let i = 3; i < px.length; i += 160) if (px[i] > 200) left++; if (left < rub.all * .22) good_(p === 'fan' ? 'A whole ball of fluff comes away, and the fan turns on its own breath.' : p === 'switch' ? 'It clicks again. You press it a few more times than you need to.' : 'Bright metal, all the way round.'); } };
  const solder = () => { B.mins += 5; if (!B.broken[p] || P.fix !== 'join') { if (!B.broken[p]) return say('There’s nothing here that needs joining.'); tone([170], .16, .16, 'triangle'); return say('There’s no loose wire here to join.'); } good_('A thread of smoke, a bright drop of solder, and the wire holds when you tug it.'); };
  const swap = () => { B.mins += 6; const was = B.broken[p]; if (!was) { B.binned++; tone([170], .16, .16, 'triangle'); return say('You fit a new one, and a good part goes in the bin.'); } if (P.fix !== 'swap') { B.binned++; return good_(P.fix === 'clean' ? 'The new one works. The old one only wanted cleaning, and now it’s in the bin.' : 'The new one works. The old one only wanted a drop of solder.'); } good_('The new one drops into place.'); };
  cv.onpointerdown = e => { if (rub) { cv.setPointerCapture(e.pointerId); rub.down = true; } }; cv.onpointerup = cv.onpointercancel = () => { if (rub) rub.down = false; };
  cv.onpointermove = e => { if (!rub?.down) return; const q = cv.getBoundingClientRect(); wipe((e.clientX - q.left) / q.width * 720, (e.clientY - q.top) / q.height * 460); };
  $('lookname').textContent = P.n[0].toUpperCase() + P.n.slice(1); say(B.broken[p] ? P[B.broken[p]] : P.ok); paint(); menu(); d.onclose = () => { rub = null; B.said = ''; draw(); $('board').querySelector(`[data-p=${p}]`)?.focus({preventScroll: true}); }; if (!d.open) d.showModal(); d.scrollTop = 0;
}

// ---- trying it
function close() {
  B.open = false; B.mins += 2; tone([420, 380, 340, 300], .08, .1, 'triangle', .07);
  if (mended(B.o, B.broken)) { B.on = true; draw(); tell(THING[B.o].on); setTimeout(() => tone(HUM[B.o], 1, .12, 'sine', .14), 380); const b = B; $('acts').replaceChildren(); setTimeout(() => { if (b === B) finish(); }, 1900); return; }
  B.screws = [0, 1, 2, 3]; B.mins += 2; draw(); tone([196, 165], .3, .15, 'triangle'); tell(`${state(B.o, B.broken).replace(' when I press the button', '')} Not yet, then.`);
}
function stop() { finish(true); }
function finish(stopped) {
  const j = job(), first = !S.done[S.job]; S.done[S.job] = true; if (S.job === 'made') { S.count++; S.last = B.o; } S.last = B.o; save(); if (stopped) tone([523, 659], .3, .1);
  const body = [el('p', '', stopped ? `You close your hands and leave it alone. ${j.who} takes it to the hazardous waste centre in a tin of sand, and comes back for a new battery.` : `${j.who} takes it home. It took you ${B.mins} minutes, ${B.tests} test${B.tests === 1 ? '' : 's'} and a look under ${B.looks} part${B.looks === 1 ? '' : 's'}.${B.binned ? ` ${B.binned} part${B.binned > 1 ? 's' : ''} went in the bin that didn’t need to.` : ''}`)], h = el('div', 'habit'); h.append(el('strong', '', j.habit), document.createTextNode(j.why)); body.push(h);
  const n = S.job === 'made' ? null : S.job + 1; $('cardname').textContent = stopped ? 'You stopped, which was right' : 'It works'; $('cardbody').replaceChildren(...body);
  const list = n !== null && n < JOBS.length ? [['Next job', 'go', () => start(n)]] : [['Who’s next?', 'go', made], ['Mend something real', 'pale', openHelp]]; list.push(['Do this one again', 'pale', () => start(S.job)]);
  let picked = false; const d = $('card'); $('cardacts').replaceChildren(...list.map(([s, c, f]) => { const b = el('button', c, s); b.onclick = () => { picked = true; d.close(); f(); }; return b; })); d.onclose = () => { if (!picked) start(S.job); }; draw(); if (stopped) tell(''); $('acts').replaceChildren(); d.showModal();
}
const show = id => { $('play').hidden = id !== 'play'; $('help').hidden = id !== 'help'; $('real').textContent = id === 'help' ? 'Back to the bench' : 'Mend something real'; };
const back = () => start(S.job);
function openHelp() { B = null; show('help'); drawHelp(S.help, {el, save, box: $('help'), back}); scrollTo(0, 0); }
$('real').onclick = () => $('help').hidden ? openHelp() : back();
const soundLook = () => { $('sound').textContent = S.sound ? 'Sound on' : 'Sound off'; };
$('sound').onclick = () => { S.sound = !S.sound; soundLook(); save(); tone([440], .1, .1); };
if (S.job === 'made' && !S.made) S.job = 0;
soundLook(); start(S.job);
