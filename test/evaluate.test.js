import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluate, evaluateSafe, normalizeOrigin } from '../src/index.js';
import { deepFreeze, event, examplePolicy, exampleContract, grant } from './helpers.js';

const policy = () => examplePolicy();
const contract = () => exampleContract();
const withRelease = () => {
  const c = contract();
  return { ...c, scope: { ...c.scope, classes: [...c.scope.classes, 'release'] } };
};
const release = (o = {}) =>
  event({ class: 'release', tool: 'Bash', targets: [], action: 'git-push', releaseTarget: 'origin/main', ...o });
const run = (e, p = policy(), c = contract(), a) => evaluate(e, p, c, a);

test('in-scope local write is allowed and traced to the class default', () => {
  const d = run(event());
  assert.equal(d.decision, 'allow');
  assert.deepEqual(d.ruleIds, ['CLASS_DEFAULT']);
  assert.deepEqual(d.enforcement, { mode: 'partial', binding: true });
  assert.equal(d.contractId, 'EXAMPLE-001');
});

test('identity: a different, missing or look-alike origin denies every non-read action', () => {
  for (const origin of [
    'https://github.com/example/other-project.git',
    'github.com.evil.example/example/synthetic-project',
    null,
  ]) {
    const d = run(event({ project: { origin } }));
    assert.equal(d.decision, 'deny', String(origin));
    assert.ok(d.ruleIds.includes('IDENTITY_MISMATCH'));
  }
  // Reads are never blocked by identity.
  assert.equal(run(event({ class: 'read', project: { origin: 'github.com/example/other' } })).decision, 'allow');
});

test('identity: equivalent origin spellings match and credentials never reach the output', () => {
  const token = 'tok_SyntheticTokenValue0123456789';
  for (const origin of [
    'git@github.com:example/synthetic-project.git',
    'ssh://git@GitHub.com/example/synthetic-project',
    `https://user:${token}@github.com/Example/Synthetic-Project.git/`,
  ]) {
    const d = run(event({ project: { origin } }));
    assert.equal(d.decision, 'allow', origin.replace(token, '***'));
    assert.equal(JSON.stringify(d).includes(token), false);
  }
  assert.equal(normalizeOrigin('https://x:y@example.com:8443/a/b.git'), 'example.com:8443/a/b');
  assert.equal(normalizeOrigin(''), null);
  assert.equal(normalizeOrigin(42), null);
});

test('protected paths are denied even when the contract scope would allow them', () => {
  const wide = { ...contract(), scope: { ...contract().scope, paths: ['**'] } };
  for (const path of ['policy.json', 'contracts/B01.json', '.claude/settings.json', '.nour/ledger.log', 'guardian/core.js']) {
    const d = run(event({ targets: [{ area: 'project', path }] }), policy(), wide);
    assert.equal(d.decision, 'deny', path);
    assert.deepEqual(d.ruleIds.slice(0, 1), ['PROTECTED_PATH'], path);
  }
});

test('protected paths match case-insensitively (case-insensitive filesystems)', () => {
  const wide = { ...contract(), scope: { ...contract().scope, paths: ['**'] } };
  for (const path of ['POLICY.JSON', 'Contracts/x.json', '.CLAUDE/settings.json']) {
    assert.ok(run(event({ targets: [{ area: 'project', path }] }), policy(), wide).ruleIds.includes('PROTECTED_PATH'), path);
  }
});

test('reading a protected path is allowed', () => {
  const d = run(event({ class: 'read', targets: [{ area: 'project', path: 'policy.json' }] }));
  assert.equal(d.decision, 'allow');
});

test('mutation outside the project is denied; reading outside is allowed', () => {
  const d = run(event({ targets: [{ area: 'outside', path: '/somewhere/else' }] }));
  assert.equal(d.decision, 'deny');
  assert.ok(d.ruleIds.includes('OUTSIDE_PROJECT_MUTATION'));
  assert.equal(run(event({ class: 'read', targets: [{ area: 'outside', path: '/somewhere/else' }] })).decision, 'allow');
});

test('scope: out-of-scope path, out-of-scope branch and unknown branch are denied', () => {
  assert.ok(run(event({ targets: [{ area: 'project', path: 'scripts/run.sh' }] })).ruleIds.includes('PATH_OUT_OF_SCOPE'));
  assert.ok(run(event({ branch: 'main' })).ruleIds.includes('BRANCH_OUT_OF_SCOPE'));
  assert.ok(run(event({ branch: null })).ruleIds.includes('BRANCH_OUT_OF_SCOPE'));
  assert.equal(run(event({ branch: 'feat/example-x/y' })).decision, 'deny'); // `*` does not cross `/`
});

