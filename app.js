import { passages } from './passages.js';
import { LEVELS, wpm, accuracy, practiceRun, lettersAt, isRun, newLetters } from './race.js';
import { encodeRun, decodeRun, cleanName } from './link.js';

const $ = (id) => document.getElementById(id);
const text = $('text');
const input = $('input');
const keys = Object.keys(passages);

// Best runs and your name are kept in the browser. If storage is blocked, they last until the page closes.
const saved = (() => {
  try { return JSON.parse(localStorage.getItem('type-racer-ghost')) ?? {}; } catch { return {}; }
})();
saved.best ??= {};
if (!Object.hasOwn(LEVELS, saved.level)) saved.level = 'medium';
saved.useBest ??= true; // race your best run when there is one, or the practice ghost at `level`
const save = () => { try { localStorage.setItem('type-racer-ghost', JSON.stringify(saved)); } catch { /* storage is blocked */ } };
const bestRun = (key) => (isRun(saved.best[key], passages[key]) ? saved.best[key] : null);

let key = keys[Math.floor(Math.random() * keys.length)];
let friend = null; // { key, run, name } when the page was opened from a challenge link
let race;

function newRace() {
  const own = bestRun(key);
  const rival = friend
    ? { run: friend.run, label: friend.name ? `${friend.name}'s ghost` : "Your friend's ghost", name: friend.name || 'your friend' }
    : own && saved.useBest ? { run: own, label: 'Your best run', name: 'your ghost' }
    : { run: practiceRun(passages[key], LEVELS[saved.level]), label: `${saved.level[0].toUpperCase()}${saved.level.slice(1)} ghost`, name: 'the ghost' };
  race = { rival, run: [], misses: 0, start: null, haunted: 0, typed: '' };

  const letters = [...passages[key]].map((letter) => Object.assign(document.createElement('span'), { textContent: letter }));
  const caret = Object.assign(document.createElement('i'), { id: 'caret' });
  const ghost = Object.assign(document.createElement('i'), { id: 'ghost' });
  ghost.innerHTML = `<svg viewBox="0 0 26 30" aria-hidden="true"><path fill="#fff" d="M13 1C6 1 2 6 2 13v15l4-3 3.500 3 3.500-3 3.500 3 3.500-3 4 3V13C24 6 20 1 13 1z"/><circle cx="10" cy="12" r="1.900" fill="#24263d"/><circle cx="17" cy="12" r="1.900" fill="#24263d"/></svg>`;
  text.replaceChildren(...letters, caret, ghost);
  text.classList.remove('miss');
  Object.assign(race, { letters, caret, ghost });

  $('rival').textContent = `${rival.label}: ${wpm(letters.length, rival.run.at(-1))} wpm`;
  say(friend ? `Start typing to race ${rival.name}` : 'Start typing to race');
  $('stats').textContent = '';
  $('again').textContent = 'Restart';
  $('open').hidden = !own;
  $('levels').hidden = !!friend; // a challenge is always against the friend
  for (const button of $('levels').children) {
    const { ghost: choice } = button.dataset;
    button.setAttribute('aria-pressed', choice === (own && saved.useBest ? 'best' : saved.level));
    if (choice === 'best') button.hidden = !own;
  }
  input.value = '';
  draw();
  input.focus({ preventScroll: true });
}

function say(message, ahead = false) {
  if ($('say').textContent !== message) $('say').textContent = message;
  $('say').classList.toggle('ahead', ahead);
}

const finished = () => race.run.length === race.letters.length;

// Where the letter at i starts. One past the end is the right edge of the last letter.
function place(i) {
  const letter = race.letters[Math.min(i, race.letters.length - 1)];
  return { x: letter.offsetLeft + (i < race.letters.length ? 0 : letter.offsetWidth), y: letter.offsetTop, height: letter.offsetHeight };
}

function draw() {
  const { rival, run, letters, caret, ghost } = race;
  const time = race.start === null ? null : performance.now() - race.start;

  const you = place(run.length);
  caret.style.height = `${you.height}px`;
  caret.style.transform = `translate(${you.x - 2}px, ${you.y}px)`;

  if (time !== null) {
    const now = lettersAt(rival.run, time, race.haunted);
    while (race.haunted < now) letters[race.haunted++].classList.add('haunted');
  }
  const at = race.haunted;
  const from = place(at);
  const to = place(at + 1);
  let x = from.x;
  // Glide between letters, except when the next one is on a new line.
  if (time !== null && at > 0 && at < letters.length && from.y === to.y) {
    x += (to.x - from.x) * Math.min(1, (time - rival.run[at - 1]) / (rival.run[at] - rival.run[at - 1] || 1));
  }
  ghost.style.transform = `translate(${x - 11}px, ${from.y - 31}px)`;

  if (time !== null && !finished()) {
    const lead = run.length - at;
    const count = `${Math.abs(lead)} ${Math.abs(lead) === 1 ? 'letter' : 'letters'}`;
    say(lead > 0 ? `${count} ahead` : lead < 0 ? `${count} behind` : 'Neck and neck', lead > 0);
    if (time > 1500) $('stats').textContent = `${wpm(run.length, time)} wpm`;
  }
}

