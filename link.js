// A challenge travels inside the link itself (the part after #), so no server is needed.
// It holds the passage's key, the gap before each letter, and the sender's name.
import { passages } from './passages.js';
import { isRun } from './race.js';

export const MAX_NAME = 20;
const STEP = 10; // times are kept to 10 ms, which is enough to look the same
const LONGEST = 36 ** 2 - 1; // each gap gets two characters, so a pause is cut off at about 13 seconds

export const cleanName = (name) => [...name.trim().replace(/\s+/g, ' ')].slice(0, MAX_NAME).join('').trim();

export function encodeRun(key, run, name = '') {
  const steps = run.map((t) => Math.round(t / STEP));
  const gaps = steps.map((t, i) => Math.min(LONGEST, i ? t - steps[i - 1] : 0).toString(36).padStart(2, '0'));
  const bytes = new TextEncoder().encode(cleanName(name));
  const safeName = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${key}.${gaps.join('')}.${safeName}`;
}

// Returns { key, run, name }, or null if the link is broken.
export function decodeRun(code) {
  try {
    const [key, gaps, name, ...extra] = code.split('.');
    if (extra.length || !Object.hasOwn(passages, key) || !/^([0-9a-z]{2})+$/.test(gaps)) return null;
    let sum = 0;
    const run = gaps.match(/../g).map((gap) => (sum += parseInt(gap, 36) * STEP));
    if (!isRun(run, passages[key])) return null;
    const raw = atob(name.replace(/-/g, '+').replace(/_/g, '/'));
    const text = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
    return { key, run, name: cleanName(text) };
  } catch {
    return null;
  }
}
