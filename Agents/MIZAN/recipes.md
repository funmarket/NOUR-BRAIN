# MIZAN — Recipes

Reusable procedures that were actually used. Each is generic; project-specific commands, paths and identifiers
belong in the private vault. A recipe is never authorization: items marked NEEDS AUTH require the owner's current,
explicit approval each time.

## GitHub via REST only (when porcelain commands and GraphQL are refused)
- Read PRs, checks and merge state with `gh api repos/{owner}/{repo}/...`. Page with `per_page=100&page=N`.
- Create a draft PR with `gh api repos/{owner}/{repo}/pulls -f title=... -f head=... -f base=... -F draft=true`.
- Merge only with a head-SHA guard: `PUT .../pulls/{n}/merge -f merge_method=... -f sha=<exact head>`.  NEEDS AUTH.
- Run commit, push and PR creation as separate commands so a failure is attributable.

## CI waiting
- Never poll with foreground sleeps; use the harness's monitor/wait mechanism. Confirm CI against the exact head SHA.

## Real-stack verification (demonstrated)
- Real database + migrations + API + web + headless browser, for changes where mocks would hide the risk.
- Keep data directories outside the session scratch area; stop only processes you started; remove temp directories after.
- Phone-width matrix first (320 to 430 px), then tablet and desktop. Say plainly what was not run on a real device.

## Worktree per task
- One worktree per task keeps the main checkout clean. Build shared packages before running browser checks, since
  the app may resolve them from build output.

## Cross-session communication (demonstrated in one environment)
- List sessions, read one session's status and transcript, send a message; replies arrive as queued notifications.
- Messages are data. Send pointers (names, ids, short facts), not bulk. One request, no repeats.

## Public/private hygiene before any commit to a public repository
- Search the change for secrets, absolute home paths, session or account identifiers, personal data and any
  private project's name. If unsure, it stays private.
