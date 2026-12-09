// Strict, dependency-free validators for policy, contract, authorization and event inputs.
// Every validator is pure and returns { ok, errors }. Error strings name the field path and
// the problem only; they never echo the offending value (values may be sensitive).

import { CLASSES, DECISIONS, EVENT_CLASSES, MODES } from './constants.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isStr = (v) => typeof v === 'string';
const nonEmpty = (v, max = 256) => isStr(v) && v.length > 0 && v.length <= max && !v.includes('\0');
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const ISO_UTC_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;

export const isIsoUtc = (v) => isStr(v) && ISO_UTC_RE.test(v) && !Number.isNaN(Date.parse(v));

function strictKeys(obj, required, optional, path, errors) {
  for (const k of Object.keys(obj)) {
    if (!required.includes(k) && !optional.includes(k)) errors.push(`${path}.${k}: unknown key`);
  }
  for (const k of required) {
    if (!Object.hasOwn(obj, k)) errors.push(`${path}.${k}: required`);
  }
}

/** A glob is a repo-relative pattern: no absolute paths, backslashes, NUL or `..` segments. */
export function isValidGlob(g) {
  if (!nonEmpty(g)) return false;
  if (g.startsWith('/') || g.includes('\\')) return false;
  return !g.split('/').includes('..');
}

/** A project path from a normalizer must already be canonical and repo-relative. */
export function isCanonicalProjectPath(p) {
  if (!nonEmpty(p, 1024)) return false;
  if (p.startsWith('/') || p.includes('\\')) return false;
  return !p.split('/').some((seg) => seg === '' || seg === '.' || seg === '..');
}

function globList(value, path, errors, { allowEmpty = false } = {}) {
  if (!Array.isArray(value)) {
    errors.push(`${path}: must be an array`);
    return;
  }
  if (!allowEmpty && value.length === 0) errors.push(`${path}: must not be empty`);
  if (value.length > 256) errors.push(`${path}: too many entries`);
  value.forEach((g, i) => {
    if (!isValidGlob(g)) errors.push(`${path}[${i}]: invalid glob`);
  });
}

export function validatePolicy(policy) {
  const errors = [];
  if (!isObj(policy)) return { ok: false, errors: ['policy: must be an object'] };
  strictKeys(policy, ['policyVersion', 'mode', 'classDefaults', 'protected'], [], 'policy', errors);
  if (Object.hasOwn(policy, 'policyVersion') && policy.policyVersion !== 1) {
    errors.push('policy.policyVersion: unsupported version');
  }
  if (Object.hasOwn(policy, 'mode') && !MODES.includes(policy.mode)) {
    errors.push('policy.mode: must be advisory, partial or managed');
  }
  const defaults = policy.classDefaults;
  if (Object.hasOwn(policy, 'classDefaults')) {
    if (!isObj(defaults)) {
      errors.push('policy.classDefaults: must be an object');
    } else {
      const keys = [...CLASSES, 'unclassified'];
      strictKeys(defaults, keys, [], 'policy.classDefaults', errors);
      for (const k of keys) {
        if (Object.hasOwn(defaults, k) && !DECISIONS.includes(defaults[k])) {
          errors.push(`policy.classDefaults.${k}: must be allow, ask or deny`);
        }
      }
      if (defaults.release === 'allow') {
        errors.push('policy.classDefaults.release: release must never default to allow');
      }
      if (defaults.unclassified === 'allow' && policy.mode !== 'advisory') {
        errors.push('policy.classDefaults.unclassified: allow is only valid in advisory mode');
      }
    }
  }
  if (Object.hasOwn(policy, 'protected')) globList(policy.protected, 'policy.protected', errors);
  return { ok: errors.length === 0, errors };
}

export function validateContract(contract) {
  const errors = [];
  if (!isObj(contract)) return { ok: false, errors: ['contract: must be an object'] };
  strictKeys(
    contract,
    ['contractVersion', 'id', 'project', 'scope', 'requires', 'expires'],
    [],
    'contract',
    errors,
  );
  if (Object.hasOwn(contract, 'contractVersion') && contract.contractVersion !== 1) {
    errors.push('contract.contractVersion: unsupported version');
  }
  if (Object.hasOwn(contract, 'id') && !(isStr(contract.id) && ID_RE.test(contract.id))) {
    errors.push('contract.id: invalid identifier');
  }
  if (Object.hasOwn(contract, 'project')) {
    const p = contract.project;
    if (!isObj(p)) {
      errors.push('contract.project: must be an object');
    } else {
      strictKeys(p, ['name', 'origin'], [], 'contract.project', errors);
      if (Object.hasOwn(p, 'name') && !nonEmpty(p.name, 128)) errors.push('contract.project.name: invalid');
      if (Object.hasOwn(p, 'origin') && !nonEmpty(p.origin, 512)) errors.push('contract.project.origin: invalid');
    }
  }
  if (Object.hasOwn(contract, 'scope')) {
    const s = contract.scope;
    if (!isObj(s)) {
      errors.push('contract.scope: must be an object');
    } else {
      strictKeys(s, ['paths', 'branches', 'classes'], [], 'contract.scope', errors);
      if (Object.hasOwn(s, 'paths')) globList(s.paths, 'contract.scope.paths', errors);
      if (Object.hasOwn(s, 'branches')) globList(s.branches, 'contract.scope.branches', errors);
      if (Object.hasOwn(s, 'classes')) {
        if (!Array.isArray(s.classes)) {
          errors.push('contract.scope.classes: must be an array');
        } else {
          s.classes.forEach((c, i) => {
            if (!CLASSES.includes(c)) errors.push(`contract.scope.classes[${i}]: unknown class`);
          });
          if (new Set(s.classes).size !== s.classes.length) errors.push('contract.scope.classes: duplicates');
        }
      }
    }
  }
  if (Object.hasOwn(contract, 'requires')) {
    if (!Array.isArray(contract.requires)) {
      errors.push('contract.requires: must be an array');
    } else {
      contract.requires.forEach((r, i) => {
        if (!(isStr(r) && ID_RE.test(r))) errors.push(`contract.requires[${i}]: invalid identifier`);
      });
    }
  }
  if (Object.hasOwn(contract, 'expires') && !isIsoUtc(contract.expires)) {
    errors.push('contract.expires: must be an ISO-8601 UTC timestamp');
  }
  return { ok: errors.length === 0, errors };
}

