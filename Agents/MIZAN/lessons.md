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
