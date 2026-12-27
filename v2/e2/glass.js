'use strict';
// The person at the window, seen through reeded glass. Everything here is drawn, nothing is a photograph.
const Glass = (() => {
  const cv = document.getElementById('glass'), cx = cv.getContext('2d'), W = cv.width, H = cv.height;
  const a = document.createElement('canvas'), ax = a.getContext('2d'), b = document.createElement('canvas'), bx = b.getContext('2d'); a.width = b.width = W / 2; a.height = b.height = H / 2;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  let who = null, from = 0, to = 0, t0 = 0, sky = 'plain', last = 0;
  const e = (x, y, rx, ry, c, rot = 0) => { ax.fillStyle = c; ax.beginPath(); ax.ellipse(x, y, rx, ry, rot, 0, 7); ax.fill(); };
  function body(p, x, bob) {
    const top = 74 - p.h * 260 + bob, s = p.h < -.15 ? .84 : 1;
    ax.save(); ax.translate(x, top); ax.scale(s, s);
    if (p.hair2 === 'long') e(0, 22, 37, 54, p.hair);
    if (p.hair2 === 'curls') for (let i = 0; i < 9; i++) e(Math.cos(i * .7 + 2.7) * 33, 4 + Math.sin(i * .7 + 2.7) * 32, 15, 15, p.hair);
    if (p.hair2 === 'bun') e(6, -41, 15, 13, p.hair); if (p.hair2 === 'bunches') { e(-38, 20, 12, 22, p.hair); e(38, 20, 12, 22, p.hair); }
    ax.fillStyle = p.skin; ax.fillRect(-13, 24, 26, 34);
    ax.fillStyle = p.coat; ax.beginPath(); ax.moveTo(-15, 50); ax.bezierCurveTo(-50, 58, -88, 66, -94, 112); ax.lineTo(-104, 330); ax.lineTo(104, 330); ax.lineTo(94, 112); ax.bezierCurveTo(88, 66, 50, 58, 15, 50); ax.fill();
    ax.fillStyle = '#0003'; ax.beginPath(); ax.moveTo(-13, 52); ax.lineTo(3, 128); ax.lineTo(3, 330); ax.lineTo(-3, 330); ax.lineTo(-3, 128); ax.lineTo(13, 52); ax.fill(); ax.fillStyle = '#ffffff1c'; ax.fillRect(-92, 70, 40, 260);
    if (p.scarf) { ax.fillStyle = p.scarf; ax.beginPath(); ax.ellipse(0, 54, 33, 14, 0, 0, 7); ax.fill(); ax.fillRect(8, 56, 20, 74); }
    e(0, 6, 27, 34, p.skin); e(-10, 12, 9, 7, '#c4624733'); e(11, 12, 9, 7, '#c4624733');
    ax.fillStyle = p.hair; ax.beginPath(); ax.ellipse(0, -9, 30, 25, 0, Math.PI * .93, Math.PI * 2.07); ax.fill();
    if (p.beard) { ax.fillStyle = p.beard; ax.beginPath(); ax.ellipse(0, 18, 26, 25, 0, 0, Math.PI); ax.fill(); }
    ax.fillStyle = '#2a181299'; ax.fillRect(-15, 0, 10, 5); ax.fillRect(5, 0, 10, 5); e(0, 23, 7, 2.4, '#8a3b3088');
    if (p.specs) { ax.strokeStyle = '#20140f'; ax.lineWidth = 3; ax.strokeRect(-20, -4, 16, 13); ax.strokeRect(4, -4, 16, 13); }
    const hc = p.hatc || p.coat; if (p.hat === 'beanie') { ax.fillStyle = hc; ax.beginPath(); ax.ellipse(0, -10, 32, 30, 0, Math.PI, Math.PI * 2); ax.fill(); ax.fillRect(-32, -15, 64, 9); }
    if (p.hat === 'cap') { ax.fillStyle = hc; ax.beginPath(); ax.ellipse(0, -13, 32, 22, 0, Math.PI, Math.PI * 2); ax.fill(); ax.fillStyle = '#0005'; ax.fillRect(-32, -16, 60, 7); }
    if (p.hat === 'brim') { ax.fillStyle = hc; ax.fillRect(-27, -44, 54, 32); e(0, -14, 51, 8, hc); ax.fillStyle = '#0005'; ax.fillRect(-27, -22, 54, 6); }
    ax.restore();
  }
  function street(day) {
    const wet = sky === 'rain', g = ax.createLinearGradient(0, 0, 0, a.height), c = wet ? ['#8c979b', '#6d7778', '#454b4a'] : day < .35 ? ['#cfd9d3', '#d9c7a4', '#8b7a62'] : day < .75 ? ['#b9d3d8', '#dcd3b8', '#97856b'] : ['#e8a86b', '#c67e58', '#5b4038'];
    g.addColorStop(0, c[0]); g.addColorStop(.6, c[1]); g.addColorStop(1, c[2]); ax.fillStyle = g; ax.fillRect(0, 0, a.width, a.height);
    for (const [x, w, y, k] of [[0, 62, 62, '#9b6e58'], [62, 54, 42, '#7e8b8c'], [200, 60, 52, '#b28e62'], [260, 70, 34, '#86685c']]) { ax.fillStyle = k; ax.globalAlpha = wet ? .5 : .72; ax.fillRect(x, y, w, 170); ax.fillStyle = day > .75 ? '#ffd98a' : '#dfe6df'; for (let i = 0; i < 4; i++) ax.fillRect(x + 10 + i % 2 * 24, y + 16 + (i >> 1) * 36, 11, 16); ax.globalAlpha = 1; }
  }
  const ribs = document.createElement('canvas'), rx = ribs.getContext('2d'), R = 22; ribs.width = W; ribs.height = H;
  for (let x = 0; x < W; x += R) { const g = rx.createLinearGradient(x, 0, x + R, 0); g.addColorStop(0, '#0006'); g.addColorStop(.16, '#0000'); g.addColorStop(.3, '#fff5'); g.addColorStop(.44, '#fff0'); g.addColorStop(.86, '#0000'); g.addColorStop(1, '#0005'); rx.fillStyle = g; rx.fillRect(x, 0, R, H); }
  const sh = rx.createLinearGradient(0, 0, W, H); sh.addColorStop(0, '#fff3'); sh.addColorStop(.35, '#fff0'); sh.addColorStop(1, '#1a0f0855'); rx.fillStyle = sh; rx.fillRect(0, 0, W, H);
  function draw(now) {
    const q = Math.min(1, (now - t0) / 700), k = 1 - (1 - q) ** 3, x = still.matches ? to : from + (to - from) * k, sway = still.matches ? 0 : Math.sin(now / 900) * 2.2;
    street(Glass.day || .2);
    if (who && Math.abs(x) < 260) { const p = who.pair; if (p) body(p, 165 + x + 62, sway); body(who, 165 + x + sway + (p ? -56 : 0), Math.sin(now / 640) * 1.2 * (still.matches ? 0 : 1)); }
    bx.filter = 'blur(4.2px)'; bx.drawImage(a, 0, 0); bx.filter = 'none';
    // each rib is a small lens: it squeezes a wider slice of the street into its own width
    for (let i = 0; i < W / R; i++) { const c = (i + .5) * R / 2, w = R / 2 * 1.75; cx.drawImage(b, Math.max(0, Math.min(b.width - w, c - w / 2)), 0, w, b.height, i * R, 0, R, H); }
    cx.drawImage(ribs, 0, 0);
    if (sky === 'rain') { cx.strokeStyle = '#eef4f455'; cx.lineWidth = 2; cx.beginPath(); for (let i = 0; i < 34; i++) { const X = i * 97 % W, Y = (i * 53 + now / (4 + i % 4)) % (H + 60) - 30; cx.moveTo(X, Y); cx.lineTo(X - 1, Y + 14 + i % 5 * 5); } cx.stroke(); }
  }
  function loop(now) { if (now - last > (now - t0 < 800 ? 30 : 90)) { last = now; if (!document.hidden) draw(now); } if (!still.matches) requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  const go = () => { t0 = performance.now(); if (still.matches) draw(t0 + 900); };
  return {day: .2, sky(s) { sky = s; go(); }, enter(p) { who = p; from = -270; to = 0; go(); }, leave() { from = 0; to = 290; go(); }, empty() { who = null; go(); }, show(p) { who = p; from = to = 0; go(); }};
})();
