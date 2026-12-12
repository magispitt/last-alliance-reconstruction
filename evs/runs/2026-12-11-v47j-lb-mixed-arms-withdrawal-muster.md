# EVS v0.47j — mixed arms, withdrawal, exposure, and simple muster (2026-12-11)

Research only, no inventory/campaign changes. All commits request [skip ci]. Owner agrees wounded -> regrouping -> ready, prefers minimal healing complexity. No race-specific medicine or recovery modifiers adopted. Native LB tactical rules remain distinct from campaign availability.

## Source and interpretation
Reopened owner-supplied Lost Battles, printed pp194–196, Fig36 (PDF zero-based page260), Fig7 key, Appendix §§3.3–3.4 pp229–230, 4.2–4.4 pp231–232, 5.1–5.3 p232, 8.2–8.4 p240, 10.1 pp243–244, 11.1 p244. Sabin abstracts formation disintegration and pursuit effects, but does not resolve a numerical register of subsequent deaths and prisoners. Some battles may have greater losses after breakdown than in formed combat; the relative magnitude varies. v47h estimates were fitted to reported total deaths, not combat-only deaths. An additive pursuit surcharge would risk double counting; no such surcharge enabled.

## Sixth historical fixture
Cynoscephalae (197 BC), M4, AL3, 600m zones, both surprised, overcast, Romans first. Source map shows the four initial covering counters per side; other troops start undeployed at turn2, consistent with §3.3. Hill-zone borders and exact individual unit IDs are interpreted from source figure. Fortified Roman camp, key zones as shown. Roster:
- Roman 5 VLE, 3 ALE, 1 LHI, 4 ALI, 1 VHC, 2 AHC, 1 AEL, AC = FV65.
- Macedonian 2 VPH, 8 APH, 1 AHI, 2 ALI, 2 AHC, AC = FV53.
Both reproduce published FV. Nominal conventional human representation 25,500 / 26,000, excludes Roman elephant-and-escort package; no inferred elephant escort fatality figures. Sabin discusses historical strength estimates of 26,000 Romans and 25,500 Macedonians. Reported dead 700 / 8,000, and 5,000 Macedonian prisoners (Polybius XVIII.27); historical report and model nominal scopes differ. These numbers are source claims, not exact measurements.

## Diagnostic policies
Native movement/attack rules unchanged. Optional reinforcement policy selects legal class groups and rear deployment zones, including special movement when legal, with commanders accompanying. Optional withdrawal policy uses actual validated move, facing, double movement and exit actions toward home rear, stops attacks for withdrawing side after specified turn. Enemy still plays existing policy. Withdrawal does not guarantee escape; no instant removal or automatic pursuit. Coronea turns4/6/8 are exploratory choices, not claimed historical timings. Same 20 seeds per cautious/aggressive policy and configuration; 6 configurations, 240 runs, all completed. Prior 400 historical samples reproduced exactly after instrumentation and optional policy integration; existing 31 manual checks passed. Conditional estimates are for runs with the recorded historical winner, not observed history or validated forecasts. Field columns = first side / second side / unresolved. Candidate death counts exclude elephant package. 
| Configuration | Field (40 each) | v47h candidate deaths | Illustrative cause-aware replacement |
|---|---:|---:|---:|
| mixed-arms reinforcement | 10 / 2 / 28 | 1406 / 3286 | 1349 / 3286 |
| mixed-arms reinforcement and advance | 5 / 2 / 33 | 2165 / 3283 | 2132 / 3283 |
| Coronea unchanged | 4 / 28 / 8 | 2723 / 701 | 2723 / 643 |
| Coronea exploratory withdrawal turn 4 | 0 / 40 / 0 | 2298 / 136 | 2193 / 71 |
| Coronea exploratory withdrawal turn 6 | 0 / 40 / 0 | 2665 / 577 | 2554 / 521 |
| Coronea exploratory withdrawal turn 8 | 3 / 32 / 5 | 2718 / 722 | 2681 / 667 |
At Cynoscephalae, most runs unresolved, too few Roman wins for strong conclusions; no capture model. Fatality proxy substantially underestimates reported Macedonian deaths and overestimates Roman losses. Do not refit against these results. Coronea early withdrawal lowers conditional estimated losses but fails to approach reported allied 600; the simplistic policy does not reproduce an orderly collective withdrawal. Native break threshold includes remaining fresh/spent units as withdrawn/routed even after deliberate exits; causes remain distinguishable. Greedy policy lacks a coherent rearguard, source-specific tactics, independent commander maneuvers, and strategic retreat paths.
## Exposure and cause
New per-unit counters: attacks, all-out expenditures, received hits, negated hits. These distinguish a unit spent by its own all-out attack without effective received hit from a unit spent by a hit. Neither is a medical diagnosis; no assumption no-hit means uninjured. Departures retained separately. Sensitivity alternatives replace, never stack, disjoint parts of total-death rates: voluntarily exited spent troops 2.5% instead of 8% (spent+withdrawn arithmetic), all-out-only spent 0.5% instead of 2%, blocked deployment 0% instead of 0.5%. These are exploratory, not calibrated. Coronea turn4 candidate falls from 2,298 allied deaths to 2,193, still high; merely distinguishing voluntary exits insufficient. No model of actual extra pursuit, surrender, or wounded severity yet.

## Simple military availability and recovery
New campaign_muster.cjs uses mutually exclusive reported/adjudicated counts and leaves remainder unassessed, supports aggregate historical reports without inventing profile-level allocation. For EVS use exact cohort/profile membership. Date can advance without changing counts. At a muster, record only explicitly assessed numbers; wounded can become regrouping, disabled or dead; regrouping becomes ready after explicit clearance. Captives and missing personnel stay unavailable until evidence/event. No assumption that surviving or elapsed days mean fit. Keep one generic process across factions; assess at campaign muster opportunities, not a fixed unverified historical medical timetable. Optional exceptional treatment or evacuation circumstances may be added later only when relevant. No need to find every proposed healing factor. No universal recovery rates yet, so manual adjudication is required for currently playable readiness updates.
Historical aggregate example (reported evidence, not model outcome): Macedonian 25,500, 8,000 dead plus 5,000 captured = at least 13,000 unavailable (~51%); at most 12,500 potentially ready, actual fit unknown. Roman 26,000, 700 reported dead; capture counts not reported, at most 25,300 potentially ready. No invented wounded rates, no numerical recovery assumptions. Ten muster fixture checks passed including chronology without auto-recovery, medical->regrouping->ready, permanent disability and delayed death, disjoint totals, missing historical categories, no direct wounded-to-ready. Saved synthetic test data is invented for ledger verification only.
## Reproduction
```sh
node evs/lb/manual_tests.cjs
node evs/lb/withdrawal_exposure_diagnostics.cjs 20
node evs/lb/departure_casualty_sensitivity.cjs
node evs/lb/historical_casualty_resample.cjs 40
```
240 runs completed, 400 old samples exactly reproduced, 31 manual checks passed, ten muster checks passed in tool JS runtime. A larger consolidated verification call exceeded tool-call limit; no claim it completed or that a new consolidated test runner was saved. No GitHub Actions manually invoked and CI not verified. No fantasy changes, inventory changes or adopted casualty percentages. 
## Next
Improve mixed-arms deployment and independent commander decisions; validate retreat/rearguard tactics; source additional battles with both deaths and captives. Use a minimal availability procedure; do not require speculative per-race healing or medical details. Keep research fatality estimates separate from actual campaign postings. Introduce native elephant analogues and other fantasy rules as controlled tests once the relevant baseline is adequate; avoid indefinite delay seeking perfect historical data.
