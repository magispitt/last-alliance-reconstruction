# EVS v0.47i — tactical uncertainty and operational personnel availability (2026-12-11)
Research only. No changes to inventories, main/frozen branch, fantasy rules, or campaign casualties. Owner asks whether discrepancies are tactical vs calibration errors, and prioritizes fatalities or troops otherwise out of commission rather than automatically returning nondead casualties. Native VP remains diagnostic. 
## 1. Tactical sensitivity vs casualty fit
Added optional conservative postcombat advance to the existing historical pilot, default false. Same source-map fixtures, seeds, native mechanics, and v47h fixed fatality rates; no battle-specific tuning or pursuit mechanics. Only legal advances considered (conservative restriction for hoplites, capacity and general conflicts). 400 new runs (5 cases x 2 policies x 40 seeds), all completed; repeated and compared to saved results exactly. The original 400 runs also reproduced unchanged. Earlier state samples remain frozen.
Conditional on historical victor winning the field; survivor proportions differ across policies and conditionally selected seeds. Matched seed subset for both variants also saved. The values below are loser fatality estimates pooled over policies, not actual historical predictions:
| Case | Reported rate using nominal model manpower | Baseline historical wins / 80 | Baseline death estimate | Advance historical wins / 80 | Advance death estimate | Near-training-fit grid range, original tactics |
|---|---:|---:|---:|---:|---:|---:|
| Marathon | 34.13% | 69 | 7.82% | 52 | 9.63% | 6.85%–8.80% |
| Delium | 12.90% | 45 | 12.15% | 41 | 12.01% | 10.79%–13.98% |
| Nemea | 10.37% | 44 | 11.40% | 41 | 11.21% | 10.07%–12.75% |
| 1st Mantinea | 10.48% | 60 | 13.92% | 43 | 13.24% | 12.18%–15.65% |
| 2nd Coronea | 3.00% | 53 | 13.41% | 41 | 13.57% | 11.88%–15.06% |
The 447 near-training-fit parameter combinations come from the original regularized grid threshold, not confidence intervals. Both Marathon sides, both Mantinea sides and both Coronea sides lie outside the conditional model range. This does not prove that the casualty model alone is wrong, since the underlying tactical terminal shares, historical denominators, historical source claims and grid/prior are uncertain. However adjusting the original rates within this grid is insufficient; the advance variant does not fix the main discrepancies. Pooled refit of advance data retains 0/2/0.5/8/26% fresh/spent/withdrawn/routed/shattered; separate policy refits yield 22–34% shattered and 4–10% routed, evidence of tactic-dependent fit. Preserve v47h as research candidate, not calibrated universal table.
## 2. Pursuit clarification
Pursuit means a defeated formation leaves the field and enemies continue to attack/capture it before it reaches safety. v47h factor tests varied an assumed amount of extra loss for an identical terminal-state fixture; not a simulated pursuit or established rule. This work adds no automatic pursuit losses. Sabin's independent article The Face of Roman Battle (JRS 90, 2000, pp5–6) discusses both one-sided fighting and losses after breakdown as possible explanations, not mutually exclusive. Avoid assigning a pursuit multiplier simply because an army lost. Tactical advance on the board is distinct from off-board pursuit. 
## 3. Historical evidence on soldiers unable to serve
Evidence ledger: [historical availability evidence](../reference/v47i_historical_availability_evidence.json). Caesar BC 1.46 describes far more wounded than killed at Ilerda; this does not establish severe-injury rates. Polybius 18.27 at Cynoscephalae separately reports killed and captured; combined removal from active strength can be substantial. Sabin (2000) uses this case and others to contrast classical hoplite and later battles. Salazar (2013 abstract; Sternberg 2000 review of monograph) supports varying outcomes of wounds, survival, disability and complications; not a universal return-to-duty schedule. Historical source reports are uncertain and are not medical registries. No reliable wounded severity, delayed mortality, permanent disability, or recovery duration estimates established from these readings.
## 4. Operational availability
New campaign_availability.cjs accepts exact profile-level fatality-only forecast from v47h and creates a dated cohort ledger. Initial estimated deaths are distinguished from observed records; remaining people are unassessed, NOT presumed fit or injured. Each cohort has eight exclusive statuses: ready, regrouping, wounded, captured, missing, unassessed, disabled, dead. Permanent losses = dead + disabled; assessed unavailable = permanent plus wounded/captured/missing/regrouping; unassessed kept separate; not cleared for deployment includes both unavailable and unassessed. Reports by profile, faction and side. All personnel conserved, no actual inventory mutations. Named generals, special animal/crew packages and reserves remain separate. Ready means cleared within this ledger, not that mounts, equipment or campaign transport are necessarily available. 
Time alone never releases anybody. A dated event with reason explicitly transfers counts, e.g. wounded -> regrouping -> ready, captured -> regrouping upon release, wounded -> disabled or dead; no resurrection or direct wounded-to-ready. Duplicate events, backwards dates, invalid transitions and overdraw rejected; atomic immutable return. This is an accounting scaffold, not a biologically validated recovery model. At present assessment counts are adjudicated inputs, not generated by historical casualty rates. Unknown survivors cannot deploy until assessed, but this does not imply they are all actual casualties. No generic wounded return schedule adopted.
Synthetic 1,000-person fixture with 260 estimated fatalities, entirely invented assessment and later events:
| Day | Ready | Regrouping | Wounded | Captured | Missing | Permanently disabled | Dead | Unassessed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 | 0 | 0 | 0 | 260 | 740 |
| 1 | 300 | 150 | 150 | 70 | 50 | 20 | 260 | 0 |
| 30 | 400 | 145 | 60 | 50 | 35 | 40 | 270 | 0 |
| 60 | 500 | 45 | 60 | 50 | 35 | 40 | 270 | 0 |
The timepoints and counts are demonstration only, not recovery recommendations.
## 5. Reproduce
```sh
node evs/lb/manual_tests.cjs
node evs/lb/availability_tests.cjs
node evs/lb/tactical_casualty_sensitivity.cjs
node evs/lb/casualty_uncertainty_diagnostics.cjs
```
31 existing manual checks plus 15 additional verification checks passed in available JS runtime, including exact repeat of all 800 combined original/advance runs and grid/policy diagnostic reproduction. Not a CI or complete native rules audit. All session commits request [skip ci]. 
## 6. Next
Improve automated withdrawal and operational surrender/adjudication before adding a mechanically calibrated pursuit rule. Add actual mixed-arms historical fixtures (e.g. Cynoscephalae), casualty evidence with explicit prisoners and denominators, and additional tactical histories. Distinguish combat exhaustion from received hits in the event trace; use data to assess wounded/disabled/captured and recovery assumptions. Need independent evidence for recovery or explicitly stated gameplay defaults; do not pretend classical sources provide modern personnel medicine. Fantasy and strategic logistics still pending. 
