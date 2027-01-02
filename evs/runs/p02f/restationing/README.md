# P02F — owner-approved restationing variant p02f-v1

**Result: implemented and verified; domestic readiness gate still fails. P03 untouched.**

Owner approval: 2026-12-19 in this conversation (including the follow-up approval to apply the criterion to all seven affected factions, not only the initially listed four). Input baseline 6ee4cb802666075c144ad9ec729468d7b6c08e72 (PRs 27–29); PR #30 subsequently added only browser Quick Start documentation, no code/data differences.

## Opening policy

A separate opening module, `evs_opening_p02f.cjs`, projects the original P02E input plus the versioned [restationing manifest](../../../reference/p02f_restationing.json). P02E and v81a sources are untouched. No browser/planner or bundle changes (owner lane). To generate a loadable workspace in the current browser, from evs run:

```sh
node scripts/verify_p02f_restationing.cjs --save p02f-v1.json
```

Then import that saved campaign using the existing save loader. The current opening selector is unchanged. New genesis and save replay were tested using the exact browser facade and bundled strategic validator. The generated workspace is not committed because the small input and reproducible generator suffice.

For each initially under-issued home region, move whole formations in descending ration demand to the eligible depot with greatest current monthly surplus, subject to the existing capacity for two months of site demand, and stable ID ties. The actual seven affected factions were approved: Eregion, Far Harad, Greenwood, Lindon, Mordor, Near Harad, Rhûn. Every moved unit has a lawfully passable route wholly within the same owner/component (verified against the actual opening graph); distance is axial straight-line distance, not march distance/time. This is fresh opening stationing, not an in-campaign march. No formation is split: even the problematic formations each fit at least one depot when alone. For the two regions where greedy placement did not meet demand, an exhaustive capacity-constrained whole-formation search minimizes total remaining site shortfall, then number of moved formations. This is a minimum-shortfall correction, not a claim all local issue constraints now pass. No extra historical assumption or limit.

## Moves — all 35 formations

The local balance columns show gross monthly issue minus local monthly demand, at the **original and final** openings (not sequential per-move balances). For exact issue/demand values for each source and destination, see [moves.csv](moves.csv) and [depot-balances.csv](depot-balances.csv). All stock and demand values include fixed site service.

