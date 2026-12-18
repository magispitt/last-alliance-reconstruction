# EVS / Last Alliance — controlling development roadmap

**Agreed:** 2026-12-17  
**Baseline:** EVS v81a; source commit 0495c5ed22f6c4b87057a1bd86cafba8ed84440a; [reserve-expedition verification](runs/v81a-reserve-expedition-report.md). Both v81a GitHub browser engine and step 8 real-browser workflows passed. That is regression evidence, not acceptance of the complete game loop.

## 1. Product definition

The game is a strategic campaign simulator whose principal purpose is to generate playable tabletop encounters, not a comprehensive economic or political grand-strategy simulation.

The player shall be able to:

1. Select existing army/armies or a mobilisable faction/coalition and any traversable map hex.
2. Receive a preview of the projected arrival date, elapsed time, and necessary mobilisation, freight, provisioning and physical supply construction.
3. Confirm the order once and let the engine execute a shared campaign calendar until a meaningful arrival, new intelligence/contact, battle or genuine decision/blocker.
4. Determine who spots whom, with stance and intelligence affecting interception, pursuit and evasion; use the agreed encounter matrix to classify the resulting engagement.
5. Automatically generate the opposing force composition and battlefield setup for Lost Battles (LB), War of the Ring (WotR) or Strategy Battle Game (SBG), without manually reconstructing troops.
6. Enter tabletop results, reconcile actual campaign losses and survivors, and continue the campaign.

No requirement for the objective to appear in a manually curated list of named locations.

### Guardrails

- Keep the source roster and geographic evidence, ownership, permissions, capacity, food conservation, and exact journal replay authoritative. Never conjure food, builders, troops, diplomatic rights or additional infrastructure.
- Explicitly document new scenario assumptions, including economic inputs and construction timing. Separate provisional parameters from canon/historical evidence. Preserve old saves and the conservative v81a opening where practical; migrate only deliberately. Do not change rules simply to force successful tests.
- Finite arrival and sustainable concentration are different promises. Account for competing forces and supply commitments. A forecast is conditional and bounded, not a guarantee irrespective of new events. Report credible blockers/uncertainty and never label an exhausted search proof of impossibility.
- Use the existing strategic engine, command/logistics layers, battle desk, roster conversion and settlement mechanisms wherever possible. Consolidate rather than create competing systems or redundant interfaces.
- Keep manual advanced controls for referee decisions, but routine orders should not require manual monthly freight, depots, roster formation, or confirmation of individual transactions.
- External LB/WotR/SBG play is the target. Do not spend the project building exact digital copies of proprietary tabletop systems or assets; interoperable force/scenario handoff is enough.
- Scope exclusions: comprehensive civilian economy, broad political simulation, strategic opponent AI, complex settlement management, new digital tabletop combat features and purely cosmetic changes.

## 2. Milestones and original 15 steps

| Milestone | Original step(s) | Outcome | Status at v81a |
|---|---|---|---|
| M1 Deployable factions | 1 economic opening; 2 mobilisation | Plausibly raise and supply available forces | partial; Harad blocked by zero recorded military-market production |
| M2 Movement and logistics | 3 route/supply planning; 4 infrastructure; 5 ETA; 6 chronological advance | Confirm hex orders, get supply-aware ETA, advance until meaningful event | partial; bounded v80/v81 simulation and relay construction exist; incomplete alternative search and monthly manual commits |
| M3 Encounters | 7 spotting; 8 interception/evasion; 9 encounter matrix | Detection and actual encounter classification during movement | same-hex hostile contact only; original matrix designed, not implemented |
| M4 Tabletop handoff | 10 participants; 11 setup; 12 conversion; 13 results | Generate force sheets, scenario, and resume campaign after losses | partial; battle desk, validated source-priced roster planning and settlement exist |
| M5 Acceptance | 14 end-to-end scenarios; 15 consolidation | Verified user-playable offline campaign | not complete |

## 3. Prompt-by-prompt execution queue

These are suggested copy/paste prompts. Each is a bounded increment, not an unconditional promise that a complex implementation fits the model's usage limit. Start only when the preceding prerequisite is accepted. A prompt may finish early if an assumptions decision or demonstrated blocker requires the referee; report that rather than expanding scope. Do not silently skip steps or start the next prompt. Prefer one source commit and one focused test run per coding prompt; publish an offline package at each milestone gate (and at other checkpoints only if needed for a hands-on trial). Intermediate commits must still be reviewable and reproducible. Avoid unrelated re-research, repeated full-coalition benchmarks or unnecessary CI runs.

