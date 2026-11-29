# Last Alliance — next productive work packages

**Updated 2026-11-24 by an interactive ChatGPT repository-access test.** This is a *work queue*, not historical evidence, an assertion that CI has passed on the latest HEAD, or a completed deliverable. Governing historical safeguards: `AGENTS.md`, `docs/RESEARCH_PROTOCOL.md`, `docs/DELIVERY_ROADMAP.md`. Frozen Step3Q/Step4D numerical source models must not be silently modified.

## Fast start (hourly scheduled runs)

1. Read this short queue and `AGENTS.md`, then inspect only the exact source files for the first unfinished work package and the most recent relevant run note. Check the latest commit to avoid duplicate work.
2. Execute the acceptance test for the first tractable subtask. Persist meaningful results promptly, then move to the next unfinished subtask *in the same invocation* while execution budget permits. Never wait to inflate runtime.
3. If the run can only read files but cannot proceed, say so precisely; do not falsely report success. An empty status message is not project progress.
4. A single substantial outcome is preferable to numerous cosmetic commits. Write concise append-only execution notes for actual newly verified findings or code changes.

## Ready package A — integrate supply and siege into the main playable engine (M4/M5, issues #3/#4)

**Already done; do not redo:** `scripts/nine_sector_replay_20261123.py` and `scripts/nine_sector_treaty_matrix_20261123.py` provide standalone 9-sector supply/siege examples and an exhaustive 32-case sensitivity test. `scripts/test_nine_sector_supply_siege.py` is another independent contract test. The recent commit `706f2d83e5688ee6b15b8d072d53d49ccb1f2c9b` documents CI success for the earlier `ed5d4c56` workflow state. That does **not** prove an integrated siege mechanic in `alpha_engine.py` or `alpha_scenario.py`.

**2026-11-29 interactive draft:** branch `draft/la-m4-integrated-siege-20261129` implements the main-engine supply/fortification rules, neutral adapter preservation, and two actual JSON replays. Initial commit `173e8ea00ea966316403da27c8460637215b496c` passed all CI job steps (run 46306187568). Follow-up tests and interrupted replay need CI on their own SHA. Review the draft before integrating it into main; then progress to package B/C. Remaining limitations: simultaneous sieges/contested neutral entry unsupported, one army per side, legacy victory rules, optional branches inactive in these replays. No changes to historical baselines.

**Unfinished work on main (check draft before duplicating):**
- Reconcile the standalone supply predicates with `scripts/alpha_engine.py` and the neutral-occupation handling in `scripts/neutral_turn.py`. A movement treaty **must not** automatically grant a supply treaty; the destination Independent province needs explicit authorization too.
- Define and implement a coherent, atomic `BESIEGE` order in the central engine or a deliberately versioned adapter. Preserve two-sided turn resolution, enemy occupation, Independent control, valid adjacency and end-of-turn income. Handle successful siege, interrupted siege, lost supply, invalid order, and turn rollback; no unsupported numerical historicity.
- Extend `scripts/alpha_scenario.py` to accept an actual JSON replay for a conditional, provenance-tagged route network. Include successful and interrupted siege examples, and test that invalid actions leave state unchanged.
- Run the exact committed source through the GitHub Actions workflow or another fully verified checkout, record run ID/SHA and which tests actually passed. Distinguish workflow configuration from a verified success.

**Acceptance:** one actual JSON scenario replays with the main engine; a targeted suite demonstrates treaty/supply separation, siege interruption/reset, and atomic invalid-order handling; the committed report cites execution evidence. All troop strengths, sieges and distances stay `GAMEPLAY_ASSUMPTION` until independently justified.

## Ready package B — campaign phases and factions, without invented deployment (M2)

**Already done; do not redo:** `deliverables/02_faction_armies_CONDITIONAL.csv` contains 39 faction-preset rows. `deliverables/02_coalition_comparison_CONDITIONAL_20261123.csv` gives nine alignment/preset aggregates. `research/proposals/LA-M2-coalition-comparator-identifiability-20261123.md` explicitly distinguishes `field_muster_A2_reference`, `roman90_A2_not_deployment` and `roman365_A2_population_scaled_derived`; actual battle deployment remains `UNKNOWN`. **2026-11-29:** phase ledger built — `deliverables/02_phase_ledger_CONDITIONAL.csv` (117 rows, 3 presets × 3 phases × 13 factions) by `scripts/phase_ledger.py`, with all 21 Step4D cases reproduced exactly (`deliverables/02_phase_case_reconciliation_CONDITIONAL.csv`, test `scripts/test_phase_ledger.py`; report `research/runs/2026-11-29T0141Z-M2-phase-ledger.md`). The first three bullets below are done; the Lórinand/Greenwood `status3441` period inconsistency is flagged there.

