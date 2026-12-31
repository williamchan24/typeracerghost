// The rules of a race. A run is a list of times: run[i] is how many milliseconds
// after the first letter the letter at i was typed. That is all a ghost needs.
export const PRACTICE_WPM = 40;

// Five letters count as one word, which is the usual way to measure typing speed.
export const wpm = (letters, ms) => (ms > 0 ? Math.round(letters / 5 / (ms / 60000)) : 0);

export const accuracy = (letters, misses) => Math.floor((letters / (letters + misses)) * 100);

// A made-up run, so there is someone to race before you have a run of your own.
// The gaps between letters vary a little, to look like a person typing.
export function practiceRun(text) {
  const gaps = [...text].map((c, i) => (i ? 0.7 + 0.6 * Math.abs(Math.sin(i * 2.7)) + (c === ' ' ? 0.4 : 0) : 0));
  const total = gaps.reduce((a, b) => a + b, 0);
  const finish = (text.length / 5 / PRACTICE_WPM) * 60000;
  let sum = 0;
  return gaps.map((gap) => Math.round(((sum += gap) / total) * finish));
}

// How many letters a run has typed after `ms`. `from` skips letters already counted.
export function lettersAt(run, ms, from = 0) {
  let n = from;
  while (n < run.length && run[n] <= ms) n++;
  return n;
}

// True if the run could really belong to this passage.
export const isRun = (run, text) =>
  Array.isArray(run) && run.length === text.length && run[0] === 0 && run.at(-1) > 0 &&
  run.every((t, i) => Number.isFinite(t) && (i === 0 || t >= run[i - 1]));

// The letters added to a text box since last time. Phones often rewrite the word being typed
// instead of adding one letter, so compare the two values and ignore the part they share.
export function newLetters(before, after) {
  let same = 0;
  while (same < before.length && before[same] === after[same]) same++;
  return after.slice(same).replace(/[‘’]/g, "'").replace(/\u00a0/g, ' ');
}
