# Lost Battles research implementation
Sabin-first EVS manual-play alpha candidate, **not a complete or historically validated automated simulator**.

## Current: v54a manual campaign player alpha (2026-12-12)
[Player guide](PLAYER_GUIDE.md), [report](../runs/2026-12-12-v54a-manual-campaign-player.md), [verification](../reference/v54a_player_verification.json). Step 7 functional alpha met: numbered searchable/paged local terminal menus, faction/referee control, terrain/control map, physical roster and supply inspection, confirmed strategic orders, affordable route preview, actual local SBG/WotR/LB battle preparation, special tabletop packages, advanced structured source request editor, native guided LB tactical play with optional AI, tabletop outcome assessment, custody, one-time settlement, persistent campaign + active battle draft save/replay. 831 checks passed (787 prior rerun + 44 new). Synthetic interactive SBG save/resume and WotR-to-manual-LB/AI continuation tested. No historical opening claimed; no new gameplay coefficients. Local shared-screen terminal, not graphical/network multiplayer; advanced modes require schema familiarity, injected terminal IO tested, actual OS terminal not executed. Step 8 next: historical EVS opening and campaign playtest.

```sh
node evs/lb/play_campaign.cjs --demo
node evs/lb/play_campaign.cjs --resume my-save.json
node evs/lb/play_campaign.cjs --scenario options.json
node evs/lb/verify_v54a.cjs
```
Demo artificial. Node 18+; no package installation. No CI invoked.

## Previous: v53a custom strategic hex campaign alpha (2026-12-12)
[Report and file workflow](../runs/2026-12-12-v53a-strategic-hex-campaign.md), [verification](../reference/v53a_strategic_verification.json). Step 6 functional land-campaign alpha met: existing 12-mile hex and monthly-turn conventions, 20,616-cell terrain-screen import, explicit territory/settlement and access, exact physical lot locations, army groups/splits/merges, route and movement stops, local food/depot/freight conservation, finite reserve recruitment, attrition and dated recovery, basic sieges/surrender, local LB/WotR/SBG battle reservations and single-application settlement. 787 checks (709 prior rerun + 78 new); two-month synthetic siege sequence and WotR-to-LB strategic continuity. Terrain screen TA3019, no historical SA control/deployment adopted. Discretionary logistics defaults, abstract transport and finite existing recruitment, no naval or detailed civilian economy/siege assault simulation. Step 7 next: convenient manual faction/order/map/roster/save and battle workflow; Step 8 historical opening.

```sh
node evs/lb/strategic_cli.cjs demo --out campaign0.json
node evs/lb/strategic_cli.cjs view campaign0.json
node evs/lb/strategic_cli.cjs apply campaign0.json evs/reference/v53a_demo_march.json --out campaign1.json
node evs/lb/strategic_cli.cjs validate campaign1.json
node evs/lb/verify_v53a.cjs
```
Artificial demo only. CLI dispatch and replay checked; local Node/OS file writing not run in connector. No CI invoked.

## Previous: v52a persistent unified military roster (2026-12-12)
[Report and workflow](../runs/2026-12-12-v52a-unified-roster.md), [verification](../reference/v52a_unified_roster_verification.json). Step 5 functional alpha met: persistent source/profile/quality/role cohorts and separately conserved mounts, crew, heroes, creatures and hardware. 1,211 cohorts; 1,051,733 faction personnel, 120,329 faction animals, 485 engines and 1,174 chariots conserved; independent conditional/nonfield pools separate. Explicit baseline and activation, exact multi-battle ready-stock reservations, owner/custody and captured hardware appropriation, source-checked LB/WotR/SBG settlement replay, one-time posting, dated recovery and save replay. 709 checks (646 prior rerun + 63 new). Continuous synthetic SBG -> WotR -> LB test. One Dunlending musician profile alias corrected, no source quantity change. Provisional role-quality split, manual muster and source-compatible tabletop packing, not a legal army-list builder. No opening geography or deployment inferred. Step 6 next: hex geography, military groups, movement, supply, recruitment, sieges.

