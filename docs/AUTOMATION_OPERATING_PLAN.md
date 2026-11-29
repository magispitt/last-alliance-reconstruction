# Scheduled AI automation: operational contract

**Scheduler:** the single active scheduled automation recorded in `docs/SCHEDULER.md` (provider, cadence and minute 17 local time). This contract is provider-independent: it binds any AI provider that runs the schedule. Exactly one scheduler may be active at a time. Do not turn on a second scheduler (another AI provider's task or a GitHub hourly research schedule) unless specifically authorized; two schedulers can cause duplicate edits and costs.

## Source of truth and persistence
Read GitHub README, AGENTS.md, docs/RESEARCH_PROTOCOL.md, docs/DELIVERY_ROADMAP.md, research/state.json, research/queue.json and recent `research/runs/` and deliverables before each iteration. The GitHub repository—not short-term chat memory—is the persistent research record.

Every run: select a bounded source or campaign-construction task, execute with actual tools, and record exactly what worked. Commit new append-only research reports or explicitly draft campaign materials to main when tests pass and no concurrent edit exists; create a reviewable PR for changes to the approved historical numerical baseline. No automatic merging or silent elevation of tentative data. Do not claim repository edits unless the returned commit SHA or PR URL confirms.

## Scheduling and non-overlap
Target active work of 45–50 minutes at most; stop well before next scheduled cycle. An AI provider's scheduled task (whichever provider is recorded in `docs/SCHEDULER.md`) has **no guaranteed hard timeout**. Therefore do not promise a hard 60-minute cap. If unavailable, update GitHub Actions is the platform on which a hard `timeout-minutes` and `concurrency` could be enforced.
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

## Efficient hourly execution — next iteration protocol (2026-11-22 revision)

**Optimize useful artifact production, not the number of seconds or commits.** The AI provider's task scheduler has no programmable way to keep the model executing for 50 minutes, so never idle to pad a run or claim a guaranteed runtime. Available execution time can be much shorter than the target.

### Rapid start — avoid wasting the execution window
1. Read `AGENTS.md` and **`research/NEXT_RUN.md` first**. These are the short entrypoints. Then read only task-relevant files, the last 1–2 run reports and the GitHub issue/PR touched by the selected task. Do not automatically reread eight long governance documents or the entire archive every hour.
2. If `research/NEXT_RUN.md` identifies a ready-to-execute next work package, start it immediately instead of repeating project orientation or already passed 178/74 identity audits.
3. Work in a **build → verify → commit → continue** loop. Commit the substantive result as soon as verified, then start the next ready subtask **within the same invocation** while real execution budget and tool access remain. Do not end immediately after a successful commit or a single test.
4. A high-quality run should ordinarily create (a) a concrete source-evidence computation or playable component **and** (b) a related test, scenario, comparison, or additional meaningful module. In a generously provisioned invocation, keep going. If one workstream is blocked, switch to the next ready workstream.
5. Consolidate routine changes: use a small number of coherent commits, not one commit per line or cosmetic change. Make a brief report at the end, never replace the actual deliverable with a long narrative.
6. Update `research/NEXT_RUN.md` with next task, exact files and acceptance test **only when new information materially changes the plan**. Do not churn this document for timestamps. Write an append-only run log for real new research/build results.

### Balance research and game construction
**Owner-approved revision 2026-11-29:** prioritize building the playable Mighty Empires campaign, approximately two construction/validation sessions per targeted historical research session. Great Armament research is parked as an optional benchmark. First audit the owner's actual Mighty Empires rules; if inaccessible, advance source-graded opening theatre geography or edition-independent state interfaces. Do not substitute a different edition without recording it. See `docs/THREE_LAYER_CAMPAIGN_DESIGN.md`. Historical work must inspect original scholarly or Tolkien source content, not simply rewrite prior objection summaries. Where quantitative correction remains unsupported, document that rigorously and continue with a different identified issue. Do not pretend the fictional 4–5-province tutorial graph has verified Last Alliance geography. Stage M0 should not remain open solely because the runner cannot inspect CI status; record test limitations and advance parallel milestones.

### Operating limit and honest reporting
Keep a cooperative 45–50-minute upper *target*, but never assume that the AI provider's scheduler provides a minimum runtime or hard timeout. Stop and persist results near a known cutoff; otherwise finish a verified subtask and move to another. Check for conflict before writing shared files. Historical baseline modifications require a proposed PR and approval. Routine source notes and clearly labelled alpha deliverables may be committed to main when safe.

Useful report metrics: **actual observed run duration if available**; number of original sources actually examined; new historical constraints; conditional calculations; meaningful game features; tests actually executed; milestones materially advanced. No elapsed-time padding, fake execution logs or file-count quotas.
