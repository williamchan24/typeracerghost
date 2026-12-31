import test from 'node:test';
import assert from 'node:assert/strict';
import { files, page, version } from '../stamp.js';

test('index.html asks for the current version of every file (if not, run npm run stamp)', () => {
  for (const file of files) assert.ok(page().includes(`${file}?v=${version()}"`), file);
});
