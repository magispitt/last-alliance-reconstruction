# Instructions to any autonomous researcher or coding assistant

Goal: a **source-based, complete, playable Mighty Empires Last Alliance campaign**, not perpetual background research.

**Scheduled hourly rapid-start:** read `research/NEXT_RUN.md` and this `AGENTS.md` first; consult the last 1–2 run notes and the exact source/model files needed for the selected work package. `docs/AUTOMATION_OPERATING_PLAN.md` and `docs/RESEARCH_PROTOCOL.md` govern all work. Do **not** reread every large guidance document every hour unless required by the task. For any ambiguous source/numeric rule, reopen the governing document. The active scheduler and provider-specific execution notes are in `docs/SCHEDULER.md`; these instructions apply unchanged to every AI provider.

## Historical principles
Treat Step3Q as immutable first-order baseline; Step4D as most recent second-order audit. Separate **source observations**, **conditional transfers**, **unknowns**, and **explicitly chosen gameplay parameters**. Do not invent numerical historical assumptions, lore citations, land-use percentages, demographic multipliers, recruitment percentages, transport capacities or noncombat death rates.
Do not back-project Third Age Mordor agriculture unqualified into S.A. 3429. Do not confuse economic proxy tGVE with physical tonnes of grain. The owner's original eight-battle homebrew is fan fiction and excluded from historical reconstruction, scenario canon, army sizes and rules design; do not use it as an adaptation baseline.

## Execution principles
Use existing source CSVs in `archive/stages/` and `research/reference/` after checking provenance and completeness. Prefer safe, verified improvements to broad unsupported work. Append-only sourced research reports and clearly labeled **draft** campaign deliverables may be committed to main after validation, with unique filenames and no overlapping edits. Changes to the **accepted historical numerical model** require an isolated PR and human review, never auto-merge. This prevents 24 daily PRs from blocking campaign development. Do not overwrite run reports. Maintain tests and source attribution. Never falsely report an update to GitHub.

## Owner-directed map and movement
Use the existing Idraluna nominal 12-mile grid for geography; restore and verify prior map/index before constructing a replacement. Adapt movement to credible march distances and time, not hex size to one-hex/month movement. Keep independent 13-hex schematic as a regression fixture. See `docs/ME1990_GRID_AND_MOVEMENT_DIRECTION.md`.

## Progress reporting (owner request 2026-11-29)
Every development response must display overall M0–M6 milestone progress and current focus, grounded in the acceptance gates in `docs/CAMPAIGN_PROGRESS.md`. Update tracker after meaningful changes; distinguish tested prototypes from finished deliverables. Percentages are qualitative maturity estimates, not time predictions; do not inflate on repeated tests.

## Deliverables
Make steady progress toward `deliverables/` and the historical/playable milestones in `docs/DELIVERY_ROADMAP.md`. During short scheduled sessions prefer useful **research → calculation/build → validation → commit → next task** loops over early summaries; consult `research/NEXT_RUN.md` for the current high-priority package. After multiple code-heavy runs, return to third-order primary-source research. Owner-approved construction-first phase (2026-11-29): roughly two construction/validation sessions per targeted historical research session until a playable alpha; prioritize actual Mighty Empires rules audit and the 3429 opening theatre. Follow `docs/THREE_LAYER_CAMPAIGN_DESIGN.md`; the ruleset and campaign-specific data must remain separable for reuse in other Middle-earth conflicts.  keep advancing deliverables without indefinitely pursuing unidentifiable historical facts. Final deliverable includes faction armies, province/route layer, campaign rules, scenario book, playtest and printable package. Unknown historical facts do not prevent an explicitly labeled gameplay parameter from being selected for a playable alpha.