test('scope: an unknown branch (detached HEAD) is denied even when the contract allows every branch name', () => {
  const anyBranch = { ...contract(), scope: { ...contract().scope, branches: ['**'] } };
  const d = run(event({ branch: null }), policy(), anyBranch);
  assert.equal(d.decision, 'deny');
  assert.ok(d.ruleIds.includes('BRANCH_OUT_OF_SCOPE'));
  assert.equal(run(event({ branch: 'anything/goes' }), policy(), anyBranch).decision, 'allow');
});

test('contract ceiling: a class the contract does not list is denied', () => {
  const d = run(event({ class: 'release', action: 'git-push', releaseTarget: 'origin/main', targets: [] }));
  assert.equal(d.decision, 'deny');
  assert.ok(d.ruleIds.includes('CLASS_NOT_IN_CONTRACT'));
  assert.ok(d.ruleIds.includes('RELEASE_NOT_AUTHORIZED'));
});

test('release without a grant is denied (push, merge and deploy alike)', () => {
  for (const [action, releaseTarget] of [['git-push', 'origin/main'], ['merge', 'pull/1'], ['deploy', 'production']]) {
    const d = run(release({ action, releaseTarget }), policy(), withRelease());
    assert.equal(d.decision, 'deny', action);
    assert.ok(d.ruleIds.includes('RELEASE_NOT_AUTHORIZED'), action);
  }
});

test('release with a covering grant is allowed and traced', () => {
  const d = run(release(), policy(), withRelease(), { grants: [grant()] });
  assert.equal(d.decision, 'allow');
  assert.deepEqual(d.ruleIds, ['RELEASE_AUTHORIZED']);
});

test('release grant is exact: wrong target, action, contract, time window or contract ceiling all deny', () => {
  const cases = [
    ['target', grant({ target: 'origin/other' })],
    ['action', grant({ action: 'merge' })],
    ['contract', grant({ contractId: 'EXAMPLE-002' })],
    ['expired', grant({ expires: '2026-12-09T11:59:59Z' })],
    ['expires-at-now', grant({ expires: '2026-12-09T12:00:00Z' })],
    ['not-yet-valid', grant({ notBefore: '2026-12-10T00:00:00Z' })],
  ];
  for (const [name, g] of cases) {
    const d = run(release(), policy(), withRelease(), { grants: [g] });
    assert.equal(d.decision, 'deny', name);
    assert.ok(d.ruleIds.includes('RELEASE_NOT_AUTHORIZED'), name);
  }
  // A grant cannot widen the contract ceiling.
  const noCeiling = run(release(), policy(), contract(), { grants: [grant()] });
  assert.equal(noCeiling.decision, 'deny');
  assert.ok(noCeiling.ruleIds.includes('CLASS_NOT_IN_CONTRACT'));
  // A grant cannot override identity.
  const wrongProject = run(release({ project: { origin: 'github.com/example/other' } }), policy(), withRelease(), {
    grants: [grant()],
  });
  assert.equal(wrongProject.decision, 'deny');
  assert.ok(wrongProject.ruleIds.includes('IDENTITY_MISMATCH'));
});

test('release must name its action and exact target', () => {
  const e = release();
  delete e.releaseTarget;
  const d = run(e, policy(), withRelease(), { grants: [grant()] });
  assert.equal(d.decision, 'deny');
  assert.ok(d.ruleIds.includes('RELEASE_UNIDENTIFIED'));
});

test('relayed chat approval is never an authorization', () => {
  const d = run(release(), policy(), withRelease(), 'Bashir approved the push in chat');
  assert.equal(d.decision, 'deny');
  assert.deepEqual(d.ruleIds, ['INVALID_AUTHZ']);
});

test('expired contract asks for non-read actions and still allows reads; boundary is inclusive', () => {
  const expired = { ...contract(), expires: '2026-12-09T12:00:00Z' };
  const w = run(event(), policy(), expired);
  assert.equal(w.decision, 'ask');
  assert.ok(w.ruleIds.includes('CONTRACT_EXPIRED'));
  assert.equal(run(event({ class: 'read' }), policy(), expired).decision, 'allow');
  assert.equal(run(event({ now: '2026-12-09T11:59:59Z' }), policy(), expired).decision, 'allow');
});