| Formation | From | To | Hex distance | Persons | From balance before → after (SP/mo) | To balance before → after (SP/mo) |
|---|---|---|---:|---:|---:|---:|
| p02b-home-06-002 | home-06 | home-07 | 8 | 9,986 | -402,175 → -101,755 | 521,784 → 221,364 |
| p02b-home-08-003 | home-08 | p02c-124,-22 | 9 | 9,751 | -222,824 → -179,264 | 393,352 → 100,822 |
| p02b-home-09-002 | home-09 | home-10 | 19 | 8,422 | -863,065 → -102,325 | 287,025 → -29,775 |
| p02b-home-09-004 | home-09 | home-08 | 11 | 8,299 | -863,065 → -102,325 | -222,824 → -179,264 |
| p02b-home-09-005 | home-09 | home-10 | 19 | 8,637 | -863,065 → -102,325 | 287,025 → -29,775 |
| p02b-home-10-001 | home-10 | p02c-132,-35 | 13 | 6,499 | 287,025 → -29,775 | 393,785 → 198,815 |
| p02b-home-11-001 | home-11 | p02c-117,62 | 14 | 6,221 | -1,525,122 → 195,078 | 4,526,284 → 2,806,084 |
| p02b-home-11-003 | home-11 | p02c-117,62 | 14 | 4,887 | -1,525,122 → 195,078 | 4,526,284 → 2,806,084 |
| p02b-home-11-004 | home-11 | p02c-117,62 | 14 | 9,949 | -1,525,122 → 195,078 | 4,526,284 → 2,806,084 |
| p02b-home-11-005 | home-11 | p02c-117,62 | 14 | 9,965 | -1,525,122 → 195,078 | 4,526,284 → 2,806,084 |
| p02b-home-11-006 | home-11 | p02c-117,62 | 14 | 5,128 | -1,525,122 → 195,078 | 4,526,284 → 2,806,084 |
| p02b-home-12-001 | home-12 | home-13 | 34 | 8,311 | -1,453,156 → 194,684 | 726,449 → 472,079 |
| p02b-home-12-002 | home-12 | p02c-121,80 | 13 | 5,587 | -1,453,156 → 194,684 | 3,160,215 → 1,766,745 |
| p02b-home-12-003 | home-12 | p02c-121,80 | 13 | 4,706 | -1,453,156 → 194,684 | 3,160,215 → 1,766,745 |
| p02b-home-12-004 | home-12 | p02c-121,80 | 13 | 9,301 | -1,453,156 → 194,684 | 3,160,215 → 1,766,745 |
| p02b-home-12-005 | home-12 | p02c-121,80 | 13 | 9,897 | -1,453,156 → 194,684 | 3,160,215 → 1,766,745 |
| p02b-home-19-001 | home-19 | p02c-13,27 | 18 | 7,631 | -123,930 → 150,540 | 1,136,025 → 493,545 |
| p02b-home-20-004 | home-20 | p02c-13,27 | 17 | 7,731 | -6,350 → 361,660 | 1,136,025 → 493,545 |
| p02b-home-27-001 | home-27 | p02c-140,23 | 24 | 7,049 | -1,269,411 → 136,389 | 5,993,872 → 3,277,072 |
| p02b-home-27-002 | home-27 | p02c-140,23 | 24 | 7,376 | -1,269,411 → 136,389 | 5,993,872 → 3,277,072 |
| p02b-home-27-003 | home-27 | p02c-140,23 | 24 | 9,959 | -1,269,411 → 136,389 | 5,993,872 → 3,277,072 |
| p02b-home-27-004 | home-27 | p02c-140,23 | 24 | 9,921 | -1,269,411 → 136,389 | 5,993,872 → 3,277,072 |
| p02b-home-27-005 | home-27 | p02c-140,23 | 24 | 7,717 | -1,269,411 → 136,389 | 5,993,872 → 3,277,072 |
| p02b-home-28-007 | home-28 | p02c-140,23 | 19 | 8,413 | -1,090,210 → 220,790 | 5,993,872 → 3,277,072 |
| p02b-home-28-009 | home-28 | p02c-140,23 | 19 | 8,371 | -1,090,210 → 220,790 | 5,993,872 → 3,277,072 |
| p02b-home-28-010 | home-28 | p02c-140,23 | 19 | 9,864 | -1,090,210 → 220,790 | 5,993,872 → 3,277,072 |
| p02b-home-28-011 | home-28 | p02c-140,23 | 19 | 8,900 | -1,090,210 → 220,790 | 5,993,872 → 3,277,072 |
| p02b-home-38-001 | home-38 | home-37 | 36 | 9,720 | -2,726,805 → 106,215 | 13,620,959 → 10,787,939 |
| p02b-home-38-002 | home-38 | home-37 | 36 | 10,000 | -2,726,805 → 106,215 | 13,620,959 → 10,787,939 |
| p02b-home-38-003 | home-38 | home-37 | 36 | 6,331 | -2,726,805 → 106,215 | 13,620,959 → 10,787,939 |
| p02b-home-38-004 | home-38 | home-37 | 36 | 9,832 | -2,726,805 → 106,215 | 13,620,959 → 10,787,939 |
| p02b-home-38-007 | home-38 | home-37 | 36 | 5,146 | -2,726,805 → 106,215 | 13,620,959 → 10,787,939 |
| p02b-home-38-009 | home-38 | home-37 | 36 | 6,553 | -2,726,805 → 106,215 | 13,620,959 → 10,787,939 |
| p02b-home-38-010 | home-38 | home-37 | 36 | 3,662 | -2,726,805 → 106,215 | 13,620,959 → 10,787,939 |
| p02b-home-38-012 | home-38 | home-37 | 36 | 6,254 | -2,726,805 → 106,215 | 13,620,959 → 10,787,939 |

35 moved; 275,976 personnel; zero splits. Compare 142 formations, 1,041,952 ordinary active personnel, all creatures and hardware, cohort/lot records, permissions, terrain, roads, rules, military accounts, and all depot capacities exactly against P02E; all equal except group hexes and local depot stock allocations, plus opening identity/provenance. Stock remains 77,238,360 SP in depots + 77,235,480 carried = 154,473,840; every depot has 60 days of its actual assigned demand. National and regional economics are unchanged because issue at **each depot** is unchanged (total 171,111,636/month); Khand teams and 1,690,560 first-month purchase verified.

## Readiness before/after

