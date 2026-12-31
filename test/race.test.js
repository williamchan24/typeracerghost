import test from 'node:test';
import assert from 'node:assert/strict';
import { wpm, accuracy, practiceRun, lettersAt, isRun, newLetters, LEVELS } from '../race.js';
import { passages } from '../passages.js';

test('measures speed and accuracy', () => {
  assert.equal(wpm(100, 60000), 20);
  assert.equal(wpm(10, 0), 0);
  assert.equal(accuracy(100, 0), 100);
  assert.equal(accuracy(400, 1), 99); // never rounds up to a perfect score
});

test('the practice ghost is a proper run at the right speed, on every level and passage', () => {
  for (const [key, text] of Object.entries(passages)) {
    for (const speed of Object.values(LEVELS)) {
      const run = practiceRun(text, speed);
      assert.ok(isRun(run, text), key);
      assert.equal(wpm(text.length, run.at(-1)), speed, key);
    }
  }
});

test('a replay types each letter on time', () => {
  const run = [0, 100, 250];
  assert.deepEqual([0, 99, 100, 249, 250, 9999].map((ms) => lettersAt(run, ms)), [1, 1, 2, 2, 3, 3]);
  assert.equal(lettersAt(run, 250, 2), 3);
});

test('rejects runs that do not fit the passage', () => {
  assert.ok(isRun([0, 5, 9], 'abc'));
  for (const bad of [null, 'abc', [0, 5], [1, 5, 9], [0, 9, 5], [0, 0, 0], [0, null, 9], [0, NaN, 9]]) assert.ok(!isRun(bad, 'abc'));
});

test('finds the letters a keyboard added', () => {
  assert.equal(newLetters('', 'T'), 'T');
  assert.equal(newLetters('Th', 'The'), 'e');
  assert.equal(newLetters('Thx', 'The'), 'e'); // a corrected letter
  assert.equal(newLetters('The', 'Th'), ''); // backspace
  assert.equal(newLetters('it', 'it’'), "'"); // curly quotes from phones
});

test('passages can be typed on any keyboard and are a similar length', () => {
  assert.equal(new Set(Object.values(passages)).size, Object.keys(passages).length);
  for (const [key, text] of Object.entries(passages)) {
    assert.match(key, /^[a-z]+$/);
    assert.match(text, /^[A-Za-z ,.:']+$/, key);
    assert.doesNotMatch(text, / {2}|^ | $/, key);
    assert.ok(text.length >= 85 && text.length <= 125, `${key}: ${text.length}`);
  }
});
