# Active scheduler and provider notes

This file records **which** scheduler currently runs this repository and the provider-specific mechanics it needs. It adds no project rules: `AGENTS.md`, `docs/AUTOMATION_OPERATING_PLAN.md`, `docs/RESEARCH_PROTOCOL.md` and `docs/RUN_LEASE.md` govern every provider identically. To move the project to another AI provider, change only this file and that provider's own entrypoint file (e.g. `CLAUDE.md`).

## Current scheduler

| Field | Value |
|---|---|
| Provider | Claude (Anthropic) — cloud scheduled task, Claude Code environment |
| Cadence | Every 6 hours at minute 17, America/Regina (UTC−06:00, no DST): 00:17, 06:17, 12:17, 18:17. Intended to move to hourly at minute 17 once usage is understood; the owner changes this. |
| Active since | 2026-11-28 (owner-authorized migration) |
| Scheduled task ID | `trig_01NKH95zT8obQhMhEeskGnvh` ("Last Alliance — scheduled research run", automatic approval) |
| Single-scheduler rule | Exactly one scheduler may be active (see the operating plan). |

## History

| Period | Provider | Cadence | Status |
|---|---|---|---|
| until 2026-11-28 | ChatGPT scheduled task with the GitHub connector | hourly, minute 17 Calgary time | Paused by owner because of an unresolved scheduled-execution regression; must stay off while another provider is active. |
| from 2026-11-28 | Claude cloud scheduled task | every 6 hours, minute 17 | Active |

## Scheduled task prompt (provider-neutral)

The scheduler's prompt is kept here so it is portable. Any provider's scheduled task should send this text unchanged:

> Scheduled run for GitHub repository `magispitt/last-alliance-reconstruction`. The repository, not chat memory, is the source of truth. Read `AGENTS.md` and `research/NEXT_RUN.md` first, then follow `AGENTS.md`, `docs/AUTOMATION_OPERATING_PLAN.md`, `docs/RESEARCH_PROTOCOL.md` and `docs/RUN_LEASE.md` exactly, together with any provider notes in `docs/SCHEDULER.md`. Acquire the `research/state.json` lease with a compare-and-swap write before substantive work; if an unexpired `active_run` exists, do not edit the same issue or model. Select and execute the first ready work package in `research/NEXT_RUN.md`, keeping the research/construction rotation. Run `python3 scripts/validate_research.py` and the tests relevant to changed files (see `.github/workflows/`) and report only tests actually executed. Commit append-only run notes and clearly labelled draft deliverables to `main` with non-forced pushes; put any change to the accepted historical numerical model on a separate branch and pull request for human review and never merge it. Write exactly one append-only run report in `research/runs/`, release the lease, then check GitHub Actions for the exact pushed SHA and record what it actually shows. Stop within 50 minutes of start. Never claim a push, test or CI result that did not happen. Do not create or use paid API services.

## Provider notes: Claude (Claude Code cloud sessions)

Verified in the 2026-11-28 setup session unless marked otherwise:

- A full `git` checkout and Python 3 are available: run repository scripts and tests locally and record them as executed, with the command and result. (Earlier connector-only runs could not do this.)
- Several Python versions are installed (3.11, 3.12, 3.13; `python3` is 3.13). `.github/workflows/alpha-tests.yml` runs Python 3.11 and `validate-research.yml` uses the runner default, so run new or changed tests with `python3.11` as well before pushing: numerical results can differ between versions (e.g. builtin float `sum()` changed in 3.12).
- Lease and commits use native Git compare-and-swap: immediately before each write read the remote tip with `git ls-remote origin refs/heads/main` and require it to equal your commit's parent; then a non-forced `git push`. A rejected push means another writer moved `main`: fetch and re-inspect, never force. (A shallow `git fetch` without an explicit refspec can leave `origin/<branch>` stale in a clone of another branch.)
- GitHub GraphQL is unavailable from these sessions, so `gh pr create` and other GraphQL-backed `gh` commands fail. Use REST through `gh api`: CI for a SHA via `gh api "repos/magispitt/last-alliance-reconstruction/actions/runs?head_sha=<SHA>"` and `.../commits/<SHA>/check-runs`; open a PR via `gh api repos/magispitt/last-alliance-reconstruction/pulls -f title=… -f head=<branch> -f base=main -f body=…`.
- Branch protection and rulesets cannot be read on this private repository's GitHub plan; the protections in the governance documents are therefore policy, enforced by every run.
- Web sources are read with the session's web search/fetch tools; the shell's network access may be restricted.

## Provider notes: ChatGPT (GitHub connector)

- Connector runs read files and wrote through the GitHub contents API (`mcp__GitHub__update_file` with the fetched blob SHA); they could not execute repository Python, so tests were recorded as NOT EXECUTED and CI was the only execution evidence.
- To transfer back: pause the Claude scheduled task, update the "Current scheduler" table above, and send the scheduled task prompt above from ChatGPT.
