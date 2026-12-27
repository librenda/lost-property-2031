'use strict';
// ---- the real helper: what's wrong, how it's powered, and what to try, cheapest first.
const WRONG = {dead: 'Nothing happens', sometimes: 'It comes and goes', fades: 'It runs down too fast', part: 'Only part of it works', weak: 'It’s weak or noisy', wet: 'It got wet', swollen: 'The battery is swollen, hot or smells'};
const POWER = {wall: 'It plugs into the wall', charge: 'It charges up', cells: 'It takes ordinary batteries'};
const freshHelp = () => ({name: '', wrong: null, power: null, done: []});
function steps(w, p) {
  if (w === 'swollen') return [
    ['Stop using it, and stop charging it', 'Unplug the charger first, if you can do that safely.'], ['Don’t press, bend or pierce it', 'Not even to make the lid fit.'], ['Move it away from anything that burns', 'Outdoors is best. If you can take the battery out easily, put it in sand or cat litter.'],
    ['Call your local hazardous waste centre', 'Tell them it’s swollen before you bring it. Ordinary battery boxes usually won’t take it, and it never goes in the bin.']];
  if (w === 'wet') return [
    ['Switch it off at the wall before you touch it', 'If you can’t reach the switch without touching something wet, turn the power off at the main panel.'], ['Take out the batteries, if they come out', ''], ['Wipe it, and tip the water out', 'Every flap and cover open.'], ['Leave it somewhere airy for a couple of days', 'No oven and no hairdryer.'], ['Don’t switch it on to see if it’s dry', 'That’s often what finishes it off. If it plugs into the wall, have someone check it first.']];
  const a = [];
  if (p === 'wall') a.push(['Try a socket you know works', 'Plug a lamp into it first.'], ['Look along the whole cable', 'Any cut, melted or bare bit, and you stop there.']);
  if (p === 'charge') a.push(['Try another cable, then another charger', 'One at a time, so you know which it was.'], ['Look into the charging hole with a torch', 'Pocket fluff packs down hard. With it switched off, tease it out with a wooden toothpick.'], ['Leave it charging for an hour', 'A completely empty battery can take a while to show any sign of life.']);
  if (p === 'cells') a.push(['Put in a full set of new batteries', 'All at once, and check which way round they go.'], ['Look at the metal contacts', 'Green or white crust? Wear gloves. Rub it off with a cotton bud dipped in white vinegar, then one dipped in rubbing alcohol. Let it dry.']);
  if (w === 'dead') a.push(['Hold the power button down for half a minute', 'Some things only look dead, and this restarts them.'], ['Let it cool, if it was working hard', 'Many motors and heaters switch themselves off when they get too hot. Try again in half an hour.']);
  if (w === 'sometimes') a.push(['Wiggle one thing at a time', 'The plug, the cable at each end, the battery door, the button. Whatever makes it change is where the trouble is.'], ['Press the button twenty times', 'A dirty button often works again for a while. That tells you it wants cleaning.']);
  if (w === 'fades') a.push(['Turn off what it doesn’t need', 'Brightness, wireless, anything always listening.'], ['Find out how old the battery is', 'Rechargeable batteries wear out after some years. A new battery is far cheaper than a new thing.']);
  if (w === 'part') a.push(['Write down what still works', 'Everything those parts share is fine, so you can cross it off.'], ['Look for a setting, a mute or a hidden switch', 'It’s worth the thirty seconds.']);
  if (w === 'weak') a.push(['Empty it and clean every filter', 'Bags, trays, meshes. Wash only what the manual says you can.'], ['Clear the vents and anything that turns', 'Unplugged, with a dry brush. Look for hair and string.'], ['Listen for where the noise is', 'A rattle is usually something loose. A grinding noise means stop using it.']);
  a.push(['Search the model number and the fault', 'The number is on a sticker underneath. Someone has nearly always had the same one.']);
  return a;
}
function drawHelp(H, {el, save, box, back}) {
  const again = () => drawHelp(H, {el, save, box, back}), btn = (s, c, f) => { const b = el('button', c, s); b.type = 'button'; b.onclick = f; return b; }, s = el('div', 'sheet');
  const chips = (set, key) => { const d = el('div', 'chips'); for (const [k, t] of Object.entries(set)) { const b = btn(t, '', () => { H[key] = k; H.done = []; save(); again(); }); b.setAttribute('aria-pressed', H[key] === k); d.append(b); } return d; };
  const name = el('input'); name.type = 'text'; name.value = H.name; name.maxLength = 60; name.placeholder = 'A toaster, a torch, a toy…'; name.id = 'thing'; const lb = el('label', '', 'What is it?'); lb.htmlFor = 'thing';
  s.append(el('h2', '', 'Mend something real'), el('p', '', 'Two questions, then a short list, cheapest things first. Do them in order, and stop when it works.'), lb, name, el('h3', '', 'What’s wrong with it?'), chips(WRONG, 'wrong'));
  const plain = ['swollen', 'wet'].includes(H.wrong); if (H.wrong && !plain) s.append(el('h3', '', 'Where does its power come from?'), chips(POWER, 'power'));
  if (H.wrong && (plain || H.power)) {
    const list = steps(H.wrong, plain ? null : H.power), ol = el('ol', 'steps'), note = el('p', 'note');
    const words = () => { const n = H.name.trim() || 'It', did = list.filter(([t]) => H.done.includes(t)).map(([t]) => t.toLowerCase()); return `${n[0].toUpperCase() + n.slice(1)}. ${WRONG[H.wrong]}.${plain || !H.power ? '' : ` ${POWER[H.power]}.`}\n${did.length ? 'Already done: ' + did.join('; ') + '.' : 'Nothing tried yet.'}\nWhen it started:\nWhat happened just before:\nModel number:`; };
    for (const [t, more] of list) { const li = el('li'), l = el('label'), c = el('input'), sp = el('span', '', t); c.type = 'checkbox'; c.checked = H.done.includes(t); if (more) sp.append(el('small', '', more)); c.onchange = () => { H.done = c.checked ? [...H.done, t] : H.done.filter(x => x !== t); note.textContent = words(); save(); }; l.append(c, sp); li.append(l); ol.append(li); }
    name.oninput = () => { H.name = name.value; note.textContent = words(); save(); };
    s.append(el('h3', '', H.wrong === 'swollen' ? 'Do this now' : 'Try these, in this order'), ol); const stop = el('div', 'stop');
    stop.append(el('strong', '', 'Where to stop'), el('p', '', H.wrong === 'swollen' ? 'If it hisses, smokes or catches fire, don’t touch it. Get everyone out and call the emergency number.' : 'Don’t open anything that plugs into the wall. Some things, like microwaves, can hold a dangerous charge long after you unplug them. If you see scorch marks, bare wire or a swollen battery, stop.')); s.append(stop);
    if (H.wrong !== 'swollen') { note.textContent = words(); const copy = btn('Copy the note', 'go', async () => { try { await navigator.clipboard.writeText(note.textContent); copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy the note'; }, 1800); } catch { copy.textContent = 'Select the note above to copy it'; } }), r = el('div', 'row noprint');
      r.append(copy, btn('Print the list', 'pale', () => window.print()), btn('Back to the bench', 'pale', back)); s.append(el('h3', '', 'Still broken? Take this with you'), el('p', '', 'Many towns have a repair café, where volunteers mend things with you for free. At the ones that kept count in 2022, about six in ten things went home working. Bring this note, and bring the cable.'), note, r); } else s.append(btn('Back to the bench', 'pale', back));
  } else { name.oninput = () => { H.name = name.value; save(); }; s.append(btn('Back to the bench', 'pale', back)); }
  s.append(el('p', 'fine', 'Checked on 27 December 2026 against battery advice from the City of Calgary and the University of Reading, iFixit’s guide to cleaning contacts, and Repair Café’s 2022 count. What you type stays in this browser.')); box.replaceChildren(s);
}
if (typeof module !== 'undefined') module.exports = {steps, WRONG, POWER};
