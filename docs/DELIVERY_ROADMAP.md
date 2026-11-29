# From historical research to a playable Last Alliance Mighty Empires campaign

## Non-negotiable final outcome
A **historically researched, playable Mighty Empires grand campaign** for S.A. 3429–3441, with defensible scenario-dependent army sizes, faction-specific recruitment and logistical limits, strategic map/provinces, turn rules, scenarios, campaign record sheets, and documented links to Tolkien's chronology and the user's War of the Ring / SBG material. The goal is not merely a never-ending series of research audits.

## Workstreams
A. **Source-critical demographic/economic model** — frozen Step3Q baseline, A–D objections, third-order evidence improvements. Distinguish verified source data, contested analogues, conditional alternative scenarios, missing evidence.
B. **Army reconstruction** — per faction Good/Evil/Independent, populations, mobilization, types, equipment, food, logistics, movement, battle attendance in 3429, at Dagorlad in 3434, and siege through 3441. Use ranges and named alternatives if historical selection is underdetermined; DO NOT fabricate a single "true" number.
C. **Strategic map and provinces** — 74 subregions, defensible ownership and border uncertainty, settlement centres, terrain, passes, river/sea links, route distances, adjacency, map provenance. Translate into Mighty Empires province tiles and any required changes to existing map conventions.
D. **Play systems** — strategic turns, seasonal recruitment and manpower depletion, costs and supplies, recovery, naval/river trade, fortifications, diplomacy, attrition (combat from actual play; historical noncombat losses only if separately justified), victory and campaign progression. Translate tabletop resolution to WotR large battles and SBG special scenarios while keeping game-balance house rules separate from historical estimates.
E. **Scenario/campaign book and tests** — setup for S.A. 3429; historical milestones; exclude the owner’s earlier eight-battle fan-fiction campaign as a source or scenario baseline; alternate paths, scripted or emergent campaigns, sample turns, sample army orders, source notes, playtesting and simulated sanity checks.

## Deliverables and acceptance tests
- `deliverables/01_historical_assumptions.md`: traceable accepted, rejected and unresolved inputs, evidence and confidence.
- `deliverables/02_faction_armies.csv`: all named factions, three border presets, per phase conditional army sizes and unknown fields explicitly blank; breakdown by troop classes only if evidenced or flagged gameplay assumption.
- `deliverables/03_provinces.csv` and `03_routes.csv`: all 74 regions, neighbours, locations, map source, each uncertainty explicitly identified, no fabricated geography.
- `deliverables/04_campaign_rules.md`: complete play procedure with turns, orders, movement, recruitment, supplies, battles, sieges, political control, victory, recovery, recordkeeping.
- `deliverables/05_scenario_book.md`: setup, historic battles and dates, mapping to SBG/WotR and how narrative scenarios intersect strategic mechanics.
- `deliverables/06_playtest_report.md`: repeatable validation, examples, contradictions and corrections.
- `deliverables/07_sources_and_objections.csv`: historical/lore citations and remaining limitations.
- `deliverables/README.md`: printable/playable package start here.
- `exports/`: optional generated PDF/ZIP and machine-readable templates once source files stabilize.
Each deliverable must have meaningful executable or readable content, not just a placeholder.

## Milestones: progress without endless research
M0. **Research corpus imported and validated** (current GitHub setup; Step4D, Step3Q and earlier methods, all 74 subregions). 
M1. **Third-order top-risk evidence audit**, focusing on ~8 prioritized issues. Limit each issue to a bounded, logged number of evidence searches; when source exhaustion makes correction unidentifiable, mark `unresolved` and continue. Do not delay gameplay design forever.
M2. **Conditional faction armies and 3429–3441 campaign phases**, with explicit ranges/scenarios, not unjustified precision.
M3. **Mighty Empires province/route layer** for the 74 subregions, with source-linked adjacency/terrain and uncertain choices marked clearly.
M4. **Playable alpha rules and scenario setup**; distinguish evidence parameters from declared game design decisions. An alpha need not wait for every third-order objection to be settled.
M5. **Automated validation and playtesting**, transparent balance and historical-fidelity notes.
M6. **Release candidate and cumulative archive**, with final playable campaign.
Keep improving evidence after M4 where warranted; integrate corrections by documented changes rather than resetting the project.

## Progress reporting
Maintain `docs/CAMPAIGN_PROGRESS.md` and show M0–M6 progress in each development response. Explicit acceptance gates govern completion, not maturity estimates.

## Hourly allocation
Owner-approved priority until first alpha (2026-11-29): **roughly two construction/validation cycles per targeted historical research cycle**. Audit the exact Mighty Empires edition supplied by the owner before adopting edition-specific mechanics. First playable milestone: S.A. 3429 invasion of Gondor. Keep a reusable rules layer separate from period-specific map, faction, chronology and source data. See `docs/THREE_LAYER_CAMPAIGN_DESIGN.md`. This is a work-allocation policy, not a factual input or an assumption about Middle-earth.
At each run: pick one bounded task that advances M1 *or* M2/M3/M4. Do not devote five consecutive runs to the same unresolvable evidence gap. Preserve one current "next milestone" in state.
After alpha: increase focus on playtesting and finishing deliverables.

## Historicity versus playability
Numbers without Tolkien evidence must never be presented as established history. If playable mechanisms require discretionary choices, mark them `GAMEPLAY_ASSUMPTION`, sourced historical observations separately `SOURCE_OBSERVATION`, Middle-earth analogues `HISTORICAL_TRANSFER`, and unknown `UNKNOWN`. Explain sensitivity to every discretionary choice. Do not tune historical estimates to give Good and Evil equal armies.