**Still open in B:** select explicitly labelled `GAMEPLAY_ASSUMPTION` per-phase contingents for the playable alpha, reading the flagged rows as war-wide or 3434 information.

**Unfinished work:**
- Open the actual archived Step4D phase table (21 phase/preset conditional cases), inspect headers/keys and join semantics rather than guessing mappings.
- Build a **reproducible, provenance-preserving phase ledger** for the S.A. 3429, 3434 and 3441 campaign states, anchored in archived qualitative `status3429/status3434/status3441`, without filling unobserved battle attendance.
- Include a validation against exact archived source identifiers and preserve the 39 faction/preset source rows; distinguish faction reference forces, coalition totals and phase-specific actual deployments.
- Document sources, unknowns and how the three political presets affect conditional cases; do not combine Roman and field-muster values as if separate contingents.

**Acceptance:** a machine-readable phase output, source-key validation actually executed, and a brief report explaining remaining unidentifiability.

## Ready package C — 74-province source-backed geographic layer (M3)

**Already done; do not redo:** `deliverables/03_provinces_SOURCE_SEED.csv` contains 74 region identifiers. `deliverables/03_routes_LAST_ALLIANCE_SOURCE_CANDIDATES.csv` contains **eight explicitly provisional** candidate edges over nine sectors, and `deliverables/05_scenario_B_nine_sector_MANUAL_PLAYTEST.md` is a manual draft. Some routes rest on *secondary* Tolkien reference pages, not a checked original map/passages.

**Unfinished work:**
- Consult original Tolkien text/map when accessible, recording chapter/page/map edition and exact supported *strategic corridors* rather than asserting unsourced borders or travel distances. Maintain a graded route evidence ledger.
- Expand geographic coverage beyond nine sector IDs toward all 74; for every unverified edge set `PROVISIONAL_GAMEPLAY`, `UNKNOWN`, or another explicit evidential classification.
- Build/validate graph integrity, active territorial subset membership and political preset changes; mark impassable gateways and independent passage rights separately.
- Do not fill adjacency by guessing from region names; do not silently treat a broad east-of-Anduin march as direct graph adjacency.

**Acceptance:** measurable increases in sourced or transparently provisional network coverage plus executable connectivity and provenance checks.

## Ready package D — third-order source research (M1, issue #1)

**Already investigated:** Adams's recorded Ur III Umma institutional acreage and approximate 2,000 km² province; its **127 km² versus literal 142.86 km² category total**; Potts and Rost's scope critiques; Otrar modeled irrigation potential and the Khand/Rhûn cereal/resident diagnostic. These do **not** license adopting 6.35% as a universal cultivated-land share. Do not repeat the same Adams/Umma unit arithmetic as the whole next run.

**Unfinished work:** find an independently measured and denominator-matched historical cultivation/irrigation comparator or investigate another unresolved high-impact institutional objection. Inspect original source, era, land category, administrative sampling and data units. If evidence is inadequate, record the negative finding and rotate to another issue rather than altering accepted numbers. For meaningful numerical alternative cases, calculate effects across each present territorial preset and Good/Evil/Independent without implying observed Second Age troop deployments.

## Guardrails and reporting

- Distinguish `SOURCE_OBSERVATION`, `HISTORICAL_TRANSFER`, `CONDITIONAL_CASE`, `UNKNOWN` and `GAMEPLAY_ASSUMPTION`.
- Never tune historic figures for game balance. Proposed accepted numeric changes require a separate reviewable PR, no automatic merge.
- Log *actual* source inspections and tests, exact commits and CI run IDs. GitHub's mere existence of a workflow file does not prove passing tests.
- The scheduler may end quickly; it cannot be compelled to execute for 50 minutes. Don't pad with waiting. When capacity exists, continue doing real work.
