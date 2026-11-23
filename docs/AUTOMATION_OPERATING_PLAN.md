# Hourly ChatGPT automation: operational contract

**Scheduler:** existing ChatGPT hourly automation, at minute 17 Calgary time. Do not turn on a second GitHub hourly research schedule unless specifically authorized; two schedulers can cause duplicate edits and costs.

## Source of truth and persistence
Read GitHub README, AGENTS.md, docs/RESEARCH_PROTOCOL.md, docs/DELIVERY_ROADMAP.md, research/state.json, research/queue.json and recent `research/runs/` and deliverables before each iteration. The GitHub repository—not short-term chat memory—is the persistent research record.

Every run: select a bounded source or campaign-construction task, execute with actual tools, and record exactly what worked. Commit new append-only research reports or explicitly draft campaign materials to main when tests pass and no concurrent edit exists; create a reviewable PR for changes to the approved historical numerical baseline. No automatic merging or silent elevation of tentative data. Do not claim repository edits unless the returned commit SHA or PR URL confirms.

## Scheduling and non-overlap
Target active work of 45–50 minutes at most; stop well before next scheduled cycle. A ChatGPT scheduled task has **no guaranteed hard timeout**. Therefore do not promise a hard 60-minute cap. If unavailable, update GitHub Actions is the platform on which a hard `timeout-minutes` and `concurrency` could be enforced.
Use unique per-run paths and separate branches when modifying existing historical model tables; check open PRs/issues for duplicate work. Draft deliverables and append-only run notes can update main when it is safe. Do not overwrite previous run reports; do not modify baseline CSVs on speculative runs. Do not merge PRs automatically.
As time remaining narrows, finish one verifiable result and record the next precise step rather than leaving partial uncommitted changes.

## Meaningful output per run
Aim for source examinations and a reproducible test or a concrete, working gameplay deliverable. Logging that a source is inaccessible is valid if it prevents later repeated searches; after source exhaustion choose another issue. If no trusted source supports a correction, document it and advance to a playable scenario with explicit alternatives rather than stopping the project.

## Reporting
Cite actual source titles/pages/URLs and actual GitHub changes. Report workstream/milestone, evidence or campaign component completed, effect on Good/Evil or play, what remains, next scheduled task. If GitHub unavailable, explain the blocker, and provide portable markdown/CSV output for import.

## Deep-work requirement (revision 2026-11-22)
A short task completion is **not** a reason to end the run. The aim is to use the execution opportunity for as much verifiable project progress as the platform permits, **not** to inflate elapsed time with delays. Do not wait, sleep or do meaningless tool calls to hit a duration target.

After checking a small set of entrypoint files and the most recent runs, choose a **work package** containing at least two linked substantive objectives, not a single preliminary audit. Use the following loop: (1) execute an objective; (2) validate it; (3) save a durable artifact with commit SHA; (4) if time/tool budget permits, proceed to the next unmet objective; (5) finish with a concise ledger of accomplished work. In a normal unrestricted run, aim for **two independently substantive outcomes plus one test or source audit**, e.g. a fully reproducible validator *and* a sourced geographical route layer, or a source-critical demographic case *and* a draft game mechanism. A single issue comment, README change, copied data table, or re-run of a previously completed count is not enough when work remains possible.

Prefer a **research–build–test** cycle: implement a working research calculation or a playable campaign component; check input/output consistency against the actual imported archives; write a source/provenance note and test results. If a source is inaccessible or computation cannot execute, switch to another useful workstream rather than concluding after one blocker. Continue until the bounded work package is genuinely complete, meaningful system/tool limits stop progress, or the cooperative **45–50 minute** working ceiling is near. If an actual deadline cannot be observed, avoid implying it can be enforced.

Track novelty by checking the latest three run reports: **never redo the identical 178/74 cardinality test as the entire new run**. M0 should be closed after actual available validations and remaining gaps documented. Start M1 and M3 in parallel: historical evidence for the four contested eastern regions, and a sourced/explicitly uncertain province adjacency layer. Long-term gameplay alpha M4 must advance before every scholarly objection is settled.

**Daily quality indicator**: count substantive files changed, newly validated source observations, reproduced numeric scenarios, tests executed, new playable campaign mechanics and milestone exit criteria satisfied. Number of commits, prose volume and seconds spent are **not** success metrics; do not create meaningless commits simply to meet quotas. Store one timestamped run report summarizing actual evidence, code and tests, plus the next specific task.
