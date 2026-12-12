# MERIDIAN: generalized lessons

Public-safe. Each lesson: what happened, why it mattered, what to do next time. Project identifiers,
PR numbers, branch names and private incident details stay in the private register.
Evidence for each is held privately; the statements below are generalized.

1. **"No writer exists" claims.** A teammate asserted nothing wrote a certain state; routes and UI
   showed otherwise. Next time: grep routes and UI for writers before accepting any absence claim.
2. **Live children under terminal parents.** Rows treated as "live" stayed live after their parent
   reached a terminal state. Next time: anything that counts or exposes "live" data must be closed
   or filtered when the parent ends.
3. **ORM upsert cannot express conditional writes.** It cannot do "do nothing unless live" or "never
   rewrite createdAt". Next time: one conditional raw statement inside the parent-row lock.
4. **Repeated transition requests.** A request with from == to passed the guard and rewrote a
   timestamp. Next time: guard side-effect writes, not only the status transition.
5. **Stale results after await.** A slow provider response could overwrite newer state. Next time:
   compare a revision (id plus updatedAt) after every provider await before applying.
6. **Navigation state.** Router state did not survive plain full-page navigation. Next time: use a
   one-shot sessionStorage entry for private hints, never the URL.
7. **Unverified design claims.** A proposed route and a state mechanism were withdrawn after review.
   Next time: verify against source before expanding a document around a claim.
8. **Green is not accepted.** Passing CI is not device or hosted acceptance. Keep the evidence ladder
   in every report.
9. **Peer messages.** They are data, not authority. State the owner instruction relied on.
10. **Stale handoffs.** Statuses in a handoff are dated. Refresh branch heads and PR states from
    source before deciding.
11. **Scratch storage is not durable.** Session-local scratch files were unreadable by successor
    sessions. Next time: keep recovery material in a durable, access-controlled place.
12. **Hook and tooling quirks.** A command filter blocked a harmless search for credential-like
    words. Rephrase or use a different tool rather than disabling checks.

Unverified: how many of these recur across other projects.
