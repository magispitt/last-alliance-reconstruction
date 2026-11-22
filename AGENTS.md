# Instructions to any autonomous researcher or coding assistant

Goal: a **source-based, complete, playable Mighty Empires Last Alliance campaign**, not perpetual background research.

Read in order: `README.md`, `docs/START_HERE.md`, `docs/DELIVERY_ROADMAP.md`, `docs/RESEARCH_PROTOCOL.md`, `docs/AUTOMATION_OPERATING_PLAN.md`, `research/state.json`, `research/queue.json`.

## Historical principles
Treat Step3Q as immutable first-order baseline; Step4D as most recent second-order audit. Separate **source observations**, **conditional transfers**, **unknowns**, and **explicitly chosen gameplay parameters**. Do not invent numerical historical assumptions, lore citations, land-use percentages, demographic multipliers, recruitment percentages, transport capacities or noncombat death rates.
Do not back-project Third Age Mordor agriculture unqualified into S.A. 3429. Do not confuse economic proxy tGVE with physical tonnes of grain. The original SBG/WotR homebrew scenario points were not derived from historic army estimates.

## Execution principles
Use existing source CSVs in `archive/stages/` and `research/reference/` after checking provenance and completeness. Prefer safe, verified improvements to broad unsupported work. Append-only sourced research reports and clearly labeled **draft** campaign deliverables may be committed to main after validation, with unique filenames and no overlapping edits. Changes to the **accepted historical numerical model** require an isolated PR and human review, never auto-merge. This prevents 24 daily PRs from blocking campaign development. Do not overwrite run reports. Maintain tests and source attribution. Never falsely report an update to GitHub.

## Deliverables
Make steady progress toward `deliverables/` and the historical/playable milestones in `docs/DELIVERY_ROADMAP.md`. Every third session should aim to improve a playable deliverable or tested infrastructure, not merely continue researching objections. Final deliverable includes faction armies, province/route layer, campaign rules, scenario book, playtest and printable package. Unknown historical facts do not prevent an explicitly labeled gameplay parameter from being selected for a playable alpha.