```sh
node evs/lb/unified_roster_cli.cjs init evs/reference/v52a_roster_demo_init.json --out campaign0.json
node evs/lb/unified_roster_cli.cjs inspect campaign0.json Lindon
node evs/lb/unified_roster_cli.cjs apply campaign0.json evs/reference/v52a_roster_demo_reserve.json --out campaign1.json
node evs/lb/unified_roster_cli.cjs manifest campaign1.json demo-sbg --out manifest.json
node evs/lb/verify_v52a.cjs
```
Demo explicitly artificial, not actual S.A. 1693 mobilisation. CLI uses exclusive output paths and replays input snapshots. See report for event schemas, tests for representative cases. No CI manually invoked.

## Previous: v51a common battle conversion, casualties and recovery (2026-12-12)
[Development report and use](../runs/2026-12-12-v51a-common-battle-fates.md), [verification](../reference/v51a_battle_fates_verification.json), [balanced fatality diagnostic](../reference/v51a_fatality_balanced.json), [aggressive diagnostic](../reference/v51a_fatality_aggressive.json). Step 4 functional alpha gate met: exact ordinary/special/crew/mount membership, source-backed selected SBG model and WotR company/item packing, terminal LB journal replay and manual tabletop results, disjoint physical fates, explicit optional estimates, dated recovery and matched-package muster, battle-local settlement export. 646 checks (585 rerun + 61 new), 160 historical self-play diagnostics, no errors; source Cannae 59/44 unchanged. No universal casualty/recovery rates adopted; no automated legal tabletop lists or campaign-wide availability claim. Step 5 must apply each settlement exactly once, conserve persistent physical stocks, track cross-battle readiness, global role/equipment membership and capture custody.

```sh
node evs/lb/battle_cli.cjs stocks
node evs/lb/battle_cli.cjs special
node evs/lb/battle_cli.cjs build request.json > manifest.json
node evs/lb/battle_cli.cjs choices manifest.json main
node evs/lb/battle_cli.cjs start manifest.json > state.json
node evs/lb/verify_v51a.cjs
```
See the report and battle_fates_tests.cjs for exact input/packing/event schemas. No CI invoked.

## Previous: v50a Middle-earth tactical adaptation alpha (2026-12-12)
[Development report and policy](../runs/2026-12-12-v50a-middle-earth-tactical-adaptations.md), [catalog](../reference/v50a_tactical_catalog.json), [verification](../reference/v50a_tactical_verification.json), [benchmark](../reference/v50a_tactical_benchmark.json). Step 3 functional alpha gate met: all v47a special categories have explicit native analogue, bounded pre-roll support, local SBG/WotR encounter/siege handoff or nonfield route. 693 classified records (including derived crew pools; not new inventory), 585 representative checks and 48 synthetic games with no execution errors. Coefficients provisional, not lore or empirical balance calibration. No independent flight, detailed spells/duels or siege engine simulator; handoffs not full generated tabletop rosters. Source stock/crew conservation within battle, persistent availability and exact ordinary host/escort membership verification deferred to Steps 4/5. Adapted terminal fates separately unassessed; old human casualty bridge rejects adapted battles. Native core/board unchanged; opt-in hooks preserve native behavior.
```sh
node evs/lb/tactical_cli.cjs evs/reference/v50a_tactical_demo.json --ai 1
node evs/lb/verify_v50a.cjs
node evs/lb/evs_tactical_benchmark.cjs
```
Demo artificial, not an EVS historical deployment. Adapted save/scenario automatically selects the special engine. Support prompt: eligible quoted ID or null before dice. Prepare a custom scenario with `node evs/lb/evs_tactical_manifest.cjs input.json > adapted.json`; see `evs_tactical_fixtures.cjs` for inputs. Next Step 4, casualties, recovery and cross-system conversion, then unified campaign roster.

