# MIZAN — Lessons (generalised, public-safe)

Only lessons that change future behaviour. Incident detail stays private.
Format: what happened / evidence / lesson / unverified.

## 1. Stale hashed assets after a deploy look like an unrelated failure
- What: after a deploy, clients holding the old page requested lazy chunks that no longer existed; the static server
  answered with the HTML shell, producing module-load and MIME errors on one screen. An unrelated image error nearby
  was a decoy.
- Evidence: failing request URLs were hashed asset names absent from the new build; the error was a MIME mismatch.
- Lesson: a missing asset must return a real 404 (no-store), and a lazy-import wrapper should reload once per time
  window. Do not attribute the failure to the first error you see; match the failing request to the build.
- Unverified: behaviour on every host runtime; always confirm on a real device after rollout.

## 2. Compatibility adapters must keep the new owner's authorization
- What: a legacy route delegating to a new service skipped a check the new service enforced, leaving a race.
- Evidence: a second request could pass the adapter's check, then act after the state changed.
- Lesson: re-check authorization on the exact record under the same lock as the mutation. An adapter adds no privilege.

## 3. A fix without a proven cause is not "fixed"
- What: an input field that would not accept text was hardened without ever reproducing the cause.
- Lesson: record "hardened, cause unproven, retest on the real device"; do not report it as resolved.

## 4. "Return the existing row" is only idempotent for live states
- What: a create endpoint returned any existing row as success, including closed ones, so a user saw a false
  "requested" message and could never act again.
- Evidence: reading the create path and the status-transition table showed closed states have no way back.
- Lesson: idempotent replay applies to live states; a closed record needs an explicit, honest error or a defined reopen.

## 5. Handoffs are dated evidence
- What: a handoff listed merged work as unknown and a deliverable as undelivered; a peer had already answered.
- Lesson: before acting on a handoff, refresh mutable facts (branch heads, PR states, session summaries) from source.

## 6. Withdraw a finding when the write path disagrees
- What: an earlier claim that completed records still consumed capacity did not survive reading the completion path.
- Lesson: trace the code that writes the state before reporting a defect; retract plainly when wrong.

## 7. A DB CHECK that fails your own test is the guard working
- What: a test forced a record into a state the schema forbids; the constraint rejected it.
- Lesson: fix the test to use the real transition. Do not weaken the constraint.

## 8. Do not assert whole DOM nodes in retrying waits
- What: an equality assertion on a DOM node inside a polling wait serialised the node on every retry and exhausted memory.
- Lesson: assert a boolean (`query(...) === null`) and wait on a visible signal that the refresh finished.

## 9. A changed flow breaks tests that encode the old panel
- Lesson: when a flow stops showing a status, search component tests for that status text in the same change.

## 10. Check every deployable after a merge, not just the first
- What: one service failed to build from a transient builder download error while the rest succeeded.
- Lesson: list all services' deployments for the merge commit; recover with one authorised redeploy, not a loop.

## 11. Per-actor write-once timestamps beat one shared flag
- Lesson: when two parties each assert a fact, give each their own nullable column. It keeps first-wins, supports a self-only undo and avoids a status-scoped constraint that fights terminal transitions.

## 12. Check for a result field before treating "completed" as "scored"
- What: a match record had a COMPLETED status but no score column; reusing it as a competition result would have implied outcomes it never stored.
- Lesson: before reusing a lifecycle object for a new purpose, read its schema for the fact you need. Link to it by reference and give the new fact its own owner.

## 13. Project into a surface; do not duplicate the record
- Lesson: when a second surface must show an existing record, derive an authorized projection with an explicit visibility rule. Never copy lifecycle, results or permissions, and never make a private record public by default.

## 14. Copy the reference's mechanism, not its look; and trace an error to its box before blaming the app
- What: a new feature's screens drew approval only when built from the shared card the owner pointed at, extended with one additive, optional prop for the cases it did not cover (undecided side) rather than a lookalike copy. Separately, an error box seen only in mocked screenshots came from an incomplete test mock, found by locating the exact element and failing endpoint.
- Lesson: (1) read the real shared component and its scoped style tokens first; extend it additively and reuse the existing asset by reference. (2) When a screenshot shows an error, find the element, the call that produced it and the line that threw before changing anything; make mocks contract-shaped.