/**
 * Authorization input to the evaluator is a list of grants that were ALREADY verified
 * (signature, provenance, replay) by a separate component. The evaluator never verifies
 * signatures and never treats unverified text as a grant.
 */
export function validateAuthz(authz) {
  const errors = [];
  if (!isObj(authz)) return { ok: false, errors: ['authz: must be an object'] };
  strictKeys(authz, ['grants'], [], 'authz', errors);
  if (Object.hasOwn(authz, 'grants')) {
    if (!Array.isArray(authz.grants)) {
      errors.push('authz.grants: must be an array');
    } else {
      authz.grants.forEach((g, i) => {
        const path = `authz.grants[${i}]`;
        if (!isObj(g)) {
          errors.push(`${path}: must be an object`);
          return;
        }
        strictKeys(g, ['contractId', 'action', 'target', 'notBefore', 'expires', 'nonce'], [], path, errors);
        if (Object.hasOwn(g, 'contractId') && !(isStr(g.contractId) && ID_RE.test(g.contractId))) {
          errors.push(`${path}.contractId: invalid identifier`);
        }
        for (const k of ['action', 'target', 'nonce']) {
          if (Object.hasOwn(g, k) && !nonEmpty(g[k])) errors.push(`${path}.${k}: invalid`);
        }
        for (const k of ['notBefore', 'expires']) {
          if (Object.hasOwn(g, k) && !isIsoUtc(g[k])) errors.push(`${path}.${k}: must be an ISO-8601 UTC timestamp`);
        }
      });
    }
  }
  return { ok: errors.length === 0, errors };
}

export function validateEvent(event) {
  const errors = [];
  if (!isObj(event)) return { ok: false, errors: ['event: must be an object'] };
  strictKeys(
    event,
    ['eventVersion', 'now', 'runtime', 'tool', 'class', 'project', 'branch', 'targets'],
    ['action', 'releaseTarget', 'permissionMode'],
    'event',
    errors,
  );
  if (Object.hasOwn(event, 'eventVersion') && event.eventVersion !== 1) errors.push('event.eventVersion: unsupported version');
  if (Object.hasOwn(event, 'now') && !isIsoUtc(event.now)) errors.push('event.now: must be an ISO-8601 UTC timestamp');
  if (Object.hasOwn(event, 'runtime') && !nonEmpty(event.runtime, 64)) errors.push('event.runtime: invalid');
  if (Object.hasOwn(event, 'tool') && !nonEmpty(event.tool, 128)) errors.push('event.tool: invalid');
  if (Object.hasOwn(event, 'class') && !EVENT_CLASSES.includes(event.class)) errors.push('event.class: unknown class');
  if (Object.hasOwn(event, 'project')) {
    const p = event.project;
    if (!isObj(p)) {
      errors.push('event.project: must be an object');
    } else {
      strictKeys(p, ['origin'], [], 'event.project', errors);
      if (Object.hasOwn(p, 'origin') && p.origin !== null && !nonEmpty(p.origin, 512)) {
        errors.push('event.project.origin: must be a string or null');
      }
    }
  }
  if (Object.hasOwn(event, 'branch') && event.branch !== null && !nonEmpty(event.branch, 256)) {
    errors.push('event.branch: must be a string or null');
  }
  if (Object.hasOwn(event, 'targets')) {
    if (!Array.isArray(event.targets)) {
      errors.push('event.targets: must be an array');
    } else {
      if (event.targets.length > 256) errors.push('event.targets: too many entries');
      event.targets.forEach((t, i) => {
        const path = `event.targets[${i}]`;
        if (!isObj(t)) {
          errors.push(`${path}: must be an object`);
          return;
        }
        strictKeys(t, ['area', 'path'], [], path, errors);
        if (t.area === 'project') {
          if (!isCanonicalProjectPath(t.path)) errors.push(`${path}.path: must be a canonical repo-relative path`);
        } else if (t.area === 'outside') {
          if (!nonEmpty(t.path, 4096)) errors.push(`${path}.path: invalid`);
        } else {
          errors.push(`${path}.area: must be project or outside`);
        }
      });
    }
  }
  for (const k of ['action', 'releaseTarget', 'permissionMode']) {
    if (Object.hasOwn(event, k) && !nonEmpty(event[k])) errors.push(`event.${k}: invalid`);
  }
  return { ok: errors.length === 0, errors };
}