For every prompt: inspect the relevant source and previous checkpoint, implement only the stated scope (except P01/P09 where design is deliberate), run targeted regressions, record measured evidence, known limitations and exact commit/test status in the roadmap progress register. At milestone gates, run the wider regression suite, validate save/replay and conservation, package the exact source, verify its provenance and actual browser behavior, then publish a verified offline release or clearly state the failing gate. Do not call an unverified forecast or blocked scenario a pass.

### M1 — Deployable factions (P01–P03)

**P01 — Audit and approve unified economic assumptions (step 1; design complete, decision-ready).**  
Copy/paste: "Complete the P01 reconciliation follow-up using the [owner unified-economy decision](runs/p01r/demographic-authority-and-unified-economy.md). Reuse the verified v39 cohort-by-hex register, v42 institutional manpower and previously accepted later population/split decisions; reconcile the three material source differences (Harad, Northern Orcs, White Mountains/Calenardhon scope), mixed/withheld populations and current actors. Retain the existing 17 matched group estimates unless stronger evidence. Derive a versioned authoritative population baseline and aggregate territorial and recruitment totals. Recover unified all-sector value output, reconcile demographic/output changes using previous research, and apply the owner-approved direct military allocation = unified economic output × 0.0225; propose a source-linked SP issuance and site/storage policy assuming normal whole-economy functioning. Domestic cereal is diagnostic, not a military-output ceiling. No new 70/20% caps, arbitrary policy, free shipments or army-target-fit production. Report exact before/after population, value, available SP, manpower and depot allocation with uncertainties, ask for numerical policy approval. No game changes; stop before P02."  
Done when: an auditable cohort/territory/manpower and unified-value dataset plus versioned numerical provisioning/storage policy are ready for explicit approval. Reuse historical research, audit conservation and scope, do not independently redo all populations. **Decision gate:** owner approves the numerical inputs and SP issuance policy.

**P01 demographic dataset checklist (completed as reconciled working candidate, subject to owner decision):**

- [x] Harad: reconcile older mapped source population 7,460,597 with v42 historically revised 3,463,000; incorporate the accepted R130 Near/Far distinction (working 1,537,834 / 1,925,166) and map the revised source populations without overwriting mixed territorial residents.
- [x] Northern Orcs: reconcile 982,380 mapped source residents with the 250,000 revised working scenario; allocate the north/Iron Hills split (209,075 / 40,925) and preserve the fortified-settlement evidence and uncertainty.
- [x] White Mountains and Calenardhon: explain 4,083,281 mapped source versus 2,229,890 manpower proxy (same-source included jurisdiction approximately 2,229,889); reconcile the scope/embedded Calenardhon allies without silently deleting or double-counting residents.
- [x] Reconcile mixed cohorts and the 4,008,696 previously withheld residents across disputed, nonplayable, unresolved and uncontrolled geography. Preserve source totals and explicit unassigned/withheld categories; political jurisdiction and recruitment identity are separate aggregation dimensions.
- [x] Crosswalk the 29 old source cohorts and 20 ordinary original military groups to the current geographic map, 30 home military factions and 67 actors, including later accepted independent population scenarios (Ents, Entwives, Drúedain, Forodwaith scope, conditional creatures and separate off-map/relief groups). Retain the 17 matching source estimates unless materially better historical evidence; not every proxy needs its own population/economy.
- [x] Produce one versioned authoritative S.A. 1693 source-cohort × hex register, with source, estimate/approval status, geography, recruitment identity and uncertainty; generate nonoverlapping source, territorial economic and military population totals from it. Verify conservation and reproduce existing values where unchanged.
- [x] Reconcile economic output and manpower from that register: use existing all-sector estimates and prior population/productivity scenarios, historic recruitment institutions, and preserve conserved current rosters pending reviewed changes. Report the remaining evidence gaps, not invented demographic parameters.

**P01 approved military allocation rule (controlling):** Military allocation = unified economic output × expenditure rate; **expenditure rate = 2.25% (0.0225) for every faction in the baseline**. This is the owner's selected Roman-comparator scenario, not a universal historical observation. Use the whole economic output; no domestic cereal ceiling, no separate 10% revenue × 22.5% appropriation model. Owner approved constant value per resident for revised populations and 0.85 kg grain-value-equivalent/SP conversion of unified military value. Use a single finite SP allocation for recurring army upkeep, freight, construction and other implemented military costs; no duplicate independent budget. Opening network design is governed by the owner-approved readiness criterion below.

