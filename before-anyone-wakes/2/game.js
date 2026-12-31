'use strict';
const KEY = 'before-anyone-wakes-2', $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const btn = (x, c, f) => { const b = el('button', c, x); b.onclick = f; return b; };
let S = {room: 0, open: 0, done: {}, jobs: {}, sound: true, others: 0, other: 0, now: null}; try { Object.assign(S, JSON.parse(localStorage[KEY] || '{}')); } catch {}
const save = () => { try { localStorage[KEY] = JSON.stringify(S); } catch {} };
const NAMES = {lamp: 'lamp', umbrella: 'umbrella', stones: 'hush stones', keys: 'keys', bank: 'battery', basket: 'basket', glasses: 'glasses', shoes: 'shoes', bear: 'bear', bottle: 'bottle', book: 'book'};
// What each thing does: carried, put down, and for somebody walking in their sleep. You find these out by doing them.
const JOBS = {
  lamp: ['lights your way', 'lights the squares around it', 'they’ll go to it if they can see it'], umbrella: ['keeps the drips off you', 'keeps the squares around it dry', 'dry feet, if they walk beside it'], stones: ['hush the boards around you', 'hush the squares around them', 'no creaks, if they walk beside them'],
  basket: ['', 'the cat comes and sleeps in it', 'they turn right at the cat'], book: ['', '', 'they turn right at it'], shoes: ['', '', 'they turn right at them'], bear: ['', '', 'they turn right at it'], bottle: ['', '', 'they turn right at it'], glasses: ['', '', 'they turn right at them']
};
const WHO = {grandad: 'Grandad', sol: 'Sol', pia: 'Pia', ines: 'Ines', roz: 'Roz', twin: 'The big twin', twin2: 'The small twin'}, ENDS = {wet: 'steps in the wet and wakes up', creak: 'steps on a creaky board and wakes up', round: 'goes round in circles all night'};
const NO = {wall: '', bed: 'That’s a bed. It has to stay free.', sleeper: 'Somebody’s standing there. You go round.', cat: 'The cat’s in the way, and it isn’t moving for you.', dark: 'It’s too dark. You won’t roll where you can’t see.', wet: 'It’s dripping there, and you’re full of electricity.', creak: 'Those boards creak. You’d wake the house.'};
let L, R, s, past, lines = [], show3 = null, phase = 'play', told = '', hint = 0, aim = null, fresh = '', plan = [], anim = null, tall = false;
// ---- pictures
const SHEET = ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'lamp', 'umbrella', 'stones', 'keys', 'bank', 'basket', 'bear', 'shoes', 'bottle', 'book', 'wall', 'door', 'dooropen', 'shutter', 'gate', 'plate', 'plated', 'socket', 'creak', 'puddle', 'chair', 'plant', 'box', 'cat', 'stool', 'glasses', 'doorT', 'dooropenT', 'shutterT', 'gateT'];
const pics = {}; const FOLK = ['grandad', 'sol', 'pia', 'ines', 'roz', 'twin', 'twin2'], SRC = {floor: '../../v8/img/floor.webp', things: '../../v8/img/things.webp', people: 'img/people.webp'};
for (const n in SRC) { pics[n] = new Image(); pics[n].onload = () => { paint(); if (n === 'things') know(); }; pics[n].src = SRC[n]; }
const cv = $('c'), g = cv.getContext('2d'), shade = el('canvas'), sg = shade.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches; let u = 60;
// On a tall screen the room is turned, not mirrored, so that right stays right.
const V = (x, y) => tall ? [R.h - 1 - y, x] : [x, y], WH = () => tall ? [R.h, R.w] : [R.w, R.h], TOP = .8, SQ = .788, M = .12;
const pos = (x, y) => { const [a, b] = V(x, y); return [(a + .5 + M) * u, (TOP + (b + .5) * SQ) * u]; };
function wall(x, y) { // drawn, not rendered, so that neighbours join up
  const [X, Y] = pos(x, y), l = X - u / 2 - .5, t = Y - SQ * u / 2, [a, b] = V(x, y), below = tall ? at(R, b + 1, R.h - 1 - a) : at(R, a, b + 1), open = below !== '#' && b + 1 < WH()[1]; g.fillStyle = '#d9d2c0'; g.fillRect(l, t - .4 * u, u + 1, SQ * u + 1); if (open || b + 1 === WH()[1]) { g.fillStyle = '#7f9490'; g.fillRect(l, t + (SQ - .4) * u, u + 1, .4 * u); g.fillStyle = '#b9b3a3'; g.fillRect(l, t + (SQ - .07) * u, u + 1, .07 * u); }
}
function put(G, name, X, Y, U, k = 1) { const i = SHEET.indexOf(name); if (i < 0) return; const z = 2 * U * k; G.drawImage(pics.things, i % 8 * 200, (i / 8 | 0) * 200, 200, 200, X - z / 2, Y - .234 * U * k - z / 2, z, z); }
function folk(who, j, X, Y, U) { const z = 2 * U; g.drawImage(pics.people, j * 200, FOLK.indexOf(who) * 200, 200, 200, X - z / 2, Y - .234 * U - z / 2, z, z); }
function size() {
  tall = innerWidth < 761; const [w, h] = WH(), box = $('room').clientWidth, high = innerWidth < 761 ? innerHeight * (L === ROOMS[0] ? .49 : .56) : innerHeight - (innerHeight < 481 ? 110 : 150), cw = w + 2 * M, ch = h * SQ + TOP + .15; const px = Math.min(box / cw, high / ch, 110), dpr = Math.min(3, devicePixelRatio || 1);
  cv.style.width = px * cw + 'px'; cv.style.height = px * ch + 'px'; cv.width = Math.round(px * cw * dpr); cv.height = Math.round(px * ch * dpr); u = cv.width / cw;
}
const mixp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function paint(now = 0) {
  if (!R || !pics.things.naturalWidth || !pics.floor.naturalWidth || !pics.people.naturalWidth) return; const [w, h] = WH(), f = anim ? anim.from : s, t = anim ? Math.min(1, (now - anim.t0) / anim.ms) : 1, W = cv.width, H2 = cv.height;
  const me = mixp([f.x, f.y], [s.x, s.y], t), P = pos(...me); g.fillStyle = '#101722'; g.fillRect(0, 0, W, H2); g.imageSmoothingQuality = 'high';
  g.drawImage(pics.floor, 0, 0, w * 100, h * 78.8, M * u, TOP * u, w * u, h * SQ * u);
  // The back wall, with a window
  g.fillStyle = '#7f9490'; g.fillRect(M * u, 0, w * u, TOP * u); g.fillStyle = '#d9d2c0'; g.fillRect(M * u, (TOP - .13) * u, w * u, .13 * u); g.fillStyle = '#00000022'; g.fillRect(M * u, TOP * u, w * u, .07 * u);
  const wx = (w / 2 - .8 + M) * u; g.fillStyle = '#d9d2c0'; g.fillRect(wx - .06 * u, 0, 1.72 * u, .54 * u); g.fillStyle = '#3b5f8f'; g.fillRect(wx, 0, 1.6 * u, .46 * u); g.fillStyle = '#d9d2c0'; g.fillRect(wx + .77 * u, 0, .06 * u, .46 * u); g.fillStyle = '#e9f1ff'; for (const [a, b] of [[.2, .1], [.45, .28], [1.02, .14], [1.35, .3], [.62, .12]]) g.fillRect(wx + a * u, b * u, .025 * u, .025 * u);
  const C = []; R.map.forEach((r, y) => [...r].forEach((c, x) => C.push([c, x, y])));
  g.fillStyle = '#0b10201f'; for (const [c, x, y] of C) if ((x + y) % 2) { const [X, Y] = pos(x, y); g.fillRect(X - u / 2, Y - SQ * u / 2, u, SQ * u); }
  for (const [c, x, y] of C) { const [X, Y] = pos(x, y); if (c === 'w') { const a = (x * 3 + y * 5) % 4; g.save(); g.translate(X, Y); g.scale(a & 1 ? -1 : 1, a & 2 ? -1 : 1); put(g, 'puddle', 0, .234 * u * .94, u, .94); g.restore(); } if (c === 'c') put(g, 'creak', X, Y, u); }
  // Where a thing is working, its squares are marked.
  for (const k in HELPS) if (s.at[k]) { const c = s.at[k], [vx, vy] = V(...c), a = Math.max(0, vx - 1), b = Math.max(0, vy - 1), e = Math.min(w, vx + 2), d = Math.min(h, vy + 2); g.strokeStyle = {lamp: '#ffd47a', umbrella: '#8fd0ff', stones: '#8ff0d8'}[k]; g.globalAlpha = .75; g.lineWidth = u * .035; g.setLineDash([u * .12, u * .09]); if (k !== s.hand) { g.beginPath(); g.roundRect((a + M + .05) * u, (TOP + b * SQ + .04) * u, (e - a - .1) * u, ((d - b) * SQ - .08) * u, u * .15); g.stroke(); } g.setLineDash([]); g.globalAlpha = 1; }
  const all = []; const T = tall ? 'T' : '';
  for (const [c, x, y] of C) { const name = c === '#' ? 'wall' : c === 'f' ? ['chair', 'plant', 'box', 'stool'][(x * 5 + y * 3) % 4] : ''; if (name) all.push([name, x, y, 0]); }
  for (const k in s.at) if (s.at[k]) all.push([k, ...s.at[k], .01]);
  R.walkers.forEach((w, i) => { const q = stepAt(i, now); all.push([q.home ? 'b' + w.who : 'e' + w.who, w.bx, w.by, 0]); if (!q.home) all.push(['p' + (tall ? (q.d + 1) % 4 : q.d) + w.who, ...q.p, .04]); });
  if (s.cat) all.push(['cat', ...mixp(f.cat || s.cat, s.cat, t), .02]);
  const d = anim ? anim.dir : s.dir ?? 1, dd = tall ? (d + 1) % 4 : d, face = 'n' + ((2 - dd * 2) % 8 + 8) % 8; all.push([face, ...me, .03]);
  all.sort((a, b) => V(a[1], a[2])[1] + a[3] - V(b[1], b[2])[1] - b[3]);
  for (const [n, x, y] of all) { if (n === 'wall') { wall(x, y); continue; } const [X, Y] = pos(x, y); if (/^[bep]\d?/.test(n) && FOLK.includes(n.replace(/^p\d|^[be]/, ''))) { folk(n.replace(/^p\d|^[be]/, ''), n[0] === 'e' ? 4 : n[0] === 'b' ? 5 : +n[1], X, Y, u); continue; } put(g, n, X, Y, u, ['chair', 'plant', 'box', 'stool'].includes(n) ? .84 : 1); if (n === face && s.hand) put(g, s.hand, X, Y - u * .16, u, .72); }
  // Drips
  for (const [c, x, y] of C) if (c === 'w' && !(s.hand === 'umbrella' ? x === s.x && y === s.y : near(s.at.umbrella, x, y))) { const q = still ? .4 : ((now / 1100 + (x * 7 + y * 3) % 10 / 10) % 1), [X, Y] = pos(x, y); g.strokeStyle = `rgba(214,238,250,${1 - q})`; g.lineWidth = u * .035; g.beginPath(); g.ellipse(X, Y, u * .36 * q, u * .28 * q, 0, 0, 7); g.stroke(); if (q < .25 && !still) { g.fillStyle = '#dcefff'; g.beginPath(); g.ellipse(X, Y - u * (.5 - q * 2), u * .03, u * .07, 0, 0, 7); g.fill(); } }
  // Night
  const K = 6; shade.width = w * K; shade.height = h * K; const im = sg.createImageData(w * K, h * K), lamp = s.hand === 'lamp' ? me : s.at.lamp || null, lv = lamp && V(...lamp);
  for (let j = 0; j < h * K; j++) for (let i = 0; i < w * K; i++) { const vx = Math.floor(i / K), vy = Math.floor(j / K), [x, y] = tall ? [vy, R.h - 1 - vx] : [vx, vy], fx = (i + .5) / K - .5, fy = (j + .5) / K - .5; let a = R.map[y][x] === 'd' ? .9 : .36, m = Math.hypot(fx - V(...me)[0], fy - V(...me)[1]); a -= R.map[y][x] === 'd' ? .12 * Math.max(0, 1 - m / 1.6) : .16 * Math.max(0, 1 - m / 2); if (lv) { const o = Math.max(Math.abs(fx - lv[0]), Math.abs(fy - lv[1])), lit = o < 1.5 ? 1 : Math.max(0, 1 - (o - 1.5) / .5); a = a * (1 - lit) + .04 * lit; } const n = (j * w * K + i) * 4; im.data[n] = 9; im.data[n + 1] = 14; im.data[n + 2] = 34; im.data[n + 3] = a * 255; }
  sg.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(shade, M * u, TOP * u, w * u, h * SQ * u); g.fillStyle = '#090e2255'; g.fillRect(M * u, 0, w * u, TOP * u);
  if (lamp) { const [X, Y] = pos(...lamp), r = g.createRadialGradient(X, Y, 0, X, Y, u * 2); r.addColorStop(0, '#ffcf7055'); r.addColorStop(1, '#ffcf7000'); g.fillStyle = r; g.globalCompositeOperation = 'lighter'; g.fillRect(X - 2 * u, Y - 2 * u, 4 * u, 4 * u); g.globalCompositeOperation = 'source-over'; }
  // Where they'd walk
  if (phase !== 'walk') lines.forEach((q, i) => { const ok = q.end === 'bed', off = lines.length > 1 ? (i ? .09 : -.09) * u : 0, pts = q.path.map(([x, y]) => { const [X, Y] = pos(x, y); return [X + off, Y + off]; }); g.lineCap = g.lineJoin = 'round'; for (const [col, wd] of [['#0b1018b0', .13], [ok ? '#b6f0c0' : '#ffb3a0', .065]]) { g.strokeStyle = col; g.lineWidth = u * wd; g.setLineDash([u * .01, u * .17]); g.beginPath(); pts.forEach((p, j) => j ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); } g.setLineDash([]);
    const [X, Y] = pts[pts.length - 1]; g.fillStyle = ok ? '#b6f0c0' : '#ffb3a0'; g.strokeStyle = '#0b1018'; g.lineWidth = u * .03; g.beginPath(); g.arc(X, Y, u * .16, 0, 7); g.fill(); g.stroke(); g.lineWidth = u * .05; g.beginPath(); if (ok) { g.moveTo(X - u * .07, Y); g.lineTo(X - u * .015, Y + u * .06); g.lineTo(X + u * .08, Y - u * .06); } else if (q.end === 'round') g.arc(X, Y, u * .07, .5, 5.6); else { g.moveTo(X, Y - u * .08); g.lineTo(X, Y + u * .02); g.moveTo(X, Y + u * .08); g.lineTo(X, Y + u * .081); } g.stroke(); });
  if (aim) { const [X, Y] = pos(...aim); g.strokeStyle = '#ffd47a'; g.lineWidth = u * .08; g.strokeRect(X - u * .45, Y - u * .35, u * .9, u * .7); }
}
// Everybody walks at once, a square at a time.
const STEP = still ? 30 : 330; function stepAt(i, now) { const w = R.walkers[i]; if (phase === 'won') return {home: 1}; if (phase !== 'walk') return {p: [w.x, w.y], d: w.d}; const P = lines[i].path, q = Math.max(0, now - show3) / STEP, k = Math.min(P.length - 1, Math.floor(q)), n = Math.min(P.length - 1, k + 1); if (k === P.length - 1 && lines[i].end === 'bed') return {home: 1}; const A = P[k], B = P[n], z = n > k ? A : P[k - 1] || A, y = n > k ? B : A; return {p: mixp(A, B, n > k ? q - k : 0), d: y[0] > z[0] ? 1 : y[0] < z[0] ? 3 : y[1] < z[1] ? 0 : y[1] > z[1] ? 2 : w.d}; }
function letWalk() { if (phase !== 'play' || anim || plan.length) return; phase = 'walk'; told = ''; aim = null; show3 = performance.now(); show(); note(220, .3, .05); setTimeout(ended, Math.max(...lines.map(q => Math.min(q.path.length - 1, q.end === 'round' ? 16 : 99))) * STEP + (still ? 60 : 500)); wake(); }
function ended() { if (phase !== 'walk') return; for (const k in s.at) if (s.at[k]) { if (JOBS[k][2] && lines.some(q => q.path.some(p => near(s.at[k], ...p)))) learn(k, 2); } const bad = lines.findIndex(q => q.end !== 'bed'); if (bad < 0) win(); else { phase = 'play'; told = `${WHO[R.walkers[bad].who]} ${ENDS[lines[bad].end]}. You turn the night back to before that.`; note(160, .3); } show(); wake(); }
let raf = 0; function loop(now) { raf = 0; if (anim && now - anim.t0 >= anim.ms) { anim = null; after(); } paint(now); if (anim || plan.length || phase === 'walk' || !still && phase === 'play' && R.map.some(r => r.includes('w'))) raf = requestAnimationFrame(loop); }
const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
// ---- sound
let ac; function note(f, t = .1, v = .05, w = 0) { if (!S.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime + w; o.type = 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(v, n); a.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(a).connect(ac.destination); o.start(n); o.stop(n + t); } catch {} }
// ---- moving
function learn(k, i) { const id = k + i; if (S.jobs[id] || !JOBS[k] || !JOBS[k][i]) return; S.jobs[id] = 1; fresh = id; note(660, .2); note(880, .25, .05, .09); know(); }
function step(d) { const t = move(R, s, d); if (!t) return false; const c = at(R, t.x, t.y); for (const k in HELPS) if (c === HELPS[k]) learn(k, s.hand === k ? 0 : 1); if (t.cat !== s.cat) { learn('basket', 1); told = 'The cat looks at the basket. Then it’s in the basket.'; } t.dir = d; const c0 = s.cat; anim = {from: s, dir: d, t0: performance.now(), ms: still ? 1 : 125}; s = t; if (s.cat !== c0) look(); note(150 + (s.x + s.y) % 2 * 14, .05, .03); wake(); return true; }
function after() { if (plan.length) { const m = plan.shift(); if (!step(m)) { plan = []; keep(); show(); } } else { keep(); show(); } }
const look = () => { lines = R.walkers.map(w => walk(R, s, w)); };
const keep = () => { S.now = {n: S.room, other: L.made ? S.other : null, s}; save(); };
const NAME = k => 'the ' + NAMES[k];
function act() {
  if (phase !== 'play' || anim || plan.length) return; const t = use(R, s); if (!t) { told = 'There’s nothing here to pick up.'; return show(); }
  past.push(s); t.dir = s.dir; const cat = s.cat !== t.cat, put1 = s.hand; anim = {from: s, dir: s.dir ?? 1, t0: performance.now(), ms: still ? 1 : 260}; s = t; look(); note(s.hand ? 420 : 300, .12, .06); told = ''; aim = null; if (cat) { told = 'The cat looks at the basket. Then it’s in the basket.'; learn('basket', 1); }
  wake(); keep(); show();
}
function go(x, y) {
  if (phase !== 'play' || anim) return; plan = []; aim = null; if (x === s.x && y === s.y) return act(); const m = reach(R, s).get(x + ',' + y);
  if (m) { told = ''; past.push(s); plan = m.path.slice(); after(); return show(); }
  // It can't get there. Say what stops it.
  const r = '#f'.includes(at(R, x, y)) ? 'wall' : why(R, s, x, y); told = NO[r] || (r === 'wall' ? 'You can’t go through that.' : 'You can’t get there from here.'); note(180, .15); show();
}
cv.onclick = e => { const b = cv.getBoundingClientRect(), k = cv.width / b.width, X = (e.clientX - b.left) * k, Y = (e.clientY - b.top) * k, a = Math.floor(X / u - M), c = Math.floor((Y / u - TOP) / SQ), [w, h] = WH(); if (a < 0 || c < 0 || a >= w || c >= h) return; tall ? go(c, R.h - 1 - a) : go(a, c); };
addEventListener('keydown', e => { if ($('box').open || phase !== 'play') return; const i = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key); if (i >= 0) { e.preventDefault(); if (anim) return; const d = tall ? (i + 3) % 4 : i, p = s; if (step(d)) { past.push(p); if (s.cat === p.cat) told = ''; show(); } else { const x = s.x + DX[d], y = s.y + DY[d]; told = NO[why(R, s, x, y)] || ''; show(); } } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); act(); } });
function undo() { if (!past.length || anim) return; plan = []; const o = past.pop(); s = o; look(); told = ''; aim = null; phase = 'play'; keep(); show(); wake(); }
function help() { hint++; if (hint > 1) { const a = solve(R, s); if (!a) told = 'It’s hard to see a way from here. Undo a few, or start the room again, and ask me then.'; else if (a.uses < 0) told = 'You can’t finish from here. Undo a few, or start the room again.'; else if (!a.uses) told = 'That’s it. Let them walk.'; else { aim = a.first; const v = thingAt(s, ...aim); told = `Go to the yellow square and ${s.hand ? v ? `swap ${NAME(s.hand)} for ${NAME(v)}` : `put ${NAME(s.hand)} down` : `pick up ${NAME(v)}`}.`; } } show(); }
function win() { phase = 'won'; plan = []; told = ''; [523, 659, 784].forEach((f, i) => note(f, .3, .05, i * .12)); S.now = null; if (L.made) S.others++; else { S.done[S.room] = 1; S.open = Math.max(S.open, Math.min(ROOMS.length - 1, S.room + 1)); } save(); }
// ---- words
function show() {
  $('sound').textContent = S.sound ? 'Sound on' : 'Sound off'; const say = $('say'), p = (t, c) => say.append(el('p', c, t)), last = !L.made && S.room === ROOMS.length - 1; say.replaceChildren(el('h2', '', L.n));
  if (phase === 'won') { p(L.won, 'won'); if (last) p('That’s the house done, and it’s getting light. You roll back under the stairs. Nobody ever finds out they were up.'); }
  else { if (!L.made && S.room === 0 && !Object.keys(S.done).length) p('You’re the small cleaner that lives under the stairs. Get everybody back to bed without waking them.'); if (!told) p(L.say); if (hint && !told) p(L.idea, 'now'); if (told) p(told, 'now'); }
  const box = $('do'); box.replaceChildren(); const v = thingAt(s, s.x, s.y);
  if (phase === 'won') box.append(btn(L.made || last ? 'Another house' : 'Next room', 'main', () => L.made || last ? other() : load(S.room + 1)));
  else if (phase === 'walk') { const b = btn('Shh', 'main', () => {}); b.disabled = true; box.append(b); }
  else { const ok = lines.every(q => q.end === 'bed'), b = btn(s.hand ? v ? `Swap ${NAME(s.hand)} for ${NAME(v)}` : `Put ${NAME(s.hand)} down` : v ? `Pick up ${NAME(v)}` : 'Tap a square to go there', ok ? 'plain wide' : 'main', act); b.disabled = !s.hand && !v; const n = btn('Undo', 'plain', undo); n.disabled = !past.length; const go = btn(R.walkers.length > 1 ? 'Let them walk' : `Let ${WHO[R.walkers[0].who].replace(/^The/, 'the')} walk`, 'walk' + (ok ? '' : ' no'), letWalk); box.append(...ok ? [go, b] : [b, go], n, btn('Start again', 'plain', () => load(L.made ? -1 : S.room)), btn('A hint', 'plain', help)); }
  wake(); if (innerWidth < 761) sizeCheck();
}
let wide = 0; function sizeCheck() { if (wide !== $('room').clientWidth) { wide = $('room').clientWidth; size(); paint(); } }
function know() {
  const box = $('know'), ks = R ? R.things.map(t => t[0]) : []; box.replaceChildren(el('h3', '', 'What things do')); if (!ks.length) return;
  for (const k of ks) { const d = el('div', 'job' + (fresh.startsWith(k) ? ' new' : '')), c = el('canvas'), t = el('div'); c.width = c.height = 120; if (pics.things.naturalWidth) put(c.getContext('2d'), k, 60, 78, 78); d.append(c, t); const line = (i, w) => { const q = el('p'); q.append(el('span', '', w), S.jobs[k + i] ? JOBS[k][i] : 'you haven’t found out yet'); t.append(q); }; if (JOBS[k][0]) line(0, 'Carried: '); if (JOBS[k][1]) line(1, 'Put down: '); line(2, 'For them: '); box.append(d); } fresh = '';
}
// ---- rooms
function load(n, saved) {
  if (n >= 0) { S.room = n; L = ROOMS[n]; R = L.R; } else { L = {n: 'Another house', say: R2(HOUSES[S.other % HOUSES.length]), idea: 'Which square do they have to come from to walk into bed? Work backwards from there.', won: 'In the morning, nobody remembers a thing.', made: 1}; R = HOUSES[S.other % HOUSES.length]; }
  s = saved || start(R); past = []; phase = 'play'; look(); told = ''; hint = 0; aim = null; anim = null; plan = []; wide = $('room').clientWidth; size(); show(); know(); keep(); scrollTo(0, 0);
}
const R2 = r => { const n = r.walkers.map(w => WHO[w.who]); return n.length > 1 ? 'Two people up in this one.' : 'Somebody’s up here too. They turn right at things, and go to a light.'; };
function other() { S.other = S.others % HOUSES.length; load(-1); }
$('all').onclick = () => {
  const d = $('box'), ol = el('ol'); d.replaceChildren(el('h2', '', 'Tonight’s rooms'), ol); ROOMS.forEach((r, i) => { const li = el('li'), ok = i in S.done; li.append(el('b', '', r.n), el('p', '', ok ? r.won : i <= S.open ? 'Not done yet.' : 'Later.')); if (i <= S.open) li.append(btn(ok ? 'Again' : 'Go', '', () => { d.close(); load(i); })); ol.append(li); });
  const row = el('div', 'row'), b = btn('Another house', 'plain', () => { d.close(); other(); }); b.disabled = !(4 in S.done); row.append(btn('Close', 'main', () => d.close()), b); d.append(row); if (b.disabled) d.append(el('p', '', 'Other houses open after the kitchen.')); d.showModal();
};
$('sound').onclick = () => { S.sound = !S.sound; save(); show(); };
addEventListener('resize', () => { size(); show(); });
if (S.now && S.now.other != null) { S.other = S.now.other; load(-1, S.now.s); } else load(Math.min(S.room, S.open), S.now && S.now.n === S.room ? S.now.s : null);
