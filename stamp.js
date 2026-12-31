// Browsers keep files for a while, so after an update someone could get the new page with
// old code. index.html asks for app.js?v=<version>, and the version changes with the files.
// Run `npm run stamp` after changing any file below. The tests fail if you forget.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
export const files = ['style.css', 'app.js', 'race.js', 'link.js', 'passages.js'];
export const page = () => read('index.html');
export const version = () => createHash('sha256').update(files.map(read).join('\0')).digest('hex').slice(0, 8);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('index.html', import.meta.url), page().replace(/\?v=\w+/g, `?v=${version()}`));
  console.log(`Stamped index.html with ${version()}`);
}