**Separate optional research note (not a P01/P02 prerequisite):** Investigate faction-specific expenditure rates using the corresponding historical fiscal/military analogues if stronger comparable evidence is available. Record candidate rates, evidence, date and scope; compare to 2.25% and seek explicit owner approval before replacing the baseline. Do not delay demographic/economic reconciliation or implementation merely because such evidence is unavailable. See [fiscal allocation lineage](runs/p01r/fiscal-allocation-lineage.md).

**Completed P01 numerical candidate:** [Reconciled working dataset, outputs, tests and remaining approval](runs/p01r/reconciled/README.md). 26,659 register rows; preserve 17 matching estimates; revise Harad and Orc totals, White Mountains scope only. Direct 2.25% full unified economic-output allocation. Proposed coupled GDP per resident vs fixed-output sensitivity; 168,719,984 SP/month at 42 homes; use prior 0.85kg GVE/SP conversion as provisioning envelope; legacy 2-month opening stock / 4-month storage capacity (alternative existing physical capacity). **Superseded stock/capacity scenario:** owner approved the coupled output and SP conversion but chose a different opening-network criterion; the 2×/4× candidate CSVs remain reproducible sensitivity evidence, not authoritative opening storage. No game changes.

**Owner-approved opening logistics criterion (2026-12-17):** [Design decision and affordability screen](runs/p01r/reconciled/opening-network-decision.md). Each faction starts with a domestic military supply network able to mobilise, provision and move its full ordinary available manpower (including actual compatible mounts, crews and equipment) concurrently, to/from its controlled opening points of interest within legal connected territory, without new domestic construction merely to satisfy normal opening deployment. Size and place the network and initial protected stock from demand, routes, capacity, throughput and lead times, not months of GDP or predetermined depot count. Preserve evidence-backed sites and mark additional infrastructure as scenario assumptions. Disconnected/impassable territories, genuine throughput failures and unavailable conditional forces remain explicit; no fabricated rights, routes or supplies. This criterion is internal readiness, not an assertion of perpetual full deployment or free military activity. Spend the recurring unified military allocation on army upkeep and actual expansion (especially beyond the original border), freight and replenishment. Existing paid construction rules and permission constraints remain. Initial infrastructure is an explicit fresh-opening endowment only; preserve old scenario/save replay. Verify the domestic network under concurrent full-roster demand as planner capabilities mature (P02 data/genesis, P03 mobilisation, P04–P08 route/actual forecast acceptance).

**P02 — Implement approved economic opening (step 1).**  
Copy/paste: "Complete roadmap P02 using the reconciled demographic and unified economic-output policy I approved. Implement annual-to-monthly military SP issuance from full economic value, with normal commerce abstracted, using unique source allocations to authorised domestic economic/supply nodes. Design the initial domestic network against the approved full-roster readiness criterion, derive opening storage and protected stock from demand and lawful routes rather than legacy multipliers, document any capacity or placement assumptions and report unresolved physical constraints; do not silently promise full route acceptance before P04–P08. Preserve the conservative baseline and existing save replay. Validate initial stock, monthly production, storage, monetary-to-provision accounting, supply capacity, site ownership and historical roster conservation. Compare the v81a and revised openings, specifically Near/Far Harad and Dwarves. Do not cap military provisioning by a domestic cereal-only balance, double-count cereal and economic value, add free food by site exception, or grant military diplomatic permissions. Stop before P03."  
Done when: every relevant opening site derives its credit from the approved unified-output method, source/assumption status is visible, resource conservation and old saves pass, and the revised Harad and Dwarven sites have derived support capacity. The new domestic network has a documented demand/route/stock calculation and per-faction coverage diagnostics; report any inability to meet the owner criterion rather than inventing routes or economic credits.

