# Last Alliance — next productive work packages

**Updated 2026-11-24 by an interactive ChatGPT repository-access test.** This is a *work queue*, not historical evidence, an assertion that CI has passed on the latest HEAD, or a completed deliverable. Governing historical safeguards: `AGENTS.md`, `docs/RESEARCH_PROTOCOL.md`, `docs/DELIVERY_ROADMAP.md`. Frozen Step3Q/Step4D numerical source models must not be silently modified.

**2026-11-29 interactive progress:** Package A implementation is in [draft PR #5](https://github.com/magispitt/last-alliance-reconstruction/pull/5), head `a801ba6668f6ccc1bce55143ece88a0d90cc32f2`, verified successful CI [46306281626](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/46306281626). Both successful and interrupted nine-sector JSON replays pass. **Do not duplicate package A while PR #5 awaits review**; proceed independently with B's phase-contingent choices or C's source-graded geography. See `research/runs/2026-11-29T2024Z-M4-integrated-siege-verified-draft.md`. Main engine is unchanged until review/merge.

**2026-11-29 follow-up:** Package B gameplay budgets implemented and tested (`1b0acf8993f97b4c0de99d099b197f329688d2c6`, [CI 46306723087](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/46306723087)); see `deliverables/02_phase_starting_contingents_GAMEPLAY.md` and the 234-row CSV. Package A PR #5 is now ready for review after rollback fixes and successful CI; do not repeat it. Next independent priority: Package C's expanded map, particularly the opening Gondor/Mordor theatre; rotate into D primary-source research, then implement multi-army placement/carryover. Do not apply later phase standalone budgets as automatic reinforcements. See `research/runs/2026-11-29-M2-M4-contingents-and-review.md`.

**Great Armament research (owner-requested, 2026-11-29):** [source audit](proposals/LA-R3-great-armament-benchmark-20261129.md), 63 inverse fleet thresholds and Python validation verified in [CI 46313752516](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/46313752516). No canonical numerical upper bound established; keep historical deployment UNKNOWN. Optional M1/M2 research package: original NoME p.339/PoME pp.144–145, archival fleet roster and actual upper capacity evidence, Eressëa geometry only if scale/spacing defensible. Do not promote simile to ship count or historical mean to maximum. Continue Package C/M4; no construction blockage. See `research/runs/2026-11-29-LA-R3-great-armament-benchmark.md`.

**Great Armament roster follow-up:** 27 matched Portuguese/Castilian vessels and 63 inverse thresholds, tested in [CI 46314451961](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/46314451961). See `research/runs/2026-11-29-LA-R3-armada-roster.md`. The next naval research increment is the remaining squadrons and a matched-date whole-fleet denominator, not repeating these 27 rows. No adopted cap; keep M3/M4 progressing.

## Owner-approved construction-first priority — 2026-11-29

The owner approved Mighty Empires strategic / War of the Ring mass-battle / SBG tactical layers with persistent shared state and reuse for other Middle-earth conflicts. The eight-battle fan-fiction PDF is excluded, not a scenario source. Great Armament work is parked unless a later proposed strength estimate makes it relevant. Prioritize approximately two construction/validation sessions per historical research session. See `docs/THREE_LAYER_CAMPAIGN_DESIGN.md`.

1. **ME1990 intake/audit completed (draft):** source is owner-supplied 1990 Games Workshop 64-page PDF, 17,661,498 bytes, SHA256 recorded in `research/reference/mighty_empires/ME1990_SOURCE_MANIFEST.json`. Inspected actual page images; 27-row adaptation ledger and calendar skeleton in `deliverables/04_ME1990_ADAPTATION_LEDGER.csv`, `deliverables/04_ME1990_RULES_AUDIT.md`, `scripts/me1990_calendar.py`. Exact tested commit `bb56b47bafd595a7133570c3219842ae3a1e1064`, CI [46316798587](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/46316798587) and [46316798507](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/46316798507) succeeded. Original binary uploaded by owner, byte-for-byte SHA-256 verified in CI 46318745413; manifest updated. Next #2, then persistent multi-banner state and actual per-player turn sequencing; retain six campaigning months plus winter, not previous four-season proposal. Calendar helper is phase cursor only, not full player sequencing.
2. **S.A. 3429 opening theatre schematic implemented/tested:** `deliverables/03_ME1990_3429_OPENING_HEX_GAMEPLAY.json` (13 hexes, 14 candidate links, 8 closed touching contacts, 9 source sectors, all three presets). Exact tested commit `23e3dd5d4f5d16a602b4791e582ca803b87a4bc9`, CI [46318745413](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/46318745413). Primary text and secondary geography cited; map catalogue only, no direct image inspection or metric scale. No tile economy allocated. **Next:** inspect actual Tolkien map, calibrate scale and expand map; parallel #3 multiple banners and per-player sequencing, scouting and terrain gates. Source text and all candidate links are not identical evidence; all edges labelled gameplay assumptions. See `research/runs/2026-11-29-ME1990-opening-hex-map.md`.
3. **ME1990 multiple banners and player turns implemented/tested:** `scripts/me1990_banners.py`, actual 13-hex map and `deliverables/05_ME1990_3429_BANNER_EXERCISE_GAMEPLAY.json`. Four banners, 22/6 SP from Central/core/1000, provisional placements/forage. Monthly initiative, seven phases per player, supplied banners, scouting and movement, separate passage and supply, atomic rollback and explicit pending contact withdrawal. Exact tested commit `9139b6294c799dbb0580f686697c7205e31e7d4a`, [CI 46319151646](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/46319151646) and old alpha regression [46319151625](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/46319151625) passed. **Next:** persistent battle transaction with casualty/temporary removal reconciliation, legal retreats and occupation separate from ownership, no double resolution; siege mechanism distinct from field battle; implement supply shortfall and reorganisation, then winter. No combat/raze/reorganisation/winter implemented in this module; no full rules conformance. PR #5 remains unmerged; do not auto-merge. See `research/runs/2026-11-29-ME1990-multi-banner-turns.md`.
4. **Economic/resource conversions and S.A. 3429 scenario:** label gameplay conversion factors, keep actual deployment unknown, use faction budgets as standalone assumptions, carry real campaign survivors forward.
5. **Battle adapters:** WotR mass battles and SBG encounters (plus optional auto-resolution), reconcile identical underlying unit/hero records and avoid double-counted casualties.

Acceptance for first milestone: a printable and reproducible opening-theatre setup, rules ledger, more than one army per side, legal movements and supply, and at least one complete strategic turn with a battle result applied once. No claim of full 74-region or published-rule compliance before tested.

## Fast start (hourly scheduled runs)

1. Read this short queue and `AGENTS.md`, then inspect only the exact source files for the first unfinished work package and the most recent relevant run note. Check the latest commit to avoid duplicate work.
2. Execute the acceptance test for the first tractable subtask. Persist meaningful results promptly, then move to the next unfinished subtask *in the same invocation* while execution budget permits. Never wait to inflate runtime.
3. If the run can only read files but cannot proceed, say so precisely; do not falsely report success. An empty status message is not project progress.
4. A single substantial outcome is preferable to numerous cosmetic commits. Write concise append-only execution notes for actual newly verified findings or code changes.

## Ready package A — integrate supply and siege into the main playable engine (M4/M5, issues #3/#4)

**Already done; do not redo:** `scripts/nine_sector_replay_20261123.py` and `scripts/nine_sector_treaty_matrix_20261123.py` provide standalone 9-sector supply/siege examples and an exhaustive 32-case sensitivity test. `scripts/test_nine_sector_supply_siege.py` is another independent contract test. The recent commit `706f2d83e5688ee6b15b8d072d53d49ccb1f2c9b` documents CI success for the earlier `ed5d4c56` workflow state. That does **not** prove an integrated siege mechanic in `alpha_engine.py` or `alpha_scenario.py`.

**Unfinished work:**
- Reconcile the standalone supply predicates with `scripts/alpha_engine.py` and the neutral-occupation handling in `scripts/neutral_turn.py`. A movement treaty **must not** automatically grant a supply treaty; the destination Independent province needs explicit authorization too.
- Define and implement a coherent, atomic `BESIEGE` order in the central engine or a deliberately versioned adapter. Preserve two-sided turn resolution, enemy occupation, Independent control, valid adjacency and end-of-turn income. Handle successful siege, interrupted siege, lost supply, invalid order, and turn rollback; no unsupported numerical historicity.
- Extend `scripts/alpha_scenario.py` to accept an actual JSON replay for a conditional, provenance-tagged route network. Include successful and interrupted siege examples, and test that invalid actions leave state unchanged.
- Run the exact committed source through the GitHub Actions workflow or another fully verified checkout, record run ID/SHA and which tests actually passed. Distinguish workflow configuration from a verified success.

**Acceptance:** one actual JSON scenario replays with the main engine; a targeted suite demonstrates treaty/supply separation, siege interruption/reset, and atomic invalid-order handling; the committed report cites execution evidence. All troop strengths, sieges and distances stay `GAMEPLAY_ASSUMPTION` until independently justified.

## Ready package B — campaign phases and factions, without invented deployment (M2)

**Already done; do not redo:** `deliverables/02_faction_armies_CONDITIONAL.csv` contains 39 faction-preset rows. `deliverables/02_coalition_comparison_CONDITIONAL_20261123.csv` gives nine alignment/preset aggregates. `research/proposals/LA-M2-coalition-comparator-identifiability-20261123.md` explicitly distinguishes `field_muster_A2_reference`, `roman90_A2_not_deployment` and `roman365_A2_population_scaled_derived`; actual battle deployment remains `UNKNOWN`. **2026-11-29:** phase ledger built — `deliverables/02_phase_ledger_CONDITIONAL.csv` (117 rows, 3 presets × 3 phases × 13 factions) by `scripts/phase_ledger.py`, with all 21 Step4D cases reproduced exactly (`deliverables/02_phase_case_reconciliation_CONDITIONAL.csv`, test `scripts/test_phase_ledger.py`; report `research/runs/2026-11-29T0141Z-M2-phase-ledger.md`). The first three bullets below are done; the Lórinand/Greenwood `status3441` period inconsistency is flagged there.

**B gameplay budget done (draft):** see phase-starting-contingents CSV and guide. Still open: actual army placement, multi-army engine integration, continuous-campaign carryover, WotR/SBG scale; actual historical troop deployments remain UNKNOWN.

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
