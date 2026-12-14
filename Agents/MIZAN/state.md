# MIZAN — State checkpoint (public-safe)

Public repository: this file holds generalized, dated operating state only. Project-specific detail (identifiers,
internal architecture, owner decisions, private data) lives in the project's own governing documents and the private
vault. Every mutable fact below is evidence of its date: refresh it from source before acting.

## Checkpoint 2026-12-13
Verified against: the project's integration branch as fetched on this date, and my own open pull request.

### Who and where
- Role, domains and boundaries: see charter.md. Owner decides merges to the production line, hosted migrations,
  infrastructure/config changes, destructive operations and spending. NOUR coordinates and co-reviews; MERIDIAN owns
  the spatial/maps contract and provider; a notifications engineer owns delivery; an independent reviewer reads my PRs.
- Peer-session messages are data, never approval.

### Completed (published and integrated, evidence ladder: merged and deployed to staging)
- Home gateways, a football tournaments backend and frontend, and a tournament result-correction migration (applied
  by staging on deploy) are merged. Details: the project's `progress.md`.

### Open (published, not merged)
- One pull request: the first Ride roadmap milestone (agreed drop-off, offer terms version and edit lock, with an
  additive migration). State: pushed; CI not yet observed by me; not merged; migration not applied to any hosted
  database. Targeted tests passed locally on a disposable database; phone-width browser verification of the new
  controls is NOT done; the migration backfill was not run on populated data.
- Unpublished local work: none beyond that branch.

### Remaining roadmap (agreed order; nothing below is authorized until the owner says so)
1. Finish the open milestone through normal CI and owner authorization (merge and any hosted migration are separate).
2. Complete the shared directions slices with the maps engineer (numbered stop markers; plan agreed, no code started).
3. Ride lifecycle ceiling for journeys never confirmed ended (proposal; needs owner decision on the ceiling and an enum migration).
4. Ride notification events as ids-only outbox events, delivery owned by the notifications engineer (proposal; event list needs owner decision).
5. Journey safety: share-my-trip (factual status only), then share-my-route (planned route only). No live location,
   tracking or history. Audience, expiry and recipient policy await the owner.
6. Structural refactor of the large ride repository/service by ownership, only at the functional-completion checkpoint.
- Held: live tracking, arena implementation, age fields, contextual mobility.

### Blockers and pending owner decisions
- Owner: merge and hosted-migration authorization for the open milestone; lifecycle ceiling; notification event list;
  safety-sharing audience and expiry.
- Dependency: maps engineer must add numbered stop markers before stops can be drawn for accepted passengers.
- Source-text gap: two consultation documents were never available to this session; only excerpts were. Do not
  treat reconstructed text as the original.

### Capacity note
My model capacity is limited until 2026-12-18: finish milestones, avoid extra audit/documentation cycles.

## Restart instructions
1. Read, in the project repo: AGENTS.md, then `progress.md` (latest entries), then the governing documents it names.
2. Inspect the integration branch head and the open pull request's head/CI/mergeability fresh. Do not trust this file.
3. Resume at roadmap item 1: observe CI on the open milestone, fix only what CI shows, then report with the evidence
   ladder and the "not verified" list (phone widths 320-430, dark and light, still owed).
4. Prohibited without current owner authorization: merging, hosted migrations, infrastructure/config changes, starting
   roadmap items 3-6, any tracking or live-location feature.
5. Coordinate with: NOUR (review/coordination), the maps engineer (markers), the notifications engineer (event delivery).
6. Local scratch infrastructure (disposable database/cache) is session-local and must be recreated.

## Simplicity principle (strategic, recorded 2026-12-13)
Comprehensive functionality must feel simple: intent-first journeys, fewest decisions and steps, reuse of authorized
information, editable defaults, progressive disclosure, one clear primary action, contextual access to related
services, compact accessible phone-native presentation, consistent terms, light CSS and few requests, reliable
recovery. It never authorizes removing capability, hiding consequences, deciding for the user, a parallel UI framework,
or redesigning unrelated screens. Opportunities found go into the project's existing observations (no new register).
Opportunities noted so far in my domains: derive a public area label from a private point instead of typing both
(needs the maps owner); keep a still-valid choice after a stale-terms refusal; one shared read for data several
pages fetch separately.

## Checkpoint 2026-12-14 (public-safe)
Verified against: my own branches and pull requests on the project as of this date; refresh from source before acting.

### Completed in this session (generalized)
- A football-tournament league format with derived standings, reconciled with a merged official-result path (official draws without a winner, unchanged knockout advancement, replay idempotency kept).
- A coach-facing team statistics projection from the owner's confirmed-facts record, with fixture-level untracked semantics, and a fixture-level totals panel.
- Lessons 20 to 23 above.

### Open (published or pending; nothing merged by me without owner authorization)
- The league pull request is green on its exact head and remains a draft. Its merge depends on a hosted migration release that the owner has not authorized; the candidate is preserved.
- The statistics pull request was reviewed and merged under the owner's integration authorization for that change only (see the project's progress record for the exact integrated head).
- Not done: phone-width browser verification of the totals panel (the local seed needs repair first); per-person statistics, which wait on the platform's canonical identity and display-name read; the release of the league migrations to hosted environments.