**P03 — Mobilisation and faction deployment acceptance (step 2, M1 gate).**  
Copy/paste: "Complete roadmap P03. Build on v81a reserve expeditions: consolidate faction/coalition selection and automatic lawful mobilisation of actual available troops, commanders and supported mounted/equipment packages, staging and provisioning; do not activate conditional or incompatible assets without evidence or approval. Show exact amounts and ETA; test both Near/Far Harad, an already-fielded faction, delayed-release forces, selection of multiple armies, and unsupported/over-capacity requests. Verify conservation and save compatibility. Publish M1 only if the deployability gate passes. Stop before M2."  
Done when: Harad can raise and provision a historically plausible requested expedition in an approved scenario, including the 18,000-person benchmark where support permits, and a Dwarven specialist economy is not blocked solely by domestic cereal scarcity. Test concurrent full available ordinary roster preparation against initial domestic network capacity, including distinct compatible mounted/crew packages; flag domestic route proofs deferred to M2. Current-v81a ordinary-foot mobilisation, depot constructor, protected ration and cancelled-preview behavior must remain intact. Actual marching through foreign territory to Umbar or the Minas Tirith location may still require explicit passage and M2 route planning; diagnose rather than fabricate permissions. Commander and mounted/hardware support must either be validated or explicitly listed as not ready, not silently excluded.

### M2 — Strategic movement, infrastructure and arrival (P04–P08)

**P04 — Integrated route and supply options (step 3).**  
Copy/paste: "Complete roadmap P04. Profile and consolidate the existing command, path and logistics planners into a shared read-only candidate-route and supply feasibility assessment. Search bounded, meaningful alternative routes and forward stops, accounting for terrain, movement, carrying capacity, existing stock/production, storage, edge/range capacity, rights, multiple formations and competing commitments. Distinguish finite transit from sustained staging. Return structured blockers, candidate trade-offs, and cache/benchmark results. Preserve conservation and existing forecasts. Test actual Mordor and representative neutral/impassable routes. Stop before construction scheduling."  
Done when: route candidates are lawful and resource-aware, a poor first corridor does not automatically rule out alternatives, and existing regression checkpoints are not degraded. Test full-roster concurrent internal movement from domestic muster sources to all reachable controlled opening POIs and between them (or equivalent bounded route/flow coverage proof); report disconnected points, route/capacity failures and any required new construction as failures of the chosen opening readiness design, not ordinary acceptable holds. Do not grant foreign passage.

**P05 — Construction and freight schedule (step 4).**  
Copy/paste: "Complete roadmap P05. Reuse P04's feasible corridors to plan necessary depot endpoints, real eligible crews/detachments, mobilisation if authorised, construction time, provisioning, freight scheduling, commissioning and protected departure buffers. Recover documented construction timing/costs; if absent, propose a clearly configurable scenario assumption and obtain approval before making it authoritative. Search alternate lawful lines and staged departures when needed, accounting for shared bottlenecks; do not make food, troops, rights or storage appear without an actual validated order. Test an uninterrupted route, missing relay, two lines competing for capacity, and a real infeasible case. Stop before chronological scheduling."  
Done when: a supply plan includes physical construction and freight dependencies, resource costs and build duration, and no army is allowed to depart on an incomplete necessary corridor without ration protection.

**P06 — Shared time and chronological movement (step 6 foundation; larger, split if necessary).**  
Copy/paste: "Complete roadmap P06. Introduce a single deterministic campaign chronology for concurrently ordered formations. Define movement start/arrival times, tie ordering for simultaneous movements, build/freight completion events and monthly upkeep boundaries. Preserve exact save replay, movement/food limits and existing calendar semantics or document a deliberate migration. Use an event-driven approach where practical; do not add a second competing authoritative simulator. Test crossing/parallel routes, same-time events, construction and month boundaries. Keep manual/old-save compatibility and record benchmark. Stop before UI and forecast integration."  
Done when: two armies progress on the same global calendar rather than sequentially completing whole-month marches; repeat execution gives the same history and respects physical limits. This is a dependency for correct spotting and arrival dates.

**P07 — Unified exact arrival forecast (step 5 and integration with step 6).**  
Copy/paste: "Complete roadmap P07. Integrate P04–P06 and reserve mobilisation into one authoritative non-mutating movement forecast, reporting departure, construction, freight, elapsed time, destination arrival and uncertainties. Calculate overlaps using the real chronological schedule, not added durations. Test arbitrary map hexes, Western and Eastern Mordor to Mount Doom, and Harad to Umbar in a lawful approved scenario. Preserve complete-resource and arrival-vs-sustain distinctions. On confirmation execute only the approved plan, and ensure predicted and actual results match under unchanged assumptions. Stop before player-loop automation."  
Done when: the same validated engine processes preview and execution, with meaningful time precision, clear alternative options, and no unverified arrival promise.

