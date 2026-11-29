# Instructions to any autonomous researcher or coding assistant

Goal: a **source-based, complete, playable Mighty Empires Last Alliance campaign**, not perpetual background research.

**Scheduled hourly rapid-start:** read `research/NEXT_RUN.md` and this `AGENTS.md` first; consult the last 1–2 run notes and the exact source/model files needed for the selected work package. `docs/AUTOMATION_OPERATING_PLAN.md` and `docs/RESEARCH_PROTOCOL.md` govern all work. Do **not** reread every large guidance document every hour unless required by the task. For any ambiguous source/numeric rule, reopen the governing document. The active scheduler and provider-specific execution notes are in `docs/SCHEDULER.md`; these instructions apply unchanged to every AI provider.

## Historical principles
Treat Step3Q as immutable first-order baseline; Step4D as most recent second-order audit. Separate **source observations**, **conditional transfers**, **unknowns**, and **explicitly chosen gameplay parameters**. Do not invent numerical historical assumptions, lore citations, land-use percentages, demographic multipliers, recruitment percentages, transport capacities or noncombat death rates.
Do not back-project Third Age Mordor agriculture unqualified into S.A. 3429. Do not confuse economic proxy tGVE with physical tonnes of grain. The original SBG/WotR homebrew scenario points were not derived from historic army estimates.

## Execution principles
Use existing source CSVs in `archive/stages/` and `research/reference/` after checking provenance and completeness. Prefer safe, verified improvements to broad unsupported work. Append-only sourced research reports and clearly labeled **draft** campaign deliverables may be committed to main after validation, with unique filenames and no overlapping edits. Changes to the **accepted historical numerical model** require an isolated PR and human review, never auto-merge. This prevents 24 daily PRs from blocking campaign development. Do not overwrite run reports. Maintain tests and source attribution. Never falsely report an update to GitHub.

## Deliverables
Make steady progress toward `deliverables/` and the historical/playable milestones in `docs/DELIVERY_ROADMAP.md`. During short scheduled sessions prefer useful **research → calculation/build → validation → commit → next task** loops over early summaries; consult `research/NEXT_RUN.md` for the current high-priority package. After multiple code-heavy runs, return to third-order primary-source research. Roughly two research sessions per construction session until a playable alpha; keep advancing deliverables without indefinitely pursuing unidentifiable historical facts. Final deliverable includes faction armies, province/route layer, campaign rules, scenario book, playtest and printable package. Unknown historical facts do not prevent an explicitly labeled gameplay parameter from being selected for a playable alpha.