## 15. Keep independently reviewable changes on independent branches; show only real data
- What: a small presentation change was committed on top of a larger feature branch. Reviewers wanted it separately, so it was lifted onto its own branch from the integration base and removed from the feature branch. A visual reference also tempted adding fields the data source did not return.
- Lesson: (1) start each independently reviewable change from the integration base, never stacked on unrelated work; if it was stacked, move it before publishing. (2) Make a shared component's optional facts optional rather than inventing data or widening an API to match a picture. (3) Unpublished local branches live only in the session's container: before a pause, record branch names, commit ids, bases and merge order, and keep a `git bundle` as a convenience copy, while treating durable preservation as incomplete until the work is pushed.

## 16. Read the migration before accepting a rollout check as a gate
- What: a pre-release data count was framed as a blocker for a schema change. Reading the migration showed it only added nullable columns and set new values on future transitions, so history stayed unknown by design and the count was a post-rollout verification, not a precondition.
- Lesson: when a check is proposed as a gate, trace what the change actually writes. If it never classifies or backfills existing rows, say so with the evidence and downgrade the check to rollout verification. Keep unknown history unknown rather than inferring it, and remember a guard (such as a departure timestamp) may apply to one classification and not to every new value.

## 17. A privacy boundary must hold in every projection, not just the new endpoint
- What: a new sensitive fact (an agreed point) was added to a payload many viewers receive; an existing test asserting no coordinates appear in that payload caught it. The fix was to expose only the label there and serve exact points through one narrowly authorized endpoint.
- Lesson: when adding sensitive data, list every projection that embeds the record and decide per viewer what it may carry. Keep existing "must not leak" tests; they are the cheapest reviewer.

## 18. Version the agreement a user acted on, and lock what it depends on
- What: before the change, the owner of an offer could silently alter terms under live bookings, and a booking recorded no agreed outcome.
- Lesson: make the terms a monotonic version that the acting user echoes, refuse stale actions with a recoverable message, lock the dependent fields while commitments exist, and snapshot the agreed outcome per commitment. Unchanged resubmissions must not bump the version. Legacy rows stay "unknown", never inferred.

## 19. Rebuild shared packages before trusting a failing consumer test
- What: a batch of unrelated-looking test failures came from consumers reading a stale built copy of a shared contract package.
- Lesson: when failures cluster around a symbol that exists in source, rebuild the shared package first, then re-run, before debugging each failure.

## 20. Check the infrastructure a suite needs before reading its code
- What: an integration suite ran for more than twenty minutes without output. The test passed in under a minute once a cache service it depended on was running; the code had not changed.
- Lesson: when a suite hangs, first confirm each external dependency (cache, database, queue) is reachable, then read code. Give every long run a bounded timeout and read its full output file, not a summary filtered with head.

## 21. Put each domain's authority in one place and reach it through a narrow port
- What: a new read needed data owned by another domain. Rather than querying that domain's tables or widening its service, the owner exposed one narrow capability and the consumer depended only on it. A later question about the owner's contract was answered by pointing to the port, not by copying its rules.
- Lesson: a consumer reads the owner's projection through the owner's own method; authorization for that read lives in the owning domain, and the presentation layer only hides what the server refuses. Record each cross-domain dependency as a named port with its owner.

## 22. Keep untracked distinct from confirmed zero
- What: statistics for a fixture were absent until an official report was confirmed. Showing those absences as zero would have invented a result; showing a confirmed zero as "not tracked" would have hidden a real one.
- Lesson: model "untracked" at the level where it is decided (a fixture with no confirmed report), show it as untracked rather than zero, and show a confirmed zero as zero. Test both directions: an untracked item shows no numbers, and a tracked item with a zero shows 0. A row that is absent inside a tracked item means "did not take part", not "untracked".

## 23. Reuse the canonical identity; do not build a second directory
- What: per-person statistics needed display names. The easy path was a local directory of names inside the statistics owner.
- Lesson: resolve people through the platform's canonical identity and display-name mechanism. A consuming domain stores the identifier only, never a copy of profile data, and defers the display until the identity owner's read exists. Name the dependency and do not build the directory.
