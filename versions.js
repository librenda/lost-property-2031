// The strip along the top of every game: back to all games, and a menu of this game's versions.
(() => {
  const root = new URL('.', document.currentScript.src).href;
  const here = location.href.replace(/[?#].*$/, '').replace(/index\.html$/, '').replace(/\/$/, '');
  const game = GAMES.find(g => g.versions.some(v => root + v.dir === here)); if (!game) return;
  const v = game.versions.find(x => root + x.dir === here), bar = document.createElement('nav'), css = document.createElement('style');
  bar.id = 'versions'; bar.setAttribute('aria-label', 'Games and versions');
  css.textContent = '#versions{all:initial;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;flex:none;background:#130d09;color:#e9dcc3;font:15px/1.3 system-ui,sans-serif;padding:0 max(2.4vw,12px);position:relative;z-index:5}#versions a{flex:none;color:inherit;text-decoration:none;white-space:nowrap;padding:12px 0;font:inherit}#versions .why{margin-right:auto}#versions a:hover{text-decoration:underline}#versions label{flex:0 1 auto;display:flex;align-items:center;gap:8px;min-width:0;font:inherit;color:inherit}#versions select{font:inherit;color:inherit;background:#2c2018;border:1px solid #5b4734;border-radius:5px;height:34px;padding:0 6px;min-width:0;width:100%;max-width:420px;text-overflow:ellipsis;cursor:pointer}#versions :focus-visible{outline:3px solid #dfa945;outline-offset:2px}@media(max-width:480px){#versions label span{display:none}}@media print{#versions{display:none}}';
  const a = document.createElement('a'); a.href = root; a.textContent = 'All games';
  const why = document.createElement('a'); const twin = /B$/.test(v.n); why.href = root + (twin ? 'compare.html#' : 'why.html#') + v.dir; why.textContent = twin ? 'Compare A and B' : 'Why it changed'; why.className = 'why';
  const label = document.createElement('label'), word = document.createElement('span'), s = document.createElement('select'); word.textContent = 'Version'; s.setAttribute('aria-label', 'Version of this game');
  const day = d => new Date(d + 'T12:00').toLocaleDateString('en', {day: 'numeric', month: 'short'});
  game.versions.forEach((x, i) => { const o = document.createElement('option'); o.value = x.dir; o.textContent = `${x.n}. ${x.name}, ${day(x.added)}${i || game.versions.length < 2 ? '' : ' (newest)'}`; o.selected = x === v; s.append(o); });
  s.onchange = () => { location.href = root + s.value + '/'; };
  addEventListener('pageshow', () => { s.value = v.dir; });
  label.append(word, s); bar.append(a, why, label); document.head.append(css); document.body.prepend(bar);
})();
