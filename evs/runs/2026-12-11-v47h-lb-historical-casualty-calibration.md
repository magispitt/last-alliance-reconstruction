# EVS v0.47h — historical fatality calibration (2026-12-11)

Research branch checkpoint. No actual EVS engagement, change to any faction's establishment, or campaign casualty posting. Owner prefers Sabin's historical method to WotR point balance, and historical justification to invented casualty rates. Retain native victory scoring for diagnostics, not campaign ownership. The established four small-faction scale flags remain; Central Anduin is particularly far below a nominal independent unit, but even it could contribute personnel to a compatible composite allied counter. No special unit forced into service to clear the minimum.

## 1. Evidence and limitations

Direct visual reinspection of the owner-supplied Lost Battles PDF, printed pp.46,48–50,52,55,58–59,65,72,95,101,104–105,114,116–117 and Figs.11,14. In particular:
- p49: all-out attack expenditure represents ammunition, exertion and combat effect; a spent state is not a fatality count.
- p59: combat destruction, morale flight, and voluntary movement off a board edge are different mechanisms. A spent voluntary exit has native status routed, and fresh morale flight may have status withdrawn. Sabin deliberately omitted detailed escape paths present in an earlier simulation, since his victory model does not require numerical casualty counts.
- p72: Sabin estimates shattered units probably suffered at least ten times the casualties of merely spent units; spent status also captures exhaustion and wounds. This is an approximate comparative statement, not a rate table, not specifically a death ratio, nor a demonstration that unlike-size units should suffer identical proportional losses.
- p95: Marathon's reported deaths and force size uncertainty.
- p105: Mantinea reported losses and historical tactical sequence.
- pp116–117: Coronea's relatively light losses, orderly Theban withdrawal and particularly uncertain reconstruction.

