# EVS v0.51a — common battle conversion, casualties and recovery (2026-12-12)

## Scope and source
Owner requests Step 4 completion. Functional alpha for computer-assisted campaigns with manual SBG/WotR play and manual or automated LB play. Battle-scoped conservation and results, not the persistent faction ledger (Step 5), hex movement (Step 6), or polished campaign UI (Step 7). Inputs are the owner-accepted v47a reconstruction, v50a tactical manifest and prior v46a/v46b source-linked WotR/SBG valuations, including independent assets. The individual books and historical primary accounts were not independently re-audited this session; the existing edition-specific source references and proxy decisions are retained.

## Common physical membership
battle_components.cjs creates exact, disjoint physical components from an active ordinary commitment plus an adapted scenario. Links every ordinary counter to faction/profile/quality membership, source special assets to their existing IDs, crew and mounts separately, and named generals to their hero source. An embedded spellcaster or other specialist is explicitly split out of its ordinary host count, never additive. Companion crew must come from matching source pools. Native escorted Mûmak packages require exact detached Average LI from already committed reserves; chariot draft teams require separately identified external scenario stock with evidence, not invented cavalry horses. All ordinary mounted riders have separate mount components; declared v50a mount allocations must match exact host/faction counts. Conditional assets require v50a explicit commitment. Unrepresented commitments retain identity, not presumed casualties or field participation.

Other-system handoffs are separate scopes; grouping, broodling parent encounters and explicit detached ordinary participants are supported. Main-battle counters cannot fight the same stock again in a secondary handoff. A handoff must be recorded or explicitly cancelled before finalization. Direct buildTabletop supports small WotR or SBG encounters without an LB minimum, including ordinary troops vs independent creatures. No campaign-wide stock reservation is implied by these local builders.

## Cross-system rosters
tabletop_roster.cjs reads the established valuation CSVs, exposes reference choices by physical component, packs selected SBG models/equipment and WotR whole companies/items into a conserved roster with exact member quantities. 8-foot and 2-mounted company examples, retained remainders, individual rider and mount linkage, multipart Mûmak, catapult and companion crew packages tested. WotR engine/vehicle packages require matching existing crew and Troll/draft companions where relevant. SBG engine packages use source physical dimensions; non-fighting support can remain separate. SBG Mûmak price includes one commander, 12 passengers separately priced from the same 13-person crew, not a second commander. WotR points are base-only, not command or host premiums. Caller explicitly chooses ordinary role/equipment reference because quality-by-role allocation is not known; known embedded roles must match SBG role. Unpriced/unsupported cases use documented manual per-item physical recipes rather than invented profiles. No claim of automated legal warbands/formation/Battlehost packing, complete points with upgrades or automated WotR/SBG rules. Reference rows are existing valuation analogues, not new printed-rule claims.

## Common fate settlement
battle_fates.cjs accepts an exact terminal LB save/journal (replayed and checked against scenario config), or manual SBG/WotR roster + removals + individual component assessments. Field possession separate from VP; explicit withdrawal, rout, surrender and destination metadata; unresolved LB field can be adjudicated with reason, not silently forced. Removed company or model is not a death count. All counts conserved. Manual assessment may leave any remainder unassessed; only explicit fates or explicitly accepted estimates posted. Native killed linked hero recorded as bodily death; native lost remains unresolved; Sauron's bodily fate requires manual adjudication rather than assuming permanent death. No automatic loss of riders from lost mounts, crews from lost equipment, creatures from spent hosts, or named characters from their parent counter. Captured status does not transfer ownership automatically. Physical domains:
- Personnel/creatures: ready, regrouping, wounded, captured, missing, disabled, dead, unassessed.
- Hardware: ready, damaged, captured, missing, destroyed, unassessed.
- Nonfield: ready/unassessed; no inferred fighting fate.

Estimates are separate from actual assessments. Three opt-in illustrative low/medium/high LB play presets derive from pre-existing O.policies, interpreting the first component explicitly as dead (not disability) and placing nonfresh surviving ordinary personnel into regrouping. These are discretionary assumptions, not measured rates; embedded ordinary personnel use their host's ordinary status, while special independent stocks, escorts, crew, heroes, mounts and reserves require separate assessment. Round once per side/status, distribute exact quantities back by source component. Fatality-only policy can use externally supplied rates and explicit side-specific pursuit assumptions; all other fates remain unassessed. No universal fantasy casualty coefficient or wound-to-death ratio adopted.

## Recovery
Immutable dated transfers and optional explicit scheduled healing, regrouping, repair. Wounded -> regrouping -> ready; released/recovered living captives/missing pass through regrouping; damaged hardware repairs to ready. Dead/destroyed terminal. Plans reserve the source cohort, can be cancelled before due, and cannot be double spent or backdated. Advance executes only due plans; no automatic healing from passage of time without a plan. Recovery durations are caller assumptions/adjudications, no invented universal days-to-recovery table. Separate rider/mount and special package readiness: source-matched crew and companion bounds; exact paired readiness only after explicit muster, invalidated by subsequent component changes. Output is EVS-settlement-v1 with exact stock/component counts, scope outcomes, events, plans and package readiness; apply exactly once and enforce current availability in Step 5, not here.

