import { readFileSync } from 'node:fs';

const load = (name) => JSON.parse(readFileSync(new URL(`../examples/${name}`, import.meta.url), 'utf8'));

export const examplePolicy = () => load('policy.example.json');
export const exampleContract = () => load('contract.example.json');

export function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

/** A valid, in-scope local-write event on the example contract; override per test. */
export function event(overrides = {}) {
  return {
    eventVersion: 1,
    now: '2026-12-09T12:00:00Z',
    runtime: 'test',
    tool: 'Edit',
    class: 'local-write',
    project: { origin: 'https://github.com/example/synthetic-project.git' },
    branch: 'feat/example-one',
    targets: [{ area: 'project', path: 'src/index.js' }],
    ...overrides,
  };
}

export const grant = (overrides = {}) => ({
  contractId: 'EXAMPLE-001',
  action: 'git-push',
  target: 'origin/main',
  notBefore: '2026-12-01T00:00:00Z',
  expires: '2026-12-31T00:00:00Z',
  nonce: 'n-0001',
  ...overrides,
});
