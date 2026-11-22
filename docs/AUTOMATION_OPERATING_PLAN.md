# Hourly ChatGPT automation: operational contract

**Scheduler:** existing ChatGPT hourly automation, at minute 17 Calgary time. Do not turn on a second GitHub hourly research schedule unless specifically authorized; two schedulers can cause duplicate edits and costs.

## Source of truth and persistence
Read GitHub README, AGENTS.md, docs/RESEARCH_PROTOCOL.md, docs/DELIVERY_ROADMAP.md, research/state.json, research/queue.json and recent `research/runs/` and deliverables before each iteration. The GitHub repository—not short-term chat memory—is the persistent research record.

Every run: select a bounded source or campaign-construction task, execute it with actual tools, save artifacts as commits on a distinct branch, create a PR or reviewable issue comment, and record exactly what worked. Do not claim repository edits unless the returned commit SHA or PR URL confirms.

## Scheduling and non-overlap
Target active work of 45–50 minutes at most; stop well before next scheduled cycle. A ChatGPT scheduled task has **no guaranteed hard timeout**. Therefore do not promise a hard 60-minute cap. If unavailable, update GitHub Actions is the platform on which a hard `timeout-minutes` and `concurrency` could be enforced.
Use unique per-run paths and feature branches; check open PRs/issues for duplicate work. Do not overwrite previous run reports; do not modify baseline CSVs on speculative runs. Do not merge PRs automatically.
As time remaining narrows, finish one verifiable result and record the next precise step rather than leaving partial uncommitted changes.

## Meaningful output per run
Aim for source examinations and a reproducible test or a concrete, working gameplay deliverable. Logging that a source is inaccessible is valid if it prevents later repeated searches; after source exhaustion choose another issue. If no trusted source supports a correction, document it and advance to a playable scenario with explicit alternatives rather than stopping the project.

## Reporting
Cite actual source titles/pages/URLs and actual GitHub changes. Report workstream/milestone, evidence or campaign component completed, effect on Good/Evil or play, what remains, next scheduled task. If GitHub unavailable, explain the blocker, and provide portable markdown/CSV output for import.
