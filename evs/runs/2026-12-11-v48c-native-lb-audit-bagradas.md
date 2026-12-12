# LB v0.48c — deployment/generalship, morale and Bagradas (2026-12-11)

Scope: native LB only. All commits request [skip ci]. No inventory, strategy, fantasy balance, adopted casualty rates or main/frozen baseline changes.
## Source review and corrections
Revisited owner-supplied Lost Battles, Appendix 1, printed pp230–243, including §§3.3–3.4,4.2–4.4,6.1–6.9,7.1–7.4,8.2–8.9,9.2,9.5,10.1. Native light infantry no longer receive non-infantry rough terrain penalty (§6.5); lead HI still penalized unless own fortified camp, non-infantry remain penalized. Morale removals preserve surviving lead (§6.4,7.3); prior reselection on any removal could change a surviving lead. Hoplite advance restriction evaluates adjacency to enemy HI in origin zone after combat, prior to advance (§9.2); this is an explicit interpretation, not evidence from an independent Sabin replay. Pilot preselection aligned. Earlier v48b sequential and movement changes consolidated.
## New representative tests
39 deployment/generalship checks: both sides and all initial rear entry zones, outward cavalry facings, unfortified camp free deployment, fortified camp costs, stop on friendly occupation, no enemy entry or midline crossing, surprise first-turn HI/EL double count and cumulative cap, discounted LI no turn, blocked reserve withdrawal, lost undeployed general, combined undeployed exemption, adjacent general choice, separate activation and attack exemptions, mandatory fully covered bonus, close shave and commander rally restrictions.
12 combat/morale checks: six terrain modifier examples, hoplite origin/destination adjacency and rollback, single LI shatter exception and two-LI cascade. Isolated LI morale fixture directly sets lead to exercise the rule branch; a legal rear-facing scenario remains a desirable improvement. 
## Historical holdout
Bagradas, 255 BC, Lost Battles pp174–177 and Fig29 (source PDF zero-based p257). M2, AL3, 400m zones, Carthage first, central key zones, camps outside board. Map transcription starts turn2 as prior scenarios; rotated flank cavalry symbols interpreted as outward facing. 25 Carthaginian and 18 Roman units, all deployed, three commanders. Carthage 10 AHI,2 ALI,6 AHC,2 ALC,5 AEL,AC Xanthippus,UC Hasdrubal = FV84. Rome 8 VLE,5 ALE,2 ALI,1 LLI,1 AHC,1 ALC,AC Regulus = FV72. Native unescorted elephant formation = 20 animals each, 100 total; no invented escort or crew. Source account gives 13,000 Roman foot and 1,000 horse; about 2,000 escape and 500 captured; inferred remaining deaths about 11,500. Report of 800 mercenary dead is not total Punic fatalities. No casualty fit attempted. This case tests more than hoplites, with elephants, legionaries, cavalry wings and deep reserves.
## Final historical trials
1120 runs, 40 seeds per policy (cautious/aggressive) and interface (legacy batch/sequential), 7 scenarios. Table = recorded historical victor wins / defeats / unresolved, 80 games per column.
| Battle | Batch | Sequential |
|---|---:|---:|
| Marathon | 70/7/3 | 72/6/2 |
| Delium | 53/21/6 | 40/31/9 |
| Nemea | 37/12/31 | 39/7/34 |
| 1st Mantinea | 55/9/16 | 53/9/18 |
| 2nd Coronea | 59/10/11 | 54/16/10 |
| Cynoscephalae | 16/10/54 | 14/8/58 |
| Bagradas | 19/6/55 | 25/6/49 |
Bagradas cautious batch 5/2/33, cautious sequential 6/2/32; aggressive batch 14/4/22, aggressive sequential 19/4/17. More unresolved than desired; no proof that tactical heuristic reproduces historical operations. All seven FV pairs reconcile. Same native source blobs in v48c_historical_trials.json and v48c_bagradas_trials.json. Earlier outputs remain versioned and must not be assumed current. Casualty calibration stale, no rates adopted. Neither policy certified historically valid. 
## Verification
188 representative checks: manual 31, audit 32, sequential 11, edge 6, movementMorale 6, deploymentGeneral 39, combatMorale 12, benchmark 51. Source-clause register: 43 checked, 14 partial, 3 summary cross-references. Checked means inspected and/or representative regression, not exhaustive certification. Consolidated execution completed 188 checks, 7 FV pairs and 1120 trials; subsequent save in same call exceeded tool-call count. Runner committed separately, six-scenario trials rerun and saved, Bagradas outputs saved separately, regression checks rerun and source hashes checked. No CI invoked or verified, no claim of local Node checkout execution. Reproduce with:
```sh
node evs/lb/verify_v48c.cjs 40
```
## Remaining
14 partial clauses: 1.2, 2.2, 2.3, 3.2, 4.2, 6.1, 6.3, 6.5, 6.8, 7.1, 7.3, 8.4, 9.2, 9.5. Main outstanding native rules work: complete sequential attack limit and helper edge cases, partial general bonus exemptions, forced lead combinations, general-only and simultaneous morale triggers, compound terrain, scenario validation, unusual scythed interactions. Legacy batch permits predeclared/shortened orders for diagnostic comparison; use sequential callback for manual rule-faithful play. Still need a practical player interface and direct Sabin gameplay replay, not merely outcome comparisons. Historical library seven cases; broader mixed-arms and cavalry scenarios and source replay next. Do not declare native compliance complete or proceed to definitive casualty/fantasy calibration yet.
