import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const coreDir = new URL('../src/core/', import.meta.url);
const coreFiles = readdirSync(coreDir).filter((f) => f.endsWith('.js'));

test('package has zero dependencies of any kind', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const key of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    assert.equal(pkg[key], undefined, key);
  }
});

test('src/core imports only sibling modules (no node: builtins, no packages)', () => {
  assert.ok(coreFiles.length > 0);
  for (const file of coreFiles) {
    const src = readFileSync(new URL(file, coreDir), 'utf8');
    const specifiers = [...src.matchAll(/(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
    for (const spec of specifiers) assert.match(spec, /^\.\/[A-Za-z0-9_-]+\.js$/, `${file} imports ${spec}`);
    assert.equal(/\bimport\s*\(/.test(src), false, `${file} uses dynamic import`);
    assert.equal(/\brequire\s*\(/.test(src), false, `${file} uses require`);
  }
});

test('src/core contains no clock, randomness, environment or I/O access', () => {
  const forbidden = [
    /Date\.now/,
    /new Date\(/,
    /Math\.random/,
    /\bprocess\b/,
    /performance\.now/,
    /\bglobalThis\b/,
    /\bfetch\s*\(/,
    /\bconsole\./,
    /crypto\.randomUUID/,
  ];
  for (const file of coreFiles) {
    const src = readFileSync(new URL(file, coreDir), 'utf8');
    for (const re of forbidden) assert.equal(re.test(src), false, `${file} matches ${re}`);
  }
});
