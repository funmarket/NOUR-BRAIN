import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateAuthz, validateContract, validateEvent, validatePolicy } from '../src/index.js';
import { event, examplePolicy, exampleContract, grant } from './helpers.js';

test('synthetic example policy and contract validate', () => {
  assert.deepEqual(validatePolicy(examplePolicy()), { ok: true, errors: [] });
  assert.deepEqual(validateContract(exampleContract()), { ok: true, errors: [] });
});

test('policy: unknown keys, bad mode and release=allow are rejected', () => {
  const p = examplePolicy();
  assert.equal(validatePolicy({ ...p, extra: 1 }).ok, false);
  assert.equal(validatePolicy({ ...p, mode: 'strict' }).ok, false);
  assert.equal(validatePolicy({ ...p, classDefaults: { ...p.classDefaults, release: 'allow' } }).ok, false);
  assert.equal(validatePolicy({ ...p, protected: [] }).ok, false);
  assert.equal(validatePolicy({ ...p, protected: ['../etc/**'] }).ok, false);
  assert.equal(validatePolicy({ ...p, protected: ['/abs/**'] }).ok, false);
});

test('policy: unclassified=allow is only valid in advisory mode', () => {
  const p = examplePolicy();
  const loose = { ...p.classDefaults, unclassified: 'allow' };
  assert.equal(validatePolicy({ ...p, mode: 'partial', classDefaults: loose }).ok, false);
  assert.equal(validatePolicy({ ...p, mode: 'managed', classDefaults: loose }).ok, false);
  assert.equal(validatePolicy({ ...p, mode: 'advisory', classDefaults: loose }).ok, true);
});

test('policy: every class default is required', () => {
  const p = examplePolicy();
  const { network: _drop, ...rest } = p.classDefaults;
  assert.equal(validatePolicy({ ...p, classDefaults: rest }).ok, false);
});

test('contract: validation failures', () => {
  const c = exampleContract();
  assert.equal(validateContract({ ...c, expires: '2099-01-01' }).ok, false);
  assert.equal(validateContract({ ...c, expires: '2099-13-45T00:00:00Z' }).ok, false);
  assert.equal(validateContract({ ...c, id: 'bad id!' }).ok, false);
  assert.equal(validateContract({ ...c, scope: { ...c.scope, paths: [] } }).ok, false);
  assert.equal(validateContract({ ...c, scope: { ...c.scope, branches: [] } }).ok, false);
  assert.equal(validateContract({ ...c, scope: { ...c.scope, classes: ['root'] } }).ok, false);
  assert.equal(validateContract({ ...c, scope: { ...c.scope, classes: ['network', 'network'] } }).ok, false);
  assert.equal(validateContract({ ...c, requires: [''] }).ok, false);
  assert.equal(validateContract({ ...c, authorized: [] }).ok, false);
  assert.equal(validateContract(null).ok, false);
});

test('event: validation failures', () => {
  assert.equal(validateEvent(event()).ok, true);
  assert.equal(validateEvent(event({ class: 'sudo' })).ok, false);
  assert.equal(validateEvent(event({ now: 'yesterday' })).ok, false);
  assert.equal(validateEvent(event({ targets: [{ area: 'project', path: '../etc/passwd' }] })).ok, false);
  assert.equal(validateEvent(event({ targets: [{ area: 'project', path: '/abs/file' }] })).ok, false);
  assert.equal(validateEvent(event({ targets: [{ area: 'project', path: 'a//b' }] })).ok, false);
  assert.equal(validateEvent(event({ targets: [{ area: 'project', path: './a' }] })).ok, false);
  assert.equal(validateEvent(event({ targets: [{ area: 'nowhere', path: 'a' }] })).ok, false);
  assert.equal(validateEvent(event({ surprise: true })).ok, false);
});

test('authz: grants must be well formed', () => {
  assert.equal(validateAuthz({ grants: [grant()] }).ok, true);
  assert.equal(validateAuthz({ grants: [grant({ expires: 'soon' })] }).ok, false);
  assert.equal(validateAuthz({ grants: [{ ...grant(), signature: 'x' }] }).ok, false);
  assert.equal(validateAuthz({ grants: 'yes' }).ok, false);
  assert.equal(validateAuthz('approved in chat').ok, false);
});

test('validation errors never echo offending values', () => {
  const secret = 'SyntheticSecretValue#0123456789'; // '#' makes it an invalid identifier
  const bad = validateContract({ ...exampleContract(), id: secret });
  assert.equal(bad.ok, false);
  assert.equal(JSON.stringify(bad.errors).includes(secret), false);
  const badEvent = validateEvent(event({ tool: secret.repeat(20) }));
  assert.equal(badEvent.ok, false);
  assert.equal(JSON.stringify(badEvent.errors).includes(secret), false);
});
