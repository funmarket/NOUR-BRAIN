# NOUR BRAIN

A lightweight engineering supervision and coordination system. Intelligence is supported by
deterministic controls; it is not a complicated autonomous agent framework.

This repository is **public**. It contains source code, schemas, synthetic examples and
documentation only. Real contracts, authorizations, ledgers and operational knowledge live in a
private location outside this repository and must never be committed here.

## Status: B01 milestone 1 (Guardian core)

Implemented (Node.js standard library only, zero dependencies):

| Area | Location |
|---|---|
| Policy, contract, authorization and event validation (strict, no unknown keys, errors never echo values) | `src/core/validate.js` |
| Pure deterministic evaluator `evaluate(event, policy, contract, authz)` and the fail-safe wrapper `evaluateSafe` | `src/core/evaluate.js` |
| Path-glob matcher | `src/core/glob.js` |
| Shared vocabulary and static rule explanations | `src/core/constants.js` |
| Synthetic example policy and contract | `examples/` |
| Regression tests | `test/` |

Not implemented yet (separate, explicitly authorized milestones): event normalization and shell
tripwire, evidence ledger and working-tree fingerprints, completion verification
(COMPLETE / INCOMPLETE / BLOCKED / HANDOFF), the Claude and Codex adapters, instruction-file
section management, authorization signature verification, and the Sentinel.

## Evaluator contract

`evaluate` is pure: no filesystem, git, network, clock, randomness or environment access, and it
never mutates its inputs. Time arrives as `event.now`. Inputs are validated strictly; an invalid
policy, contract, authorization or event never silently allows a non-read action.

Decision: `{ decision, ruleIds, reasons, enforcement: { mode, binding }, policyVersion, contractId }`.
Precedence is deny, then ask, then allow. Reasons are static text; decisions never echo event data.

Rules, in evaluation order, for non-read events: project identity, contract expiry, outside-project
mutation, protected paths (case-insensitive), path scope, contract class ceiling, branch scope,
release authorization (exact contract, action and target within the validity window), unclassified
actions, then the policy default for the class. Reads are only subject to the policy default.

Authorization input is a list of grants that a separate component has already verified. The
evaluator never verifies signatures and never treats chat text as authorization.

### Enforcement modes

The mode is declared in policy and reported on every decision. The evaluator computes the same
decision in every mode; `binding` tells adapters how to treat it.

- `advisory`: `binding: false`. Guidance only. Nothing is enforced and nothing may claim to be.
- `partial`: `binding: true`. Applies to surfaces the adapter actually hooks; the agent or user can
  still bypass hooks that are not locked down.
- `managed`: `binding: true`. Hooks are locked by managed configuration. Surfaces outside hooks and
  sandbox remain uncovered.

Failure handling: on invalid input or an internal error, read events fail open and are recorded;
every other event fails closed.

## Limits

The evaluator decides on a *normalized* event. It does not classify shell commands, resolve
symlinks or inspect alternate tools; that belongs to the normalizer, which will be a limited
safeguard and not a security boundary. The strongest release controls are capability removal
(the agent holds no credential able to release) and server-side gates.

## Development

```bash
npm test        # node --test; requires Node.js 22 or newer
```

Tests include purity checks (the core imports only sibling modules and uses no clock, randomness
or I/O) and a hygiene scan for secrets, private paths and other-project references.

No licence has been selected yet; until one is added, all rights are reserved.