## Previous: v49a native tactical AI first playable release (2026-12-12)
[Development report](../runs/2026-12-12-v49a-tactical-ai.md), [verification](../reference/v49a_ai_verification.json). Step 2 functional gate met: deterministic bounded manoeuvre planning, expected combat, commander/initiative/withdrawal policies, independently controlled human/AI sides, journaled console play. 512 checks; 64 paired games against old aggressive diagnostic: 36 field wins, 17 losses, 11 unresolved, no errors; 24 self-play and eight legacy smoke games, no errors. No human-level/optimal strength or historical validation claim. Native rules unchanged; Step 3 fantasy adaptations next.

```sh
node evs/lb/tactical_cli.cjs --fixture "Cannae" --ai 1 --style balanced
node evs/lb/verify_v49a.cjs
node evs/lb/tactical_ai_benchmark.cjs all
```
Press Enter or use {"kind":"auto"} to execute AI turns, with human defense prompts as needed. --ai 0, 1, both, none; --style balanced, aggressive, cautious, withdraw. --resume game.json plus controller options; saved decisions replay exactly, future seeded RNG position not persisted. --cannae starts at turn 1. See report for limitations.

## Previous: v48g native manual-play alpha gate (2026-12-12)
[Direct Appendix 1 audit](../runs/2026-12-12-v48g-appendix-native-alpha.md), [rule register](../reference/v48g_native_rule_audit.json), [verification](../reference/v48g_verification.json). The full 345-page owner PDF was accessed directly; earlier preview truncation is no longer a blocker. All 57 substantive native clauses now have representative verification (491 checks, eight fixture rosters, 20 corrected Cynoscephalae diagnostic games). Explicit rules interpretations and legacy diagnostic limitations remain in the report. Run `node evs/lb/verify_v48g.cjs`. Native nominal ratios available in `native_troop_ratio.cjs`. Key/camp consistency now validated; Cynoscephalae key corrected to 7. Prior results for that fixture stale. Manual-first Step 1 gate met, proceed to bounded diagnostic AI work (Step 2), not competitive opponent development.

## Previous follow-up: v48f (2026-12-12)
[Complete published Cannae worked example](../runs/2026-12-12-v48f-cannae-complete-worked-example.md), [replay evidence](../reference/v48f_cannae_source_replay.json). Corrected Spanish cavalry transcription; extended source replay through the published end of turn four. Interim VP exactly 59/44. 60 replay checks, 55 activations, 46 attacks; 280 checks passed in two JS batches. Unpublished rolls and choices reconstructed, not predicted. No terminal battle or historical validation claim. The earlier preview stopped at printed p119; this access issue is resolved in v48g. No native engine or AI change. Reproduce with `node evs/lb/verify_v48e.cjs` and `node evs/lb/cannae_source_replay.cjs`.

## Previous follow-up: v48e (2026-12-12)
[Scenario state isolation report](../runs/2026-12-12-v48e-scenario-state-isolation.md). Fixed four scenario metadata arrays aliasing caller input; 257 representative checks passed, including all 253 v48d checks and four new isolation/replay regressions. Run `node evs/lb/verify_v48e.cjs`. At v48e the 11 partial clauses remained open; superseded by v48g. No historical batch rerun or CI claim. Manual-first release scope in [EVS continuity](../START_HERE.md); competitive AI deferred.