function type(letter) {
  if (finished()) return;
  if (letter !== race.letters[race.run.length].textContent) {
    if (race.start !== null) race.misses++;
    text.classList.add('miss');
    return;
  }
  text.classList.remove('miss');
  const now = performance.now(); // read once, so the first letter is always at exactly 0
  if (race.start === null) {
    race.start = now;
    $('say').setAttribute('aria-live', 'off'); // it changes many times a second during a race
    const mine = race;
    requestAnimationFrame(function frame() {
      if (race !== mine) return;
      draw();
      if (!finished() || race.haunted < race.letters.length) requestAnimationFrame(frame);
    });
  }
  race.letters[race.run.length].classList.add('done');
  race.run.push(Math.round(now - race.start));
  if (finished()) finish();
}

function finish() {
  const { run, rival, misses } = race;
  const gap = rival.run.at(-1) - run.at(-1);
  const seconds = `${(Math.abs(gap) / 1000).toFixed(1)}s`;
  const winner = rival.name[0].toUpperCase() + rival.name.slice(1);
  $('say').setAttribute('aria-live', 'polite');
  say(gap > 0 ? `You beat ${rival.name} by ${seconds}` : gap < 0 ? `${winner} won by ${seconds}` : 'A dead heat', gap > 0);
  $('stats').textContent = `${wpm(run.length, run.at(-1))} wpm, ${accuracy(run.length, misses)}% accuracy`;

  const own = bestRun(key);
  const better = !own || run.at(-1) < own.at(-1);
  if (better && isRun(run, passages[key])) {
    saved.best[key] = run;
    save();
  }
  race.newBest = better && !friend;
  $('again').textContent = race.newBest ? 'Race your new ghost' : 'Race again';
  $('open').hidden = !bestRun(key);
}

input.addEventListener('input', () => {
  const added = newLetters(race.typed, input.value);
  race.typed = input.value;
  for (const letter of added) type(letter);
});
for (const event of ['paste', 'drop']) input.addEventListener(event, (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  if ($('dialog').open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') newRace();
  // Typing works even if the passage lost focus. Space still presses a focused button.
  else if (e.key.length === 1 && e.target !== input && !(e.key === ' ' && e.target.tagName === 'BUTTON')) input.focus();
});
new ResizeObserver(() => draw()).observe(text);

$('again').onclick = () => {
  if (race.newBest) chooseGhost('best');
  else newRace();
};
function chooseGhost(choice) {
  saved.useBest = choice === 'best';
  if (!saved.useBest) saved.level = choice;
  save();
  newRace();
}
for (const button of $('levels').children) button.onclick = () => chooseGhost(button.dataset.ghost);
$('next').onclick = () => {
  const others = keys.filter((other) => other !== key);
  key = others[Math.floor(Math.random() * others.length)];
  friend = null;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  newRace();
};

// Dark and light. Follows the device until you choose with the button.
const root = document.documentElement;
const deviceDark = matchMedia('(prefers-color-scheme: dark)');
function showTheme(theme) {
  root.dataset.theme = theme;
  $('theme').title = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
  $('theme').setAttribute('aria-label', $('theme').title);
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--fog').trim();
}
$('theme').onclick = () => {
  saved.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  save();
  showTheme(saved.theme);
};
deviceDark.addEventListener('change', () => { if (!saved.theme) showTheme(deviceDark.matches ? 'dark' : 'light'); });
showTheme(root.dataset.theme);

// Sending a challenge
function updateLink() {
  const name = cleanName($('name').value);
  const run = bestRun(key);
  const link = `${location.origin}${location.pathname}#r=${encodeRun(key, run, name)}`;
  $('link').value = link;
  $('whatsapp').href = `https://wa.me/?text=${encodeURIComponent(`Can you out-type my ghost? I got ${wpm(run.length, run.at(-1))} wpm. ${link}`)}`;
  $('copy').textContent = 'Copy link';
}
$('open').onclick = () => {
  const run = bestRun(key);
  $('offer').textContent = `They'll race your best run on this passage: ${wpm(run.length, run.at(-1))} wpm.`;
  $('name').value = saved.name ?? '';
  updateLink();
  $('dialog').showModal();
};
$('name').oninput = () => {
  saved.name = cleanName($('name').value);
  save();
  updateLink();
};
$('form').onsubmit = (e) => e.preventDefault();
$('close').onclick = () => $('dialog').close();
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('link').value);
    $('copy').textContent = 'Copied';
  } catch {
    $('link').select(); // no clipboard access, so leave it ready to copy by hand
    $('copy').textContent = 'Press Ctrl+C';
  }
};

function load() {
  const code = location.hash.match(/^#r=(.*)$/)?.[1];
  friend = code ? decodeRun(code) : null;
  if (friend) key = friend.key;
  newRace();
  if (code && !friend) say("That challenge link is broken, but you can race this ghost instead");
}
window.addEventListener('hashchange', load);
load();