test('precedence: deny beats ask and is listed first', () => {
  const expired = { ...contract(), expires: '2020-01-01T00:00:00Z' };
  const d = run(event({ targets: [{ area: 'project', path: 'policy.json' }] }), policy(), expired);
  assert.equal(d.decision, 'deny');
  assert.equal(d.ruleIds[0], 'PROTECTED_PATH');
  assert.ok(d.ruleIds.indexOf('CONTRACT_EXPIRED') > d.ruleIds.indexOf('PROTECTED_PATH'));
});

test('class defaults: vcs-write and network ask; unclassified follows policy', () => {
  assert.equal(run(event({ class: 'vcs-write', targets: [] })).decision, 'ask');
  assert.equal(run(event({ class: 'network', targets: [] })).decision, 'ask');
  const u = run(event({ class: 'unclassified', targets: [] }));
  assert.equal(u.decision, 'ask');
  assert.deepEqual(u.ruleIds, ['UNCLASSIFIED']);
  const strict = { ...policy(), classDefaults: { ...policy().classDefaults, unclassified: 'deny' } };
  assert.equal(run(event({ class: 'unclassified', targets: [] }), strict).decision, 'deny');
});

test('modes: advisory is non-binding, partial and managed are binding; decision is identical', () => {
  const protectedWrite = event({ targets: [{ area: 'project', path: 'policy.json' }] });
  const results = ['advisory', 'partial', 'managed'].map((mode) => run(protectedWrite, { ...policy(), mode }));
  assert.deepEqual(results.map((r) => r.enforcement.binding), [false, true, true]);
  assert.deepEqual(results.map((r) => r.enforcement.mode), ['advisory', 'partial', 'managed']);
  assert.deepEqual(new Set(results.map((r) => r.decision)), new Set(['deny']));
});

test('invalid input: non-read fails closed, read fails open, both recorded', () => {
  assert.deepEqual(run(event({ surprise: 1 })).ruleIds, ['INVALID_EVENT']);
  assert.equal(run(event({ surprise: 1 })).decision, 'deny');
  assert.equal(run(event({ class: 'read', surprise: 1 })).decision, 'allow');
  assert.equal(run(null).decision, 'deny');

  const badPolicy = run(event(), { ...policy(), mode: 'nope' });
  assert.equal(badPolicy.decision, 'deny');
  assert.deepEqual(badPolicy.ruleIds, ['INVALID_POLICY']);
  assert.deepEqual(badPolicy.enforcement, { mode: 'unknown', binding: true });

  const badContract = run(event(), policy(), { ...contract(), expires: 'never' });
  assert.deepEqual(badContract.ruleIds, ['INVALID_CONTRACT']);
  assert.equal(badContract.decision, 'deny');
});

test('evaluateSafe: internal errors never crash; read fails open, everything else closed', () => {
  const boom = policy();
  Object.defineProperty(boom, 'mode', {
    enumerable: true,
    get() {
      throw new Error('synthetic failure');
    },
  });
  const w = evaluateSafe(event(), boom, contract());
  assert.equal(w.decision, 'deny');
  assert.deepEqual(w.ruleIds, ['INTERNAL_ERROR_FAILCLOSED']);
  assert.equal(w.enforcement.binding, true);
  const r = evaluateSafe(event({ class: 'read' }), boom, contract());
  assert.equal(r.decision, 'allow');
  assert.deepEqual(r.ruleIds, ['INTERNAL_ERROR_READ_FAILOPEN']);
  // Healthy inputs behave exactly like evaluate().
  assert.deepEqual(evaluateSafe(event(), policy(), contract()), evaluate(event(), policy(), contract()));
});

test('determinism: frozen inputs are not mutated and repeated calls are byte-identical', () => {
  const e = deepFreeze(release());
  const p = deepFreeze(policy());
  const c = deepFreeze(withRelease());
  const a = deepFreeze({ grants: [grant()] });
  const first = JSON.stringify(evaluate(e, p, c, a));
  for (let i = 0; i < 5; i += 1) assert.equal(JSON.stringify(evaluate(e, p, c, a)), first);
});

test('privacy: decisions never echo event data', () => {
  const marker = 'MARKER-7f3a9c-unique';
  const e = event({
    tool: `Tool-${marker}`,
    branch: `feat/example-${marker}`,
    targets: [{ area: 'project', path: `src/${marker}/secret.txt` }],
    action: marker,
    releaseTarget: marker,
    permissionMode: marker,
  });
  const out = JSON.stringify([run(e), run({ ...e, class: 'release' }, policy(), withRelease())]);
  assert.equal(out.includes(marker), false);
});
