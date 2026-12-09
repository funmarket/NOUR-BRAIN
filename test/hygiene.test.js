import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// This repository is public. It carries source, synthetic examples and documentation only.
// Patterns are assembled from fragments so this file does not match itself.
const root = fileURLToPath(new URL('..', import.meta.url));
const SKIP = new Set(['.git', 'node_modules']);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name)) return [];
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const patterns = [
  ['private key block', new RegExp(['-----BEGIN', '[A-Z ]*PRIVATE KEY-----'].join(' '))],
  ['GitHub token', new RegExp(['gh[pousr]', '_[A-Za-z0-9]{30,}'].join(''))],
  ['AWS access key id', new RegExp(['AK', 'IA[0-9A-Z]{16}'].join(''))],
  ['API secret key', new RegExp(['sk', '-[A-Za-z0-9]{32,}'].join(''))],
  ['absolute user home path', new RegExp(['/(?:ho', 'me|Us', 'ers)/[A-Za-z]'].join(''))],
  ['other project name', new RegExp(['ho', 'oma'].join(''), 'i')],
];

test('no secrets, private paths or other-project references in tracked source', () => {
  const files = walk(root).filter((f) => !/\.(png|jpg|zip)$/i.test(f));
  assert.ok(files.length > 0);
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const [label, re] of patterns) {
      assert.equal(re.test(text), false, `${label} found in ${file.slice(root.length)}`);
    }
  }
});
