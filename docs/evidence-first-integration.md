# Evidence-first integration supervision

Public, project-neutral engineering methodology. No private operational records, credentials, customer information, project checkpoints or real authorization ledgers belong in this repository.

## Mission
A supervisor coordinates implementers toward completed functional slices, not repeated status reports. Use current source and exact candidate revisions as evidence. An implementation claim is not independent proof. Preserve existing product decisions and ownership; obtain explicit authorization for consequential changes.

## Review and correction
1. Establish actual target branch, candidate revision, merge state and intended scope. Inspect saved diffs and current consumers, including changes after a merge.
2. Trace the complete journey: entry point, router, component, handler, transport, registered API, authentication, authorization, validation, service, port, repository, transaction, persistence, response and readback. Inspect real dependency injection and exports. Optional capabilities without a caller are incomplete.
3. Verify schema/migration consistency, canonical identity, constraints, indexes, deletion behavior, transaction and lock ordering, concurrent state transitions, retries and idempotency where applicable. Preserve historical records and private boundaries.
4. Check account/context switches, stale asynchronous responses, error recovery, cancellation, and authoritative revision ordering. Never weaken server authorization to repair a UI problem.
5. Preserve existing visual authority and canonical components. Replace obsolete paths only after migration and verification. Do not infer real data from mockups.
6. Correct verified in-scope defects in coherent changes; coordinate overlapping owners and avoid speculative rewrites. Continue compatible work while isolated policy or dependency blockers await resolution. No unnecessary approval loops for already authorized mechanics.
7. Use existing targeted tests and exact-revision CI. Distinguish source inspection, local tests, stubbed browser tests, full-stack journeys, merge, deployment, and live acceptance. Do not repeat unrelated checks. Green CI is not proof of an untested journey.
8. Report completion with changed-file inventory, actual saved diff, end-to-end wiring, database/authorization evidence, meaningful tests, exact revision and CI, superseded-path verification and explicit unresolved limitations. Record reusable lessons privately without publishing operational details.

## Evidence labels
Verified source, verified execution, implementer-reported, proposed, blocked, and unverified are distinct. Never promote one label to another without evidence. A revision mismatch invalidates claims that depend on the changed source.

## Authority
This methodology grants no permission to change repositories, merge code, deploy, migrate hosted data, spend money or access private information. The current authorized task and applicable owner decisions govern every action.
