# MERIDIAN: recovery procedure (fresh session)

Keep startup small. Load detail only when a question needs it.

1. Read `Agents/MERIDIAN/CHARTER.md`. Then the private `STATE.md` (see below).
2. Check pending messages with the environment's notification tool. Answer read-only status
   requests only.
3. Refresh mutable facts from source: fetch the integration branch and compare to the SHA recorded
   in `STATE.md`. Treat anything newer as unreviewed.
4. Identify other agents through the environment's session listing. Do not trust recorded ids.
5. Retrieve domain references (private master plan, consultations, observations register) only when
   a question needs them. One canonical copy each; never copy them here.
6. Report restored context in one message and wait. Start no implementation from an old plan.

## What lives where
| Item | Location |
|---|---|
| Charter, generalized lessons, recovery procedure, state template | this folder (public) |
| Real `STATE.md`, master plan, consultations, observations, transcripts, session ids | private knowledge vault (not this repository) |

`STATE.template.md` lists the fields a private `STATE.md` should hold.

## Shared-document ownership
Each shared document has one named owner to prevent conflicting edits. The owner's absence must not
block recovery: any authorized collaborator may recover and update it, and git history shows who
changed what.

## Checkpoint rule
After each merged milestone or owner decision, update private `STATE.md` and, if the lesson is
reusable, generalize it into `LESSONS.md`. Do not record minor actions.
