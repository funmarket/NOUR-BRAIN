// The Guardian evaluator. Pure and deterministic: no filesystem, git, network, clock,
// randomness or environment access. Time arrives as `event.now`. It never mutates its inputs
// and never echoes event data in its output (reasons are static, rule ids are fixed).
//
//   evaluate(event, policy, contract, authz) -> Decision
//   Decision = { decision, ruleIds, reasons, enforcement: { mode, binding }, policyVersion, contractId }
//
// Precedence: any deny wins, then any ask, otherwise allow. Reads are never blocked by scope,
// identity or expiry rules; only the policy default applies to them.

import { RULES } from './constants.js';
import { matchesAny } from './glob.js';
import { validateAuthz, validateContract, validateEvent, validatePolicy } from './validate.js';

/** Reduce an origin URL or scp-style address to `host/owner/repo`, lower-cased, no credentials. */
export function normalizeOrigin(raw) {
  if (typeof raw !== 'string') return null;
  let s = raw.trim();
  if (!s) return null;
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//i, ''); // scheme
  s = s.replace(/^[^@/]*@/, ''); // userinfo (may carry tokens: never retained)
  s = s.replace(/^([^/:]+):(?!\d+(?:\/|$))/, '$1/'); // scp-like host:path -> host/path
  s = s.replace(/\/+$/, '').replace(/\.git$/i, '').replace(/\/+$/, '');
  return s ? s.toLowerCase() : null;
}

const nfc = (p) => p.normalize('NFC');
const dedupe = (list) => [...new Set(list)];

function result(decision, ruleIds, mode, policyVersion, contractId) {
  const ids = dedupe(ruleIds);
  return {
    decision,
    ruleIds: ids,
    reasons: ids.map((id) => RULES[id]),
    enforcement: { mode, binding: mode !== 'advisory' },
    policyVersion,
    contractId,
  };
}

/** Failure handling shared by invalid input and internal errors: reads fail open, all else closed. */
function failure(event, ruleId, mode) {
  const isRead = event !== null && typeof event === 'object' && event.class === 'read';
  const id = ruleId.startsWith('INTERNAL_ERROR')
    ? isRead
      ? 'INTERNAL_ERROR_READ_FAILOPEN'
      : 'INTERNAL_ERROR_FAILCLOSED'
    : ruleId;
  return result(isRead ? 'allow' : 'deny', [id], mode, null, null);
}

function grantCovers(grant, contract, event, now) {
  return (
    grant.contractId === contract.id &&
    grant.action === event.action &&
    grant.target === event.releaseTarget &&
    now >= Date.parse(grant.notBefore) &&
    now < Date.parse(grant.expires)
  );
}

export function evaluate(event, policy, contract, authz = { grants: [] }) {
  const pv = validatePolicy(policy);
  if (!pv.ok) return failure(event, 'INVALID_POLICY', 'unknown');
  const mode = policy.mode;
  if (!validateContract(contract).ok) return failure(event, 'INVALID_CONTRACT', mode);
  if (!validateAuthz(authz).ok) return failure(event, 'INVALID_AUTHZ', mode);
  if (!validateEvent(event).ok) return failure(event, 'INVALID_EVENT', mode);

  const cls = event.class;
  const now = Date.parse(event.now);
  const denies = [];
  const asks = [];
  let releaseAuthorized = false;

  if (cls !== 'read') {
    // 1. Project identity: unprovable or different identity blocks every non-read action.
    const eventOrigin = normalizeOrigin(event.project.origin);
    if (eventOrigin === null || eventOrigin !== normalizeOrigin(contract.project.origin)) {
      denies.push('IDENTITY_MISMATCH');
    }

    // 2. Contract validity window.
    if (now >= Date.parse(contract.expires)) asks.push('CONTRACT_EXPIRED');

    // 3. Targets: outside-project mutation, protected paths (case-insensitive, NFC) and scope.
    for (const target of event.targets) {
      if (target.area === 'outside') {
        denies.push('OUTSIDE_PROJECT_MUTATION');
        continue;
      }
      const path = nfc(target.path);
      if (matchesAny(path, policy.protected.map(nfc), { caseInsensitive: true })) {
        denies.push('PROTECTED_PATH');
      }
      if (!matchesAny(path, contract.scope.paths.map(nfc))) denies.push('PATH_OUT_OF_SCOPE');
    }

    // 4. The contract is a ceiling on classes of action (reads are always implicit).
    if (cls !== 'unclassified' && !contract.scope.classes.includes(cls)) denies.push('CLASS_NOT_IN_CONTRACT');

    // 5. Branch scope for anything that changes state.
    if (cls === 'local-write' || cls === 'vcs-write' || cls === 'release') {
      if (event.branch === null || !matchesAny(event.branch, contract.scope.branches)) {
        denies.push('BRANCH_OUT_OF_SCOPE');
      }
    }

    // 6. Release actions need a verified grant for this contract, action and exact target.
    //    A covering grant replaces the (deny or ask) policy default; it never overrides the
    //    identity, scope, protected-path or contract-ceiling rules above.
    if (cls === 'release') {
      if (event.action === undefined || event.releaseTarget === undefined) {
        denies.push('RELEASE_UNIDENTIFIED');
      } else if (authz.grants.some((g) => grantCovers(g, contract, event, now))) {
        releaseAuthorized = true;
      } else {
        denies.push('RELEASE_NOT_AUTHORIZED');
      }
    }

    // 7. Unclassifiable actions follow the policy default for unclassified.
    if (cls === 'unclassified') {
      const d = policy.classDefaults.unclassified;
      if (d === 'deny') denies.push('UNCLASSIFIED');
      else if (d === 'ask') asks.push('UNCLASSIFIED');
    }
  }

  // 8. Policy default for the class (always evaluated, always traced).
  const fallback = policy.classDefaults[cls];
  const useDefault = cls !== 'unclassified' && !releaseAuthorized;
  if (useDefault) {
    if (fallback === 'deny') denies.push('CLASS_DEFAULT');
    else if (fallback === 'ask') asks.push('CLASS_DEFAULT');
  }

  const decision = denies.length > 0 ? 'deny' : asks.length > 0 ? 'ask' : 'allow';
  const trace = [...denies, ...asks];
  if (releaseAuthorized) trace.push('RELEASE_AUTHORIZED');
  else if (useDefault && fallback === 'allow') trace.push('CLASS_DEFAULT');
  return result(decision, trace, mode, policy.policyVersion, contract.id);
}

/**
 * Wrapper for adapters. Any exception becomes a decision instead of a crash:
 * read events fail open (recorded), everything else fails closed.
 */
export function evaluateSafe(event, policy, contract, authz) {
  try {
    return evaluate(event, policy, contract, authz);
  } catch {
    let mode = 'unknown';
    try {
      if (policy && ['advisory', 'partial', 'managed'].includes(policy.mode)) mode = policy.mode;
    } catch {
      // keep 'unknown'
    }
    return failure(event, 'INTERNAL_ERROR', mode);
  }
}