**P08 — One approval and run to meaningful event (step 6, M2 gate).**  
Copy/paste: "Complete roadmap P08. Simplify Campaign command so an army/faction/coalition can receive an arbitrary-hex destination, see the complete supply-aware forecast, confirm once, and run the shared calendar until an arrival, actual hostile contact, explicit decision or genuine blocker. Execute concurrent standing orders without forcing manual monthly logistics confirmations, keep advanced review/Undo/save controls, and make interrupted execution intelligible. Test both Mordor armies, Harad after agreed mobilisation and lawful access, another distant route, resource conservation, cancellation and import/replay, profile real offline browser performance; publish M2 only if the full movement gate passes. Stop before reconnaissance."  
Done when: the player can make and execute meaningful movement orders without manual depot building or routine month approvals. If no lawful feasible plan exists, describe the exact reason and plausible next strategic decision, not a dead-end technical message. Forecast and actual arrival must agree within the explicitly reported granularity for unchanged conditions.

### M3 — Discovery and encounters (P09–P12)

**P09 — Recover detection/encounter design (steps 7–9; design only).**  
Copy/paste: "Complete roadmap P09. Recover the original Last Alliance reconnaissance rules and exact stance/awareness encounter matrix from project sources. Reconcile existing LB/WotR/SBG selection thresholds with encounter classifications; identify the undecided spotting roll/range, terrain, size, screens, unilateral awareness, pursuit/evasion and optional skirmish rules. Propose a compact deterministic/replayable event model with a referee-facing contract and tests. Do not invent replacement matrix cells or thresholds. Obtain approval only for genuinely unresolved mechanics. Stop before implementation."  
Done when: the exact matrix and intelligence-level rules are transcribed with provenance, conflicts and decisions identified, and a minimal approved detection/interception policy exists. Earlier notes identify Rumour, Contact, Identified, Observed; pitched battle/deep envelopment→LB, rearguard/envelopment/ambush→WotR, meeting/rearguard envelopment→SBG, skirmish→Battle Companies (confirm how the optional category should work). These are recovered summaries, not substitute matrix cells.

**P10 — Strategic spotting and intelligence (step 7).**  
Copy/paste: "Complete roadmap P10. Implement the approved spotting and reconnaissance mechanics on P06's chronological events, using applicable range, terrain, army size, stance and screening rules. Record who detects whom, asymmetric awareness, intelligence levels and last-known information; avoid player information leakage. Make detections deterministic or journal recorded, respect Referee visibility, and test no detection, mutual detection, unilateral detection, adjacent/crossing routes, terrain and screens, including save/replay. Stop before interception policy."  
Done when: spotting can occur before same-hex contact and each faction's view accurately reflects what it knows.

**P11 — Interception, pursuit, evasion (step 8).**  
Copy/paste: "Complete roadmap P11. Link spotted formations to lawful chronological advance/interception, pursuit, screening, attempted evasion and refusal of battle under P09 rules. Freeze campaign at meaningful player choices, handle crossing routes and simultaneous interaction without duplicate encounters or extra movement after a stop, and debit actual time and food. Test mutual and unilateral detection, successful/failed evasion, encounter avoidance, and multi-army interception. Stop before matrix classification."  
Done when: detected enemies do not necessarily fight, engagements reflect actual events and stances, and time/positions/history remain consistent.

**P12 — Encounter matrix integration (step 9, M3 gate).**  
Copy/paste: "Complete roadmap P12. Integrate the exact approved stance/awareness matrix and system-selection policy recovered in P09 with P10–P11 outcomes. Generate a single explainable encounter classification, recommended LB/WotR/SBG ruleset or agreed skirmish variant, and preserve override with recorded rationale. Test every matrix cell, role reversal, conflicting criteria, unequal armies and unresolved cases in chronological browser play. Publish M3 only after the detection-to-encounter gate passes. Stop before battle-packet automation."  
Done when: a strategically generated encounter has the correct matrix result, with no need to manually infer the encounter type. Any unresolved category is explicit, not guessed.

### M4 — Battle setup and return to campaign (P13–P15)

