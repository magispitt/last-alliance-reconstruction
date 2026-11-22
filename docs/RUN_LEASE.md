# Cooperative hourly run lease

ChatGPT scheduled tasks do not expose a hard wall-clock timeout or a guaranteed distributed job lock. This file describes a **best-effort GitHub state lease**, not a false guarantee.

Before substantive research: fetch `research/state.json` including its blob SHA. If `active_run` is set to an unexpired UTC time, **do not edit the same issue or model**; choose an independent read-only source task or skip with a status note.

If clear, update `research/state.json` using `mcp__GitHub__update_file` with the just-fetched SHA. Set `active_run` to an object of the form:

```json
{"id":"2026-11-22T1617Z-LA-R3-001","issue_id":"LA-R3-001","started_at_utc":"2026-11-22T22:17:00Z","expires_at_utc":"2026-11-22T23:12:00Z","status":"in_progress"}
```

The timestamps above are **format examples only**, not an existing lease. Compute actual timestamps at each run. If concurrent update fails, fetch state again; another writer may own the lease. Don't force-replace its state.

Choose an internal time budget of 45–50 minutes; reserve the final several minutes for source checks, report, issue comment and clean release. Release the lease only if its id matches your run, and record `last_completed_run`. A crashed run's lease eventually expires, but expiration is NOT a technical cancellation of any computation.

Never use a lease file to claim that GitHub Actions enforces the duration of ChatGPT's scheduled task. If strict termination is required, migrate to a GitHub Action with `timeout-minutes: 50` and `concurrency` controls, which requires a separately configured AI execution environment.