| Test | P02E | p02f-v1 |
|---|---:|---:|
| Idle shortage month five | 674,420 | 0 |
| Idle shortage month six | 4,492,984 | 0 |
| Six months conservation + journal replay | pass | pass |
| Timed line plans, unique occupied origins | 119/162 | 148/191 |
| Instant line plans | 139/162 | 168/191 |
| Passage failures (timed) | 20 | 20 |
| Self-build-starves (timed) | 23 | 23 |
| Matched original 162 requests | 119/162 pass | 118 pass, 6 already at target, 38 fail |
| Matched nontrivial timed lines | 119/162 | 118/156 |
| Matched passage failures | 20 | 20 |
| Matched self-build-starves | 23 | 18 |
| Finite POI concentration/return | 49/120 pass | 47/120 pass |
| All finite scenarios | 85/204 pass | 84/204 pass |
| Underflow depots in finite screens | 50 | 51 |
| Full Node suite | prior 65/65 | fresh 65/65 |

The line screen enumerates one representative per occupied origin to each other same-owner site. Restationing changes the set of origins; the comparable paired screen retains the exact original 162 representative group IDs and destination sites, skips six already at target, and uses their new origin. These are individual line plans, not proof of concurrent operation. No rights, relay construction, or freight rule changed. Full results: [new coverage](line-coverage.csv), [matched coverage](paired-162-coverage.csv), [idle evidence](idle.csv), [runtime verification](runtime-verification.json).

Finite tests rerun the same 204 P02D concentration/split-and-return plans, including 120 POI targets, on each opening with the same protected ration and one-link-per-month planning policy. We bounded conversions and sequential freight receipts by the unchanged capacities, preserving local-first, most-deficient receiver and nearest surplus donor and the original shared edge cap. The baseline comparison asserts exact total conditional unmet SP parity for **every one of the 204 original scenarios** (not just headline counts). The new screen has 3 POI improvements, 5 regressions and 10 scenarios with capacity-limited freight. The finite screen remains a conditional stock-sizing screen, not live movement execution; [all results](finite-poi-screens.csv) and [summary](finite-poi-summary.json). Owner accepted the indefinite-concentration limitations previously; no alteration here.

## Residual local deficits

| Faction | Original monthly local shortfall | Final monthly local shortfall |
|---|---:|---:|
| Eregion | 402,175 | 101,755 |
| Far Harad | 1,453,156 | 0 |
| Greenwood | 1,085,889 | 311,364 |
| Lindon | 130,280 | 0 |
| Mordor | 2,359,621 | 0 |
| Near Harad | 1,525,122 | 0 |
| Rhûn | 2,726,805 | 0 |

Although all 6 idle turns pass, some sites still cannot sustainably cover local ration demand without lawful imports. Four sites remain:

| Depot | Issue | Assigned demand | Monthly deficit |
|---|---:|---:|---:|
| Eregion home-06 | 382,715 | 484,470 | 101,755 |
| Greenwood home-08 | 660,646 | 839,910 | 179,264 |
| Greenwood home-09 | 466,655 | 568,980 | 102,325 |
| Greenwood home-10 | 729,255 | 759,030 | 29,775 |

Eregion: even perfectly divisible forces would have a 38,018 SP/month aggregate issue/storage shortfall because the 60-day opening formula requires each destination to fit 2 × its demand in existing capacity. Whole formations leave 101,755. Greenwood is globally affordable with ideal divisible placement, but the exhaustive whole-unit search leaves 311,364 SP/month; no formation meets the owner’s split exception. A total of 413,119 SP/month local deficit remains across the two regions. We have not fabricated capacity or split otherwise feedable formations. The minimum-shortfall search visited 8 and 18,835 nodes respectively, including bound-pruned nodes; the exact lower bound/counts are in the manifest. Five other regions are now locally covered. These deficits are not a claim of inevitable month-six starvation: physical opening stocks still buffer them; eventual legal replenishment needs separate proof.

**Decision:** whether to allow a narrowly justified domestic capacity revision and/or whole compatible-package subdivision for just those locations, or accept the residual local deficits and plan lawful recurring delivery. Independently the 73 failed finite POI cases remain unresolved; do not waive them or P03/M1 implicitly. Restationing is not sufficient to pass the required full-roster domestic deployment gate. No browser selector changes; Claude can expose the variant in his lane if desired.

## Reproduction

From evs:

```sh
node scripts/build_p02f_restationing.cjs --check
node scripts/verify_p02f_restationing.cjs
node scripts/screen_p02f_pois.cjs
EVS_TEST_JOBS=4 node run_tests.cjs
```

All executed on the current checkout (PR #30 added only documentation afterwards). [Full suite log](full-suite.log) shows 65 passed, zero failed. No test run disconnected. New opening focused verification separately passed conservation, six real monthly orders, exact journal replay, old openings and matched coverage. No release or milestone certification; P03 not started.