## Refreshed historical fatality diagnostics
160 new self-play runs (five existing source fixtures, 16 seeds per balanced and aggressive policy, native v50a), 159 resolved, one unresolved, zero execution errors. All nominal headcounts conserved. Earlier v47h observations retained with scope limitations. Conditional fitting on matching historical field winner, Delium and Nemea only; Marathon, First Mantinea and Second Coronea held out. Two training battles/four observations cannot identify five terminal-status fatality rates. Same old regularization, grid and subjective shattered/spent ratio constraint; no new historical source review.
| Status | Balanced fit | Aggressive fit |
|---|---:|---:|
| Fresh | 0% | 0% |
| Spent | 1% | 1% |
| Withdrawn | 0.5% | 0.5% |
| Routed | 12% | 14% |
| Shattered | 20% | 14% |
Balanced near-fit grid (not statistical interval): spent 0.5–2%, withdrawn 0–1%, routed 6–16%, shattered 14–30%; aggressive routed 6–14%, shattered 14–24%. Both models underpredict high-loss Marathon side and overpredict atypical low-loss Coronea side. No universal coefficient adopted; the earlier fit is stale for current AI, refreshed fits are conditional research only. See raw v51a_fatality_balanced.json and v51a_fatality_aggressive.json. Casualties of monsters, mounts, named beings and hardware not calibrated by these historical infantry/cavalry cases.

## Verification
646 representative checks passed in constituent JavaScript runtime batches: 585 prior native/AI/fantasy checks rerun, 54 new battle component/roster/fate/recovery checks, 7 new CLI dispatch checks with injected dependencies. Cannae published replay 59/44 unchanged. Direct adapted LB terminal journal, explicit estimate acceptance, conserved stock, invalid report/double settlement rejection, linked specialist, independent companion fates, date/muster restrictions, source-backed SBG/WotR company and multipart conversions, separate handoffs, invalid one-sided results and physical dimensions tested. Synthetic adapted example includes 3,356 personnel, 136 creatures/mounts, 10 hardware items; no historical commitment or outcome asserted. Synthetic SBG example 124 vs 30 reference points. Separate 160 historical diagnostics, not part of check total. No CI or actual local Node terminal run asserted, consolidated runner provided.

## File-oriented workflow
From repo root:
```sh
node evs/lb/battle_cli.cjs stocks
node evs/lb/battle_cli.cjs special
node evs/lb/battle_cli.cjs allocate request.json > allocation.json
node evs/lb/battle_cli.cjs build request.json > manifest.json
node evs/lb/battle_cli.cjs choices manifest.json main > choices.json
node evs/lb/battle_cli.cjs pack manifest.json main plan.json > roster.json
node evs/lb/battle_cli.cjs start manifest.json > state.json
node evs/lb/battle_cli.cjs apply state.json event.json roster.json > after.json
node evs/lb/battle_cli.cjs export finalized.json > settlement.json
node evs/lb/verify_v51a.cjs
node evs/lb/refresh_fatality_samples.cjs balanced 16
```
For direct SBG/WotR request: {system,id,day,location,ordinary:[{stockId,quantity,side,mountReadinessConfirmed?}],specialCommitments?,specialAllocations?,options?}. For LB request: {system:"LB",assumption,reservation:{id,day,location,reason,commitments},scale:{M,rounding?,maxDistortion?},config,specialRequest?,options?}. Allocate before placing counters; native config IDs must match allocation; specialRequest uses v50a manifest schema. To start LB play use the exact manifest.config with tactical_cli and save terminal transcript. Use apply with event.kind "LB-result" and transcript file, or "tabletop-result" and roster file. All event kinds require unique id, day, reason; see test fixtures and battle_cli source for schemas. Reserve assessment, finalize, transfer, schedule, cancel-plan, advance, muster and cancelled-scope use same apply command without extra artifact. Use new output file per event, not shell redirection over input. Estimates optional: policy low/medium/high or fatality-policy diagnostic.json; attach generated estimatePolicy and acceptEstimatedFates:true to LB result when explicitly choosing it. No automatic posting or running campaigns.

## Gate and remaining work
Step 4 functional alpha gate met: common physical representation, source-backed selected tabletop packing, native LB replay and manual tabletop result ingestion, separate fates, recovery and export. Not certified balance or full automated legal list builder. Some source profile/equipment choices and role-to-quality splits need manual adjudication; support/unsupported cases may be unpriced; no universal loss/recovery table. Full persistent multi-battle stock availability, global role ceilings, exact package musters, capture custody/ownership and application of settlement once belong to Step 5. No live campaign state, source inventory, main or frozen baseline changes. All commits [skip ci]; no CI manually invoked.