- `native_core.cjs`: rules primitives and restricted five-lane sandbox.
- `native_board.cjs`: movement and activation validation, general helpers.
- `native_game.cjs`: manual free-manoeuvre board, all native subtypes including scythed chariots, generalship, sequential attack callback and state rollback. Legacy predeclared attack interface remains diagnostic.
- `historical_fixtures.cjs`, `historical_holdouts.cjs`: source-map transcriptions of Marathon, Delium, Nemea, First Mantinea and Second Coronea, start turn 2.
- `historical_mixed_arms.cjs`: Cynoscephalae source-map fixture, surprised armies and undeployed reserves.
- `historical_elephants.cjs`, `bagradas_trials.cjs`: Bagradas source-map holdout, elephants, legionaries and cavalry; native FV84/72.
- `historical_pilot.cjs`: greedy diagnostic full-board policy, optional sequential attacker heuristic, conservative postcombat advance, reinforcement and exploratory withdrawal policies (default off); not historical tactics.
- `campaign_outcome.cjs`: possession/withdrawals/general losses, exact counter membership, explicit uncalibrated casualty rates. Never updates campaign state.
- `benchmark.cjs`, `manual_tests.cjs`, `verify_v47f.cjs`: reproducible checks and diagnostics.
- `historical_casualty_resample.cjs`, `historical_casualty_calibration.cjs`: conditional historical terminal-state sampling and preliminary fatality fit, with three held-out cases. Not approved campaign rates.
- `historical_fatality_bridge.cjs`: exact profile-level fatality-only research estimates; survivor medical/capture status unresolved. Departure cause and local retreat context now recorded separately from native LB terminal status.
- `tactical_casualty_sensitivity.cjs`, `casualty_uncertainty_diagnostics.cjs`: fixed-rate tactical comparison, separate calibration sensitivity.
- `campaign_availability.cjs`, `availability_tests.cjs`: exclusive profile-level readiness/medical/capture states and explicitly adjudicated dated return-to-duty events; no automatic recovery or campaign mutation.
- `withdrawal_exposure_diagnostics.cjs`, `departure_casualty_sensitivity.cjs`: mixed-arms and deliberate withdrawal experiments, recorded hits vs all-out and cause-aware rate sensitivity, no pursuit surcharge.
- `campaign_muster.cjs`: disjoint reported/adjudicated counts and explicit batch medical/muster events, date passage without healing.
- `special_asset_scale.cjs`, `special_asset_extensions.cjs`: Mûmak/chariot scale and source packet conservation, counterfactual escorts, separate crew and asset readiness; other giant/beast scales hypothetical.
- `special_native_trials.cjs`, `verify_v47k.cjs`: equal-FV native analogue diagnostics and reproducible verification.
- `experimental_creature_allocation.cjs`, `experimental_support.cjs`, `experimental_creature_trials.cjs`: explicit giant/beast source pools, independent counters and opt-in bounded support tests.
- `experimental_selective_support.cjs`, `experimental_defensive_support.cjs`: optimistic post-roll alternative timing tests; neither adopted.
- `campaign_commitment.cjs`, `campaign_battle_bridge.cjs`: ordinary manpower reservation, exact profile-level allocation and explicit postbattle military availability settlement; research state only.
- `mighty_empires_reference.cjs`: native abstract campaign phases, forage and baggage comparator; EVS strategic scale unresolved.
- `native_audit_tests.cjs`, `sequential_tests.cjs`, `edge_tests_v48b.cjs`, `movement_morale_tests.cjs`, `deployment_general_tests.cjs`, `combat_morale_tests.cjs`: source-clause representative tests.
- `verify_v48c.cjs`: previous consolidated runner, 188 checks, seven historical FV pairs, 1120 diagnostic simulations at 40 seeds/policy/interface.
- `cannae_source_replay.cjs`, `historical_cannae.cjs`: complete published four-turn source replay as of v48f, separate fixed turn-2 scenario.
- `manual_session.cjs`, `manual_cli.cjs`: transactional manual play, explicit combat decisions, JSON console, saved transcript/replay.
- `setup_morale_tests.cjs`, `manual_session_tests.cjs`, `manual_cli_tests.cjs`, `verify_v48d.cjs`: original v48d consolidated regression runner (now dynamically includes extended replay; see v48f).
```sh
node evs/lb/verify_v48d.cjs
node evs/lb/cannae_source_replay.cjs
node evs/lb/manual_cli.cjs --cannae
node evs/lb/manual_cli.cjs --replay evs/reference/v48d_manual_session_example.json
node evs/lb/verify_v48c.cjs 40
node evs/lb/benchmark.cjs 200
node evs/lb/manual_tests.cjs
node evs/lb/verify_v47f.cjs 12
node evs/lb/historical_casualty_resample.cjs 40 > /tmp/historical-samples.json
node evs/lb/historical_casualty_calibration.cjs
node evs/lb/availability_tests.cjs
node evs/lb/tactical_casualty_sensitivity.cjs
node evs/lb/casualty_uncertainty_diagnostics.cjs
node evs/lb/withdrawal_exposure_diagnostics.cjs 20
node evs/lb/departure_casualty_sensitivity.cjs
node evs/lb/special_asset_scale.cjs
node evs/lb/special_native_trials.cjs 20
node evs/lb/verify_v47k.cjs
node evs/lb/experimental_creature_trials.cjs 20
```
Latest [v48d direct Cannae replay and manual play](../runs/2026-12-11-v48d-cannae-replay-manual-play.md), [current compliance register](../reference/v48d_native_rule_audit.json), [verification](../reference/v48d_verification.json), [direct replay](../reference/v48d_cannae_source_replay.json), [Cannae trials](../reference/v48d_cannae_trials.json), [rechecks A](../reference/v48d_historical_recheck_a.json), [B](../reference/v48d_historical_recheck_b.json), [C](../reference/v48d_historical_recheck_c.json). Earlier [v48c native audit and Bagradas](../runs/2026-12-11-v48c-native-lb-audit-bagradas.md), [v48c compliance register](../reference/v48c_native_rule_audit.json), [verification](../reference/v48c_verification.json), [six-scenario trials](../reference/v48c_historical_trials.json), [Bagradas trials](../reference/v48c_bagradas_trials.json). Earlier [v48a audit](../reference/v48a_native_rule_audit.json), [v48b comparisons](../reference/v48b_sequential_historical_trials.json). Earlier [v47m campaign commitment, support alternatives and strategic reference](../runs/2026-12-11-v47m-campaign-commitment-support-strategy.md), [campaign battle fixture](../reference/v47m_campaign_battle_fixture.json), [selective support](../reference/v47m_selective_support.json), [defensive support](../reference/v47m_defensive_support.json). Earlier [v47l creature experiments](../reference/v47l_creature_trials.json). Earlier [v47k special asset scaling and native trials](../runs/2026-12-11-v47k-lb-special-asset-native-trials.md), [verification](../reference/v47k_verification.json). Earlier [v47j mixed arms, withdrawal and muster](../runs/2026-12-11-v47j-lb-mixed-arms-withdrawal-muster.md), [diagnostics](../reference/v47j_withdrawal_exposure_diagnostics.json), [muster fixture](../reference/v47j_muster_fixture.json). Earlier [v47i tactical uncertainty and availability](../runs/2026-12-11-v47i-lb-tactical-uncertainty-availability.md), [verification](../reference/v47i_verification.json). Earlier [v47h historical fatality calibration](../runs/2026-12-11-v47h-lb-historical-casualty-calibration.md), [calibration data](../reference/v47h_lb_casualty_calibration.json), [historical samples](../reference/v47h_lb_historical_casualty_samples.json). Earlier [v47f checkpoint](../runs/2026-12-11-v47f-lb-generals-historical-campaign.md), [verification](../reference/v47f_lb_verification.json), [scale eligibility](../reference/v47f_lb_scale_eligibility.json). Earlier [v47e checkpoint](../runs/2026-12-11-v47e-lb-native-engine.md).
No fantasy changes enabled by default; experimental support requires opt-in. VP is diagnostic, not campaign adjudication. Pre-v48 casualty calibration and fantasy trials refer to earlier engine source; do not assume exact reproduction under current native rules. Do not use sandbox outcomes or uncalibrated casualty rates to update EVS inventories.