External evidence: Peter Krentz, "Casualties in Hoplite Battles," Greek, Roman and Byzantine Studies 26 (1985), pp13–20, especially pp18–19. Accessible author/article copy: https://www.academia.edu/5267755/Casualties_in_Hoplite_Battles ; alternative copy https://www.academia.edu/7693002/Casualties_in_Hoplite_Battles . Krentz's rough sample averages are about 5% dead for winners and 14% for losers, with typical ranges 3–10% and 10–20%; estimates, not modern audited data. His classical hoplite-v-hoplite comparison excludes Marathon. His sample includes the other cases here, so these summary statistics are contextual, not an independent validation dataset.
Primary source references: Herodotus 6.117 (https://en.mouseia.org/texts/herodotus/book-6); Thucydides 4.101 and 5.74 (Delium text https://en.mouseia.org/texts/thucydides/book-4); Diodorus 14.83–84 (Nemea and Coronea, reported by Sabin and Krentz; Nemea translation https://plato-scroll.netlify.app/s/diodorus-library-4/); Xenophon Hellenica 4.3.1,19; Plutarch Agesilaus 18. Death counts are rounded source claims, not certain truths. Nemea and Coronea rely on much later Diodorus. Delium has additional uncounted light troops and camp followers, and Marathon's recorded Athenian dead exclude Plataeans. Record scopes and both denominator choices; no false matching of historical and nominal populations. No defensible wound, permanent disability or prisoner fractions identified from this evidence.

## 2. Historical fixtures and samples

Added source-map transcriptions for First Mantinea (M1.5, AL4, 500m, Fig11, p105) and Second Coronea (M2.5, AL3, 500m, Fig14, p117). Four published roster compositions and FV checks match: Mantinea 51 vs 64; Coronea 51 vs 64. Sources give counter locations and classes; facing for cavalry, identical-unit guard assignment, and terrain-zone boundary transcription remain inferred where ambiguous. Start turn two, not a recreation of deployment decisions. Previous three historical fixtures unchanged.
All five scenarios ran through the existing diagnostic full-board player, 40 seeds per policy (cautious/aggressive), 400 runs total, all completed. No tactical code fitted to history; no postcombat pursuit or advances, deliberate withdrawal strategy, historical tactics script, independent commander relocation or brilliant reversal in automated policy. Samples include personnel-weighted terminal states, not simply counter counts. Conditional on the recorded historical winner occupying the field for comparing loss rates. Other results retained, not treated as missing data. This conditioning makes casualty analysis explicitly conditional, not predictive of all outcomes.
| Scenario | Role | Nominal people (side 0 / side 1) | Reported deaths | Conditional model expected deaths | All runs field 0 / 1 / unresolved |
|---|---|---:|---:|---:|---:|
| Marathon | out-of-domain stress test | 10000 / 18750 | 192 / 6400 | 401 / 1467 | 69 / 8 / 3 |
| Delium | calibration/leave-one-out | 9500 / 7750 | 500 / 1000 | 379 / 942 | 45 / 32 / 3 |
| Nemea | calibration/leave-one-out | 27000 / 21750 | 2800 / 1100 | 3078 / 1186 | 3 / 44 / 33 |
| 1st Mantinea | out-of-sample typical hoplite check | 10500 / 10500 | 1100 / 300 | 1461 / 675 | 4 / 60 / 16 |
| 2nd Coronea | out-of-sample low-loss battle; historical withdrawal in good order | 20000 / 18750 | 600 / 350 | 2683 / 784 | 13 / 53 / 14 |
Side order: Marathon Athenians/Persians; Delium Thebans/Athenians; Nemea Allies/Spartans; Mantinea Argives/Spartans; Coronea Allies/Spartans. All expected deaths computed using the central candidate below; no post-hoc tuning to held-out scenarios. Numbers rounded for display only. Marathon and Coronea clearly fail under the simple terminal-state model.

## 3. Preliminary rate fitting, NOT adopted rules

Fit only Delium and Nemea, four observations total. Estimate mean personnel-weighted terminal-state shares among historically consistent outcomes. Fit fatality proportions against reported dead divided by nominal model manpower, with explicit denominator sensitivity against Krentz's approximate numbers. Nominal and historical forces are not identical; see sample ledger. Grid search uses a weak subjective regularizer and monotonic status rates; fresh zero is a simplifying assumption, not a historical finding. Enforce shattered rate >=10x spent for comparable-size groups as working proxy for Sabin's overall-casualty observation. Repeat without constraint and leave-one-battle-out. No free per-battle adjustment in fit. Near-fit grid ranges are not confidence intervals. Only four observations, multiple correlated parameters, and simulation error mean rates are weakly identified.

| Status | Central candidate fatality rate | Near-fit grid range |
|---|---:|---:|
| fresh | 0.00% | 0.00%–0.00% |
| spent | 2.00% | 0.50%–3.00% |
| withdrawn | 0.50% | 0.00%–1.00% |
| routed | 8.00% | 4.00%–14.00% |
| shattered | 26.00% | 16.00%–36.00% |

The old subjective medium policy underestimates Delium and Nemea's observed model-denominator death rates, especially the losing sides. The candidate improves both training matches but is not validated for general use. Leave-one-battle-out errors are appreciable; changing historical denominators gives 2.5% spent, 0.5% withdrawn, 10% routed, 26% shattered. Removing ratio constraint gives same central fit. Mantinea holdout is overestimated, Coronea strongly overestimated, Marathon Persian losses severely underestimated. These discrepancies are evidence against treating terminal state alone as enough. Do not increase all shatter rates to force Marathon fit or lower all rates to force Coronea fit. Sabin designed historical scenarios using the same source evidence, so even held-out casualty tests are not fully independent historical validation.

## 4. Campaign bridge and pursuit preparation

`historical_fatality_bridge.cjs` reports estimated dead, surviving people with medical/capture status unresolved, and unsupported special packages. Exact counter/profile membership and integers conserved. Fatality estimates do not stand for all permanent losses. No default wounded/missing ratios in historical calibration policy; caller must supply separate explicitly justified assumptions if requesting them. Legacy v47f low/medium/high casualty policies remain explicitly illustrative, not superseded as adopted rules (none adopted).
A side-specific experimental pursuit factor may adjust only a specified fraction of routed/shattered fatality exposure, leaving a combat-loss component even at zero pursuit. Default fraction 0.5 is uncalibrated sensitivity only; neutral factor 1 reproduces fit. This is not the earlier grid sensitivity that multiplies all routed/shattered deaths. No inference of pursuit based only on victory or nearby cavalry. Synthetic terminal-state exercise, not battle: identical Rhun states imply 10,823 / 21,334 / 31,845 dead at pursuit 0/1/2 and 50% exposed share; Lindon estimate remains 602. No survivor labeled fit by the fatality-only bridge. No special creature/chariot crew or general deaths inferred from these rates.
Native engine now records departure cause, turn, zone, prior spent state, encirclement and adjacent enemy mounted IDs for combat shattering, voluntary exit, morale flight, break threshold and deployment blocking. These are context proxies recorded at time of departure; sequential removals can affect them. Neither proximity nor encirclement proves actual pursuit; no casualty modifier enabled from them. All 400 historical samples re-run after instrumentation and exactly reproduced, so this did not alter tactical mechanics. Native manual test suite now 31 passing (three new saved departure checks); nine fatality-bridge and sampling checks passed. Tests executed against repository JS modules in available runtime, not CI; all this session's commits request [skip ci]. No CI verification.

## 5. Reproduction
From repository root:
```sh
node evs/lb/manual_tests.cjs
node evs/lb/historical_casualty_resample.cjs 40 > /tmp/historical-samples.json
node evs/lb/historical_casualty_calibration.cjs
```
Stored sample file, calibration JSON, synthetic bridge verification and source blobs under evs/reference. Resampling uses saved case metadata but reruns the historical pilot.

## 6. Next work
1. Develop deliberate orderly withdrawal and surrender vs involuntary flight, pursuit/escape/terrain/cavalry exposure and native postcombat advance in the historical policy; add state history of combat hits vs all-out exhaustion. Retain Sabin's native rules and add campaign accounting as separate layer.
2. Extend historical validation beyond Greek hoplite battles, including cases with cavalry exploitation and trapped armies; separately source actual killed, wounded, captured and army strength where trustworthy, avoid forcing missing categories to zero.
3. Use these cases to assess pursuit sensitivity and better distinguish local casualties from army-wide breakdown. Only after appropriate calibration decide on a recommended campaign rate table. No actual casualty totals adopted.
4. Fantasy warfare, campaign mobilization and strategic logistics still pending.
