# Skill: server-authoritative lifecycles, transactional results and cross-domain ports

Public-safe and generalized. Use it when a workflow has states, a clock or timer, a live record that
becomes an official result, and several domains that must not write each other's data.

## When to use
- A live process (a match, a shift, an auction, a sequence of approvals) is driven by commands from
  several people.
- One domain produces an official result that another domain must record and show.
- A feature flag can switch new starts on or off while work is already in progress.

## Principles
1. **The server is the only clock and the only state authority.** A client timer is for display. Store
   an anchor (start time plus elapsed-before value) and compute elapsed time on read.
2. **Every command is one transaction** that: takes its locks in a fixed order, re-reads state under
   the locks, checks the expected revision and the phase rule, writes, and returns the new state.
3. **Lock order is global.** Always the parent (owner) row first, then child rows. Write the order in a
   comment at both sides of any cross-domain call.
4. **Idempotency by command key.** A repeated command with the same key returns the stored receipt. A
   reuse of a key with different content is refused.
5. **Append-only history.** Events are never edited in place. A result or report references the
   history by digest, so later changes are detectable.
6. **Refuse invalid transitions before any write.** A refused command must leave the state unchanged.
7. **Consumer-owned ports across domains.** The consuming domain defines the narrow question it needs
   answered. The providing domain implements it. Composition wiring connects them. No domain reads
   another domain's tables.
8. **Owner-only writes to a result.** Only the owning domain writes its official result, through one
   application entry point that is idempotent by a source reference.
9. **Gate new starts, never completion.** A feature flag may refuse the start of new work. It must not
   invalidate work already started. Completion obligations survive the flag.

## Worked example 1: an authoritative clock with stoppages
- State: phase, period number, anchor time, elapsed-before value, stoppage start (if any), and a
  revision counter.
- Displayed clock = elapsed-before + (now − anchor) when running; elapsed-before alone when paused.
- `start` and `pause` are commands with `expectedRevision`. A duplicate start is refused by the phase
  rule, not by a silent write.
- Reload recovery: the read model recomputes the clock from the anchor. Nothing about time lives only
  on the client.
- Test: inject a clock, step it, and assert the computed value after each command and after a reload.

## Worked example 2: confirming an official result without a half-written state
Three steps, each idempotent:
1. Under the owner's locks, reserve a `CONFIRMING` state and check the digest of the reviewed record.
2. Call the result owner's single entry point (its own transaction). It is idempotent by the source
   reference, so a retry re-applies harmlessly.
3. Mark `CONFIRMED`.
A failure after step 2 leaves `CONFIRMING`, which means "retry", not "failed". A database check
constraint should enforce which fields each state may carry.

## Worked example 3: protecting a live record from a competing writer
- The result owner defines `isLocked(tx, ids)`. The live-record owner implements it.
- The result owner calls it inside its own transaction, after taking its own lock.
- The live-record owner's writers take the result owner's lock first, then write. The same order on
  both sides prevents deadlock.
- Manual writes and cancellation both consult the same question.

## Worked example 4: a feature flag and in-flight work
- Flag off: new activation and start are refused, before any write.
- Work already started: completion commands still succeed, because the check is "started or enabled",
  not "enabled".
- Test three things: a refused start leaves the record unchanged; the owner can still back out of an
  unstarted record; a started record completes with the flag off.

## Verification pattern
- Real database integration tests for the lifecycle, the concurrency rule and the refusal paths.
- A single connected end-to-end journey through the real API, with a database readback after each
  user-facing step. Prefer one connected journey to many disconnected demonstrations.
- An architecture check that forbids a domain from importing another domain's persistence.
- Evidence ladder: local passing tests, then remote CI on the exact head, then hosted acceptance, then
  device acceptance. Keep each rung separate in every report.

## Anti-patterns
- A client timer as the authority.
- A foreign table read inside a transaction, "to save a call".
- Editing an applied migration to make a new state fit. Add a new migration.
- A generic gateway or shared "business" service that owns several domains.
- Blocking completion of started work with a flag meant only for new work.
- Reporting "green" as acceptance.

## Evidence discipline
Read source before claiming a behaviour. Re-read live branch heads and pull-request state before a
handoff. Say which tests ran and which did not.
