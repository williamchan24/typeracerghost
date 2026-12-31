import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeRun, decodeRun, cleanName, MAX_NAME } from '../link.js';
import { practiceRun } from '../race.js';
import { passages } from '../passages.js';

const run = practiceRun(passages.train, 40);

test('a run and a name survive the trip through a link', () => {
  for (const name of ['William', '', '茶 🥮', "O'Neil <b>"]) {
    const code = encodeRun('train', run, name);
    assert.match(code, /^[\w.-]+$/);
    assert.ok(code.length < 400);
    const back = decodeRun(code);
    assert.equal(back.key, 'train');
    assert.equal(back.name, name);
    back.run.forEach((t, i) => assert.ok(Math.abs(t - run[i]) <= 5)); // rounding never adds up
  }
});

test('a very long pause is cut short instead of breaking the link', () => {
  const slow = run.map((t, i) => (i > 50 ? t + 60000 : t));
  assert.ok(decodeRun(encodeRun('train', slow)));
});

test('names are tidied and kept short', () => {
  assert.equal(cleanName('  Will   Chan '), 'Will Chan');
  assert.equal([...cleanName('🥮'.repeat(50))].length, MAX_NAME);
});

test('broken links return null', () => {
  const good = encodeRun('train', run, 'Sam');
  const [key, gaps, name] = good.split('.');
  for (const bad of ['', 'train', '%%%', `nope.${gaps}.${name}`, `toString.${gaps}.${name}`, `${key}.${gaps.slice(2)}.${name}`,
    `${key}.${gaps.slice(1)}.${name}`, `${key}.${gaps.toUpperCase()}!.${name}`, `${key}.${gaps}`, `${key}.${gaps}._w`, `${good}.x`,
    `${key}.${'00'.repeat(run.length)}.${name}`]) assert.equal(decodeRun(bad), null, bad);
});
