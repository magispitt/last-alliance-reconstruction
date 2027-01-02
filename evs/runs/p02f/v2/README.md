# P02F v2 — owner-approved domestic capacity and minimum splitting

Base: `fada17b` (PR #31). Owner authorized exact 60-day local opening stock capacity and minimum compatible splitting; browser wiring explicitly deferred to Claude. New version `p02f-v2` only; v81a, p02e-v1, p02f-v1, browser bundles, economics, geography, rights, freight and construction mechanics untouched. No P03 work.

## Import

Download [p02f-v2.zip](p02f-v2.zip), extract `p02f-v2.json`, and import that workspace save rather than select a new opening. Validated with the existing workspace deserialize/resume API (not manually tested in a live browser). The save ZIP passed unzip integrity and exact extracted-byte comparison. ZIP SHA256: `89991055068111642e66a79927147f024a5c3f18e80fcc0dbb493bb448e97b52`; JSON including trailing newline: `8755077c35df2e7f945d16128abe223557ea64f437aca22c27f99fd8c4524586`. Deterministically regenerate from evs/:

```sh
node scripts/build_p02f_v2.cjs --check
node scripts/verify_p02f_v2.cjs --save /tmp/p02f-v2.json
node scripts/screen_p02f_v2_pois.cjs
EVS_TEST_JOBS=4 node run_tests.cjs
```

## Capacity and splits

Only Eregion and Greenwood retain local deficits in v1; all other factions remain as in v1. Search for whole formation stationing first, then split only where required. Eregion needs no split: swap 7,823 and 3,357 personnel between home-06 and home-07. At Greenwood no depot can supply all indivisible whole formations simultaneously: whole-formation eligible depots issue 2,643,693 against 2,655,420 SP monthly demand. Exhaustively checking each prospective single split parent finds zero feasible assignments of the nine remaining whole groups, even ignoring storage ceilings. Two-parent searches with old capacities also find zero feasible whole assignments. First deterministic feasible two-parent/four-package allocation with exact stock-driven capacity adjustments was selected (not a claim of globally minimum movement distance or capacity delta). Each piece has complete existing deployment lots, all parent embedded/hero leader lots remain concentrated with its main package, no riders or mounts are divided. All destinations are legally held within their originating connected home region.

| Depot | Hex | Old capacity SP | New capacity SP |
|---|---|---:|---:|
| Eregion home-07 | 81,11 | 941,374 | 1,074,780 |
| Greenwood p02c-124,-22 | 124,-22 | 593,352 | 735,840 |
| Greenwood p02c-132,-35 | 132,-35 | 493,785 | 733,860 |
| Greenwood p02c-133,-27 | 133,-27 | 281,604 | 343,740 |

Each new capacity equals exactly its final 60-day local demand stock; total increase 578,105 SP, no other capacity changes. Reattribute local stocks according to the authorized 60-day rule for the new stationing, without increasing total stock. All fixed service remains at its prior site.

| Original Greenwood formation | Original site | Core (retains ID) | Detached package |
|---|---|---|---|
| p02b-home-08-001 (10,000) | home-08 | 6,068 → home-09 | 3,932 → p02c-132,-35 |
| p02b-home-08-003 (9,751) | p02c-124,-22 | 4,022 remains | 5,729 → p02c-133,-27 |

[All eight changed parent placements](formation-placements.csv) (six whole moves, two splits) list every source lot reference and quantity; [all 101 depot balances](depot-balances.csv), [four changed capacities](capacity-changes.csv), and the reproducible search proof in [manifest](../../../reference/p02f_restationing_v2.json) accompany them.

Conserved: 1,041,952 ready personnel; 122,677 ready creatures; 1,623 ready hardware; all cohort and physical source deployment lot quantities, owners/custodians/status/origin; site lots stay at the same sites. 142 → 144 formations. New genesis necessarily reassigns deployment lot IDs to packages rather than altering the old save. 101 monthly accounts issue 171,111,636 SP gross; only placement changes. Depot stocks 77,238,360 SP plus carried stocks 77,235,480 SP = 154,473,840 SP, unchanged. First Khand military issue debits 1,690,560 SP once for 2,348 draught animals, ongoing demand unchanged. No new rights, new credits, cap change or freight rule change.

## Tests and readiness

| Evidence | v1 | v2 |
|---|---:|---:|
| Local monthly demand fully covered | 97/101 | 101/101 |
| Six-month actual idle deficits | 0 | 0 |
| Matched 162 planner requests: timed feasible | 118 | 116 |
| Already at target | 6 | 8 |
| Timed feasible or already at target | 124 | 124 |
| Denied passage (of 162) | 20 | 20 |
| Self-building starves (of 162) | 18 | 18 |
| Finite POI pass | 47/120 | 46/120 |
| All finite scenario passes (including split/transfer cases) | 84/204 | 83/204 |
| Underflow depots across 204 scenarios | 51 | 51 |

The matched 162 rows retain the original representative formation ID; six now refer to a smaller core of a split parent. Original and actual demand are recorded; additional six detachment-matched screens yield five timed feasible, one already there. Do not interpret the paired screen as an exhaustive full-roster planner execution or the v1 natural-origin 191 screen as the same sample. [Matched requests](paired-162-coverage.csv), [detachment supplemental requests](split-descendant-coverage.csv), [six actual idle turns](idle.csv), [runtime evidence](runtime-verification.json). Exact deterministic genesis, old v81a / p02e-v1 / p02f-v1 genesis and month-journal replay, actual v2 idle replay, stock/account conservation and all per-site checks passed. Full existing suite ran at pulled base with unchanged engine/tests: **66 passed, 0 failed**; new variant tested separately by focused scripts. [Full suite log](full-suite.log). No disconnection. No live browser UI or M2 route execution claim.

## All 73 prior failed finite POI screens and all 74 current failures

These are the original finite conditional stock-and-itinerary screens, not the live planner. Exact unmet-SP parity with all 204 approved P02D and archived v1 scenarios, plus 157 domestic link/spur geometry checks, passed. POI membership and IDs unchanged. Classify by removing only the edge cap diagnostically: if that cures the shortfall, edge cap is the primary cause; otherwise primary cause is depot underflow (may have multiple interacting factors). Storage-only and joint relaxation are recorded independently, not adopted. Every failed case has first month, site, demand, availability, shortfall and saturated edges. No demonstrated data error in these inputs. Routes are own-region paths; this screen includes neither foreign passage nor construction, so neither is a cause here.

| Primary cause | v1 | v2 |
|---|---:|---:|
| Denied passage | 0 | 0 |
| Build-while-starving | 0 | 0 |
| 100,000 SP edge cap alone | 2 | 3 |
| Depot underflow | 71 | 71 |
| Data error identified | 0 | 0 |
| Other | 0 | 0 |
| Total | 73 | 74 |

Of underflows, 26 v1 / 27 v2 improve with edge-only relaxation; storage-only relaxation improves 8 POI cases in each version. Joint relaxation can cure cases neither alone cures. One regression, no failed-to-pass POIs: Eregion concentration at 76,19 now short 209,350 SP in month 3 because more forces must be sustained through capped edges. New stock sizing deliberately addresses stationary readiness, not every possible concentration. [All 204 comparisons](finite-poi-screens.csv); [73 original classified failures](finite-poi-failure-causes-v1.csv); [74 current classified failures](finite-poi-failure-causes-v2.csv); [summary](finite-poi-summary.json).

## Claude handoff

From evs/, minimal deterministic commands; no engine/UI fixes made.

- Edge cap / alternate corridor: `node scripts/screen_p02f_v2_pois.cjs --scenario 'Eregion/72,21/concentrate/76,19' --version p02f-v2`. Home-06 month 3 needs 891,420, has 682,070 SP; missing 209,350, edge-only relaxation cures it. [Trace](edge-cap-reproduction.json). Diagnose alternate corridors, time/staging and replenishment; not a reason to automatically remove the cap.
- Depot underflow / interacting receipt and storage: `node scripts/screen_p02f_v2_pois.cjs --scenario 'Blue Mountains Dwarves/18,10/concentrate/25,8' --version p02f-v2`. Month 2 p02c-25,8 needs 122,370 but has 119,612; total unmet 5,516 SP. Neither cap-only nor storage-only relaxation cures it; combined does. [Trace](underflow-reproduction.json). Examine issue timing, intermediate receipts and pre-staging; this describes a conditional diagnostic rather than proving an engine bug.
- Live planner passage / self-builder feeding: `node scripts/repro_p02f_v2_planner.cjs`. Northmen group p02d-valueMicro-home-35-001 from 105,-23 to 157,-46 lacks lawful passage irrespective of construction time, correct to hold without rights. Far Harad p02b-home-12-001 from 159,50 to 132,66 requires relays at 144,60, 136,65 or 136,66; timed plan cannot provision its builders (254,370 SP/month vs 100,000 freight cap), same request passes in the instant-build diagnostic. [Planner trace](planner-reproduction.jsonl). Investigate staged builder packages without changing demand, automatic rights or construction duration.

## Gate recommendation

Accept the **stationary opening** fix: every depot covers actual local demand and no one starves while idle. Do **not** mark M1 passed: the owner-approved finite march-and-return readiness standard is not demonstrated for 74 controlled-POI screens, nor has P03's demobilisation/remobilisation and lawful aid gate been run. If Angus elects to accept the stationary opening and defer finite deployment to the M2 lane, record an explicit change to the P02F gate rather than treating failures as passed. Recommend Claude investigate timing/corridor/crew causes with these reproductions before declaring domestic deployability. No additional economics changes proposed.