**P13 — Automated encounter participants and briefing (steps 10–11).**  
Copy/paste: "Complete roadmap P13. From a generated encounter create an authoritative battle manifest including participating armies, available commanders, troops, equipment, readiness/fatigue/supply, reserves, nearby allied reinforcements and arrival times, garrison, location and relevant terrain, deployment/awareness, scenario objectives and recommended system. Keep the physical source lots and nonparticipants distinct; do not auto-involve every army merely nearby. Reserve the validated participants and generate a readable printable/exportable setup brief with review of exceptions. Reuse the existing Battle Desk and test actual plus synthetic multi-army encounters. Stop before cross-system pricing/scale completion."  
Done when: the player can inspect the two opposing forces and battle context without hand-selecting every troop lot.

**P14 — LB, WotR and SBG force handoff (step 12).**  
Copy/paste: "Complete roadmap P14. Consolidate validated automatic external tabletop roster conversion for LB, WotR and SBG using our existing mappings, legal role/formation constraints, source-price tables and explicitly agreed edition/scale. Keep physical personnel, commanders, mounts, hardware and residuals reconciled; expose unpriced/unmapped items and avoid silently inventing profiles, prices or copying proprietary materials. Confirm which WotR edition and source rules to use if unresolved. Generate editable/printable/exportable force sheets and test each system plus mixed/special packages, asymmetric and large armies. Stop before results integration."  
Done when: every representable participant is mapped at the chosen scale, discrepancies/residuals are clearly explained, and three externally usable setup packets can be produced from physical campaign manifests. No forced digital combat implementation.

**P15 — Battle results and campaign continuation (step 13, M4 gate).**  
Copy/paste: "Complete roadmap P15. Reuse and simplify the existing settlement pipeline so a player can record external battle results, physical casualties, survivors, captured/missing/recovering troops, retreat, field possession and documented consequences; preserve reserves and unassessed residuals rather than treating them as lost. Verify one settlement only, correct positions, exact roster and food conservation, and continuation of surviving formations' strategic orders. Test LB/WotR/SBG exchanges and save/replay, including cancellation and bad/duplicate results. Publish M4 after battle handoff-to-campaign gate passes. Stop before final acceptance."  
Done when: the player can prepare and play a battle externally, enter the result and resume the campaign with consistent physical troops and conditions.

### M5 — Final acceptance and consolidation (P16–P17)

**P16 — End-to-end scenario acceptance (step 14).**  
Copy/paste: "Complete roadmap P16. Execute the acceptance scenarios from the roadmap, using the actual approved opening/checkpoints where relevant and clearly identified disposable fixtures for specific edge cases. Record projected vs actual arrival, mobilisation and construction, chronological detections and engagements, matrix classifications, exported setup packets, imported results, final campaign state, replay/conservation and performance. Address failures narrowly; do not change input history or loosen physical rules to pass a test. Stop and report critical blockers rather than certifying an incomplete loop."  
Done when: all mandatory end-to-end cases below are reproduced with auditable outcomes. Any blocked strategic request must be explained with actual constraints; a successful legal campaign must run order-to-battle-to-continuation.

**P17 — Release, UX and performance consolidation (step 15, M5 gate).**  
Copy/paste: "Complete roadmap P17 after P16 passes. Simplify default player navigation to the core move/forecast/confirm/advance/spot/battle/result loop, retaining advanced controls. Profile and optimise save loading, event processing, route/supply forecast and roster handoff without rule changes. Verify real offline browser behavior, package provenance and all prior acceptance cases; create concise Quick Start and final verified offline release. Record the final status and remaining nonessential limitations. Stop."  
Done when: the core loop can be played offline without manual logistics bookkeeping or roster reconstruction, with no known critical regression and with a verified, versioned user download.

## 4. Mandatory acceptance scenarios and evidence

