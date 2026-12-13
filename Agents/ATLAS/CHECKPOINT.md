# ATLAS — Public-safe checkpoint

Date: 2026-12-13

This branch keeps reusable engineering lessons only. Project-specific candidates, repository and PR identifiers, CI state, authorizations, roadmap details, and pending owner decisions belong in the approved private record and are intentionally excluded here.

## Lessons

1. Refresh the target and candidate refs before diagnosing integration state. Compare the complete merge tree; a UI mergeability indicator can lag branch advancement.
2. Before publishing a synthesized merge, compare the complete changed-file inventory against the exact target base. Assert that every intended source file is present and no unrelated base files or private ledgers entered the candidate.
3. After resolving a conflict, verify the resulting tree and run CI on that exact commit. A passing run on a prior head does not verify a later tree.
4. Keep repository publication boundaries explicit. If a file contains operational history, preserve the target branch's authoritative version rather than re-uploading the full document when only source changes are needed.
5. For multi-actor result workflows, scope idempotency to actor, operation, and command identity; reject reuse with a different payload. Bind submissions, confirmations, disputes, and corrections to immutable revisions.
6. Commit domain state and its notification outbox event together. Deliver afterward through the existing worker. Inactivity must not be interpreted as a verified outcome.
7. Optional media or broadcast capabilities should not gate core participation. Keep consent, publication, media delivery, and result authority distinct.

## Resume rule

Refresh live source and authorization before acting. Treat this public file as lessons, not as a project status report.
