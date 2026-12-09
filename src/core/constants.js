// Shared vocabulary for the Guardian core. Pure data, no behaviour.

/** Permission classes an event can belong to once it has been classified. */
export const CLASSES = Object.freeze(['read', 'local-write', 'vcs-write', 'network', 'release']);

/** Event class used when the normalizer could not classify an action. */
export const UNCLASSIFIED = 'unclassified';

export const EVENT_CLASSES = Object.freeze([...CLASSES, UNCLASSIFIED]);

export const DECISIONS = Object.freeze(['allow', 'ask', 'deny']);

/**
 * Enforcement modes. The mode is declared by the operator in policy; the evaluator
 * only reports it. `binding` is false in advisory mode: decisions are guidance and
 * adapters must never present them as enforced.
 */
export const MODES = Object.freeze(['advisory', 'partial', 'managed']);

/** Static, data-free explanation for every rule id (reasons never echo event data). */
export const RULES = Object.freeze({
  IDENTITY_MISMATCH: 'Project identity does not match the active contract.',
  CONTRACT_EXPIRED: 'The active contract has expired.',
  PROTECTED_PATH: 'The target is a protected path.',
  OUTSIDE_PROJECT_MUTATION: 'Mutation outside the project is not permitted.',
  CLASS_NOT_IN_CONTRACT: 'The contract does not permit this class of action.',
  PATH_OUT_OF_SCOPE: 'The target is outside the contract path scope.',
  BRANCH_OUT_OF_SCOPE: 'The branch is outside the contract branch scope.',
  RELEASE_UNIDENTIFIED: 'A release action must name its action and exact target.',
  RELEASE_NOT_AUTHORIZED: 'No valid authorization covers this exact release action and target.',
  RELEASE_AUTHORIZED: 'A verified authorization covers this exact release action and target.',
  UNCLASSIFIED: 'The action could not be classified.',
  CLASS_DEFAULT: 'Policy default for this class of action.',
  INVALID_POLICY: 'The policy is invalid.',
  INVALID_CONTRACT: 'The contract is invalid.',
  INVALID_AUTHZ: 'The authorization input is invalid.',
  INVALID_EVENT: 'The event is invalid.',
  INTERNAL_ERROR_FAILCLOSED: 'Internal error while evaluating a non-read event; denied.',
  INTERNAL_ERROR_READ_FAILOPEN: 'Internal error while evaluating a read event; allowed and recorded.',
});
