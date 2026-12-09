import assert from 'node:assert/strict';
import { test } from 'node:test';
import { globToRegExp, matchesAny } from '../src/core/glob.js';

test('glob semantics', () => {
  assert.equal(globToRegExp('src/*.js').test('src/a.js'), true);
  assert.equal(globToRegExp('src/*.js').test('src/a/b.js'), false);
  assert.equal(globToRegExp('src/**').test('src/a/b/c.js'), true);
  assert.equal(globToRegExp('src/**').test('src'), false);
  assert.equal(globToRegExp('**/policy.json').test('policy.json'), true);
  assert.equal(globToRegExp('**/policy.json').test('a/b/policy.json'), true);
  assert.equal(globToRegExp('policy.json').test('a/policy.json'), false);
  assert.equal(globToRegExp('a?c').test('abc'), true);
  assert.equal(globToRegExp('a?c').test('a/c'), false);
  assert.equal(globToRegExp('a.b').test('axb'), false); // `.` is literal
  assert.equal(globToRegExp('README.MD', { caseInsensitive: true }).test('readme.md'), true);
  assert.equal(matchesAny('x', []), false);
});
