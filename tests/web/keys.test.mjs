// A page's keys are for the page. While a dialog is open over it, the same press belongs to the dialog: Escape closes
// an enlarged picture, and must not also leave the book behind it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';

const web = new URL('../../eastroom/web/', import.meta.url);
const PAGE_LISTENER = /(?:(?<![\w$.)\]])|\b(?:window|globalThis|self|document|document\.body|document\.documentElement)\.)(?:addEventListener\(\s*(['"`])key(?:down|up|press)\1(?!, \w+, \{ once: true \}\))|onkey(?:down|up|press)\s*=(?!=))/g;

function pageListeners(source) {                                  // a listener that goes away after one key (sound.js wakes the speaker with it) is no shortcut
  return [...source.matchAll(PAGE_LISTENER)].map((m) => source.slice(0, m.index).split('\n').length);
}

test('only keys.js listens for keys on the whole page', () => {
  const found = readdirSync(web).filter((n) => /\.(js|html)$/.test(n) && n !== 'keys.js')
    .flatMap((n) => pageListeners(readFileSync(new URL(n, web), 'utf8')).map((line) => `eastroom/web/${n}:${line}`));
  assert.deepEqual(found, [], `${found.join(', ')}: a key listener on the whole page also hears the keys meant for an open dialog. Use shortcuts() from eastroom/web/keys.js, which leaves those alone.`);
});

test('the search for page listeners tells them from the keys of one control', () => {
  for (const bad of ["addEventListener('keydown', (e) => {", 'window.addEventListener("keyup", act)', "document.addEventListener('keydown', act)", 'window.onkeydown = act', "go(); addEventListener('keydown', act, true)"]) assert.equal(pageListeners(bad).length, 1, bad);
  for (const fine of ["pace.addEventListener('keydown', (e) => {", "$('#pace').addEventListener('keydown', act)", 'el.onkeydown = act', "addEventListener('keydown', load, { once: true })", "addEventListener('pointerdown', act)"]) assert.equal(pageListeners(fine).length, 0, fine);
});

test('a shortcut hears plain keys, and none while a dialog is open', async () => {
  let press, open = false;
  globalThis.addEventListener = (type, act) => { assert.equal(type, 'keydown'); press = act; };
  globalThis.document = { querySelector: (s) => { assert.equal(s, 'dialog:modal'); return open ? {} : null; } };
  const { shortcuts } = await import('../../eastroom/web/keys.js'), heard = [];
  shortcuts((e) => heard.push(e.key));
  press({ key: 'Escape' });
  open = true;
  for (const key of ['Escape', 'l', 'm', ' ']) press({ key });
  open = false;
  press({ key: 'l' });
  for (const held of ['metaKey', 'ctrlKey', 'altKey']) press({ key: 'l', [held]: true });
  assert.deepEqual(heard, ['Escape', 'l']);
});
