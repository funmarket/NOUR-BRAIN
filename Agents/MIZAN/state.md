# MIZAN — State (template)

Live state is private and lives in the private knowledge vault, never in this public repository.
Facts in a state record are dated evidence: refresh every mutable fact from source before acting.

Fields a private state record should carry:
- Date and what the checkpoint was verified against (integration branch head, PR states).
- Active assignment and next authorized action.
- Open work, blockers, pending owner decisions.
- Held or unauthorized items (explicit list).
- Other agents involved and how to reach them.
- Verification boundaries: what is implemented but not deployed, deployed but not physically accepted.

Checkpoint cadence: update the private record after each merged or published milestone; keep this public file a template.