| Scenario | Pass criterion |
|---|---|
| Revised opening: full ordinary faction domestic readiness | All 30 home factions' full available ordinarily deployable rosters and compatible assets accounted for concurrently; legal movement and supply to/from opening-controlled POIs within their connected territory without new construction, adequate protected reserves and replenishment, no shared-edge double count. Explicit geographical or physical exceptions must be resolved or approved; no invented access. |
| Actual opening: both Mordor formations toward Mount Doom | Legal shared route/supply and construction forecast, execution equals forecast under unchanged assumptions, or demonstrated physical impossibility with meaningful alternatives; at least one genuine multi-formation supported operation passes. |
| Approved opening: Near/Far Harad to Umbar | Plausible mobilisation from actual source lots; food and lawful passage verified; physical supplier and crew orders rather than fabricated resources. |
| Approved opening: 18,000-person Haradrim expedition toward Minas Tirith location | Pelennor-inspired logistical benchmark, not a S.A. canonical event or a calibration target. Derive SP from approved unified economic outputs; forecast all necessary construction, protected stock and travel; verify actual march if legal, or report genuine blockers/alternatives. |
| Approved opening: specialist Dwarven economy | Demonstrate provisioning capacity is derived from unified economic value, not a local cereal-only veto; conservation, legal supply, storage and transport constraints remain. |
| Two opposing armies cross/approach | Chronological movement, correct asymmetric/mutual awareness, valid encounter or avoidance; no same-hex-only assumption. |
| One army discovers unaware enemy | Correct intelligence and encounter matrix classification, not perfect information for both. |
| Successful and unsuccessful evasion/interception | Valid outcome, positions/time/food and no duplicate or unavoidable arbitrary contact. |
| Three or more armies converge | Correct participant/reserve and reinforcement assignment. |
| LB, WotR and SBG tabletop handoffs | Correct represented physical force, source/scale disclosure, playable setup sheet; unsupported assets flagged. |
| Battle results and renewed movement | Settlement once, actual conserved survivors/fates, save/replay, resumed valid movement. |
| Cancel or modify forecast, save/reopen | Original committed bytes remain intact, validated portable save, deterministic result under unchanged orders. |
| Performance and offline user test | Usable main workflow in the extracted release, no need for external service, no recurring lengthy planner calls for the same unchanged state; report measured wall times rather than fabricated speed guarantees. |

## 5. Progress register

Update this when each prompt is completed. Status options: NOT STARTED, IN PROGRESS, BLOCKED (include explicit required decision), COMPLETE (include test result), or GATE FAILED. A blocked status is not a completed milestone.

| Prompt | Status | Evidence / next action |
|---|---|---|
| P01 | COMPLETE — numerical design candidate / decision-ready | [Completed reconciled dataset and policy](runs/p01r/reconciled/README.md), [source cohorts](runs/p01r/reconciled/source-groups.csv), [actors](runs/p01r/reconciled/actor-accounts.csv), [depots](runs/p01r/reconciled/depot-allocation.csv), [summary](runs/p01r/reconciled/summary.json). All seven demographic checklist items reconciled at working-scenario scope, deterministic/conservation tests passed; explicit uncertainties preserved; existing roster unchanged. 2.25%, proportional population/value scaling, GVE/SP and domestic full-roster network criterion approved; old stock/capacity candidate superseded. See [opening-network decision](runs/p01r/reconciled/opening-network-decision.md). |
| P02 | NOT STARTED — design approved | [Opening-network decision](runs/p01r/reconciled/opening-network-decision.md) supersedes old stock assumptions. Implement approved economic inputs and derive initial domestic network; no historical roster edits or automatic diplomatic rights. Numerical network calculation and implementation remain outstanding. |
| P03 | NOT STARTED | M1 gate. |
| P04 | NOT STARTED | Requires M1. |
| P05 | NOT STARTED | Requires P04. |
| P06 | NOT STARTED | Requires P05; chronological foundation. |
| P07 | NOT STARTED | Requires P06. |
| P08 | NOT STARTED | M2 gate. |
| P09 | NOT STARTED | Requires M2; recover exact source matrix. |
| P10 | NOT STARTED | Requires P09 approval. |
| P11 | NOT STARTED | Requires P10. |
| P12 | NOT STARTED | M3 gate. |
| P13 | NOT STARTED | Requires M3. |
| P14 | NOT STARTED | Requires P13; system edition/scale decisions. |
| P15 | NOT STARTED | M4 gate. |
| P16 | NOT STARTED | Requires M4. |
| P17 | NOT STARTED | M5 final release gate. |

**Current instruction for next project chat:** P01 demographic/economic working-candidate reconciliation complete. Read [completed P01 report](runs/p01r/reconciled/README.md) and exact accounts; read [the approved domestic opening network decision](runs/p01r/reconciled/opening-network-decision.md). P02 can implement these approved principles on the owner's next instruction; no legacy opening-stock multipliers. Do not repeat historical research or revert to cereal-only provisioning; 2.25% direct rate is already approved. No engine changes made by the design update.
