# M4 draft strategic-turn alpha — 2026-11-22 20:18 America/Edmonton

Classification: GAMEPLAY_ASSUMPTION; no historical numeric revision. Issues #4 and #3; M0 remains in progress and M4 is a parallel draft, not completed.

## Concrete deliverables
1. `deliverables/04_campaign_rules_ALPHA_DRAFT.md`: complete first-pass turn procedure with income, secret orders, movement, battles, supply connectivity, recruitment, sieges, victory, tie/retreat handling, and a four-node playable tutorial. All numerical ratios (1 edge/turn, 2 tokens/SP, one SP battle loss, two siege markers, etc.) are explicitly **gameplay choices**, not historical findings.
2. `scripts/test_alpha_rules.py`: executable standard-library checks for supply connectivity, battle win/tie/loss, and control transfer. The rule design was prototyped and a closely equivalent local Python script executed successfully (PASS: 10 tutorial assertions; `python3 -m py_compile` passed). **The exact GitHub-committed test file has not been executed in a repository checkout**, so CI/repository PASS is not claimed.

## Inputs and provenance
Read AGENTS.md, README.md, docs/START_HERE.md, docs/DELIVERY_ROADMAP.md, docs/AUTOMATION_OPERATING_PLAN.md (including deep-work requirement), docs/RESEARCH_PROTOCOL.md, research/milestones.json, research/state.json, research/queue.json, latest three run reports, the first portion of `deliverables/03_provinces_SOURCE_SEED.csv`, and both existing validators/reassembly script. Checked latest commits, open PRs (none), and issue #4 (open). The province seed identifies regions and flags map fields UNVERIFIED. **No Tolkien or historical external source was examined this run**, and no new geographic edge is asserted.

## Historical model effect
Step3Q and Step4D untouched. No population, crop, army, route-distance or actual deployment estimate was revised. Good/Evil/Independent numerical historical deltas are zero under Minimal/Central/Maximal. Abstract SP and supply tokens must not be interpreted as troop or crop quantities.

## Checks and limitations
- Local tutorial prototype: PASS; sample battle 3 SP + d6(4) vs 2 SP + d6(3) yields 7>5, defender loses 1 SP, retreats D, Good controls C and has an A–B–C supply path.
- No historical map edges: tutorial A–B–C–D is intentionally fictional.
- `scripts/validate_research.py`, `scripts/validate_archive_provinces.py`, and binary SHA-256 checkpoint reassembly remain unexecuted in a real repository checkout.
- Full 74-province geographical scenario, phase army rosters, and playtest balancing are pending.

## Next bounded task
Construct a provisional route-edge CSV with **individually sourced Tolkien/atlas citations and confidence labels**, never deriving adjacency merely from place names; use that to replace the abstract tutorial graph in a first regional playable scenario. In parallel, arrange a real checkout/CI execution of the three M0 validators.
