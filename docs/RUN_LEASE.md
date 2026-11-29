# Cooperative hourly run lease

AI providers' scheduled tasks (ChatGPT, Claude or any other provider) do not expose a hard wall-clock timeout or a guaranteed distributed job lock. This file describes a **best-effort GitHub state lease**, not a false guarantee.

Before substantive research: fetch the current `research/state.json` from the remote `main` (with its blob SHA or the commit SHA it was read at). If `active_run` is set to an unexpired UTC time, **do not edit the same issue or model**; choose an independent read-only source task or skip with a status note.

If clear, update `research/state.json` with a compare-and-swap write against the state you just fetched. Set `active_run` to an object of the form:

```json
{"id":"2026-11-22T1617Z-LA-R3-001","issue_id":"LA-R3-001","started_at_utc":"2026-11-22T22:17:00Z","expires_at_utc":"2026-11-22T23:12:00Z","status":"in_progress"}
```

The timestamps above are **format examples only**, not an existing lease. Compute actual timestamps at each run. If concurrent update fails, fetch state again; another writer may own the lease. Don't force-replace its state.

Equivalent compare-and-swap methods (use whichever the execution environment provides; the guarantee is the same):

- **Native Git checkout** (e.g. Claude Code): `git fetch origin main`, confirm the local branch equals `origin/main`, edit only `research/state.json`, commit, then `git push origin HEAD:main` **without** `--force` or `--force-with-lease` overrides. A rejected non-fast-forward push is the failed compare-and-swap: fetch again and re-inspect `active_run`; never rebase over or overwrite another writer's lease.
- **GitHub contents connector/API** (e.g. ChatGPT's GitHub connector, `mcp__GitHub__update_file`): update with the just-fetched blob SHA; a SHA-mismatch error is the failed compare-and-swap.

Choose an internal time budget of 45–50 minutes; reserve the final several minutes for source checks, report, issue comment and clean release. Release the lease only if its id matches your run, and record `last_completed_run`. A crashed run's lease eventually expires, but expiration is NOT a technical cancellation of any computation.

Never use a lease file to claim that GitHub Actions enforces the duration of an AI provider's scheduled task. If strict termination is required, migrate to a GitHub Action with `timeout-minutes: 50` and `concurrency` controls, which requires a separately configured AI execution environment.
