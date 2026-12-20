# P02F — opening acceptance audit (gate failed)

**Status: GATE FAILED (domestic readiness), full Node regression pending. Do not start P03 or publish M1.** No campaign inputs, probabilities, rights, stock sizing, depot locations, output or capacity changed. This report names physically inconsistent opening placements rather than silently making the model pass. The owner has already accepted the distinct 89/120 sustained-concentration limitations, not the finite itinerary failures.

## Provenance and reproducibility

Audit snapshot `989b25ebb7909524cf4ffbbdb1e51a56625e1d08` (merged PRs #13–26). During the audit PR #27 advanced the branch to `7462ed670dc67f174e77b5e8abbd099eeb40d0c4`; its changed strategic module/bundle is a leaf-freeze performance optimization. The timed line coverage and six stationary turns were independently repeated with the newer exact bundle and were identical, including all line outcomes and six-turn replay.

The requested local command `EVS_TEST_JOBS=4 node run_tests.cjs` could not run: the Windows execution environment disconnected during checkout hydration, then became unavailable. **65/65 is Claude's reported baseline** (PR #26), not a new run. No linked lb file changed, so no bundle rebuild required. Independent executable evidence was gathered by evaluating the exact GitHub browser runtime and its eight linked JS engine/data bundles in the JavaScript tool isolate (not the full Node/browser suite). Existing P02D approved verifier and P02E targeted check results remain historical evidence, not re-executed Node tests.

Files:
- [faction-report.csv](faction-report.csv): all 30 ordinary factions; separate resident/economic/recruitment proxy populations (P01), tGVE, allocated annual/monthly SP (P01/P02A/revised P02D), active ordinary composition, inactive administrative personnel, animals/hardware, one-time costs, reserve stocks and capacities, v81a comparison, per-faction scenario/line and deficit diagnostics. Annual recurring SP = 12 × actual monthly issue, distinct from pre-rounding attributed annual amount.
- [depot-report.csv](depot-report.csv): all 101 approved economic depots, coordinates, component, gross issue, 60-day stock, capacity, local demand, prior finite underflows and realized idle deficit.
- [line-coverage.csv](line-coverage.csv): exact 162 individual planner results from PR #15–26 audit, with timed versus explicit `buildDays:0` control, reason and permission blocker.
- [monthly-diagnostic.csv](monthly-diagnostic.csv), [idle-site-months.csv](idle-site-months.csv), [idle-deficits.csv](idle-deficits.csv): actual completed stationary end-month transactions and deficit groups.
- [audit.json](audit.json): executable check results, cross-register reconciliation and comparison data.
- [reproduce_p02f.cjs](../../scripts/reproduce_p02f.cjs): focused bundle-only reproduction (run from evs: `node scripts/reproduce_p02f.cjs`; the full Node suite remains additionally required).

## 1. Source reconciliation and genesis

P01 [actor accounts](../p01r/reconciled/actor-accounts.csv), P02A [allocation](../p02a/faction-allocations.csv), P02B [rosters](../p02b/faction-rosters.csv), the [approved P02D revision](../p02d/revised/README.md), and [P02E input](../../reference/p02e_genesis_input.json) agree at the 30-faction aggregate with actual initialized state. P02A monthly figures agree exactly except two owner-authorized restorations of previously unissued local economy: Lórinand 135,677 → 241,884 (+106,207), Umbar 6,914,758 → 9,200,203 (+2,285,445). These are not increased national economic outputs. The 2.25% unified output policy remains. P02B personnel less administrative reserve equal actual ready personnel for every faction; no missing ordinary personnel hidden as reserve. P02D approved site and formation stock/capacity/production and per-group daily demand match live genesis exactly.

| Item | p02e-v1 | v81a comparison |
|---|---:|---:|
| Ordinary active personnel | 1,041,952 | 185,475 |
| Active creatures, incl. 24 fixed | 122,677 | see roster detail |
| Hardware | 1,623 | see source |
| Active formations | 142 | not equivalent deployment |
| Initial depot stock | 77,238,360 SP | see faction CSV |
| Initial carried stock | 77,235,480 SP | see faction CSV |
| Initial combined stocks | **154,473,840 SP** | 26,830,644 SP (ordinary faction sites/groups) |
| Approved funded depots | 101 | legacy home site system |
| Total sites retained | 131 | includes non-issue legacy locations |
| Approved funded capacity | 257,612,646 SP | legacy system |
| Gross monthly military issue | 171,111,636 SP | 13,415,322 SP ordinary-site legacy production |
| Monthly rations | 38,619,180 SP | not like-for-like |
| Gross ration-only margin | 132,492,456 SP | not like-for-like |

Active ordinary troops exist in all 30 factions; 48 administrative personnel remain inactive, conditional and future-release stocks are not activated. Existing permissions match legacy exactly; no implicit grants. Khand retains 119,900 personnel and 1,174 chariots, adds the approved 2,348 draught animals, price 1,690,560 SP charged once on month one, ongoing 140,880 SP/month included (total rations 5,848,920). No faction has a negative gross ration margin or negative first-issue margin including this charge. **Ration-only margin is not freely deliverable stock, and is not an audited surplus after unknown future construction/transport costs.** Physical domestic costs are constrained by the existing paid module rule; no new costs assumed. Earlier P02D modeled-scenario financial and physical diagnostics remain relevant.

## 2. Thirty-faction report (overview)

The detailed CSV preserves population, annual allocations, composition, storage, and v81a comparison. Timed lines are single formations to every other own depot (including geographically disconnected regions); 0/0 means no different same-owner destination tested, not a failure or a certified pass. Finite scenario counts are the existing P02D screens, not all POI-only counts.

| Faction | Ready people | Monthly issue SP | Ration SP/mo | Ration-only margin | Depots | Finite failures / scenarios | Timed lines passed / tested | Idle M6 deficit SP |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Blue Mountains Dwarves | 4,079 | 221,645 | 122,370 | 99,275 | 2 | 1/2 | 1/1 | 0 |
| Bruinen valley local inhabitants | 984 | 470,492 | 30,840 | 439,652 | 1 | 0/1 | 0/0 | 0 |
| Calenardhon allies | 4,104 | 1,163,791 | 128,580 | 1,035,211 | 1 | 0/1 | 0/0 | 0 |
| Central Anduin frontier Men | 72 | 1,605,505 | 2,280 | 1,603,225 | 1 | 0/1 | 0/0 | 0 |
| Dorwinion | 25,476 | 7,849,098 | 821,880 | 7,027,218 | 1 | 0/3 | 0/0 | 0 |
| Dunlending ancestors | 22,704 | 3,186,142 | 885,480 | 2,300,662 | 1 | 0/1 | 0/0 | 0 |
| Eregion | 28,082 | 1,011,029 | 891,420 | 119,609 | 2 | 2/6 | 2/2 | 0 |
| Far Harad | 55,117 | 7,067,393 | 2,402,730 | 4,664,663 | 8 | 9/9 | 9/14 | 1,453,156 |
| Greenwood | 88,514 | 2,946,796 | 2,655,420 | 291,376 | 7 | 11/11 | 18/18 | 0 |
| Harondor Men | 2,112 | 1,871,855 | 66,180 | 1,805,675 | 1 | 0/1 | 0/0 | 0 |
| Hostile Mountain Men | 17,976 | 5,696,479 | 539,280 | 5,157,199 | 7 | 4/14 | 3/12 | 0 |
| Iron Hills | 5,646 | 369,023 | 169,380 | 199,643 | 1 | 0/1 | 0/0 | 0 |
| Iron Hills Orcs | 1,720 | 134,405 | 53,040 | 81,365 | 1 | 0/1 | 0/0 | 0 |
| Khand | 119,900 | 20,967,973 | 5,848,920 | 15,119,053 | 3 | 4/5 | 2/2 | 0 |
| Khazad-dûm | 5,575 | 353,036 | 167,250 | 185,786 | 1 | 0/1 | 0/0 | 0 |
| Lindon | 89,696 | 4,406,980 | 2,959,440 | 1,447,540 | 5 | 9/12 | 8/8 | 0 |
| Lower Anduin Men | 38,544 | 18,529,391 | 1,207,860 | 17,321,531 | 1 | 0/1 | 0/0 | 0 |
| Lórinand | 4,378 | 241,884 | 135,660 | 106,224 | 3 | 0/6 | 2/6 | 0 |
| Mainland Númenóreans | 2,673 | 234,866 | 80,190 | 154,676 | 1 | 0/2 | 0/0 | 0 |
| Men of Anórien and Ithilien | 21,312 | 7,411,893 | 667,860 | 6,744,033 | 1 | 0/1 | 0/0 | 0 |
| Men of Eryn Vorn | 4,776 | 462,121 | 143,280 | 318,841 | 1 | 0/1 | 0/0 | 0 |
| Mordor | 152,200 | 13,129,597 | 5,045,700 | 8,083,897 | 12 | 20/20 | 13/22 | 1,047,306 |
| Native Eriador Men | 64,128 | 20,908,265 | 2,009,580 | 18,898,685 | 18 | 44/71 | 47/51 | 0 |
| Native peoples of future Umbar | 13,704 | 9,200,203 | 429,420 | 8,770,783 | 2 | 0/4 | 2/2 | 0 |
| Near Harad | 44,028 | 5,089,168 | 1,961,280 | 3,127,888 | 3 | 4/5 | 2/2 | 1,305,612 |
| Northern Longbeards | 5,642 | 270,186 | 169,260 | 100,926 | 1 | 0/1 | 0/0 | 0 |
| Northern mountain Orcs | 9,032 | 450,506 | 279,360 | 171,146 | 1 | 0/1 | 0/0 | 0 |
| Northmen | 9,498 | 4,550,211 | 483,300 | 4,066,911 | 9 | 5/14 | 4/16 | 0 |
| Rhûn | 186,336 | 24,289,111 | 7,824,960 | 16,464,151 | 4 | 6/6 | 6/6 | 686,910 |
| Western coastal Men | 13,944 | 7,022,592 | 436,980 | 6,585,612 | 1 | 0/1 | 0/0 | 0 |

Lórinand: original P02A 135,677 monthly issue versus undivided full-roster demand 135,660 (margin only 17). After approved local Dol Guldur issue and economic re-apportionment, main component 2,456 people, issue 135,677 and demand 76,200 (margin 59,477); Dol Guldur 1,922 people, issue 106,207 and demand 59,460 (margin 46,747). No cross-component credit or invented link. All six P02D finite screens pass; only two of six single-line cross-depot probes pass; separate component reachability is the standard.

Dwarves: Blue Mountains 4,079, Khazad-dûm 5,575, Northern Longbeards 5,642, Iron Hills 5,646 ready people. All four have nonzero unified military budgets despite zero legacy monthly site production; ration margins respectively 99,275; 185,786; 100,926; 199,643 SP/month. Their six-month idle deficits are zero. Blue Mountains' one finite failed scenario still exposes physical delivery constraints; unified economy is not free logistics.

## 3. Construction-time coverage — independent executable measurement

Owner-approved 40 effective builders per 100,000 SP module, ~30 days on site, parallel whole modules only. Used the actual `supply_schedule.cjs` via the current bundle, with no overridden construction time for timed results and explicit `buildDays:0` for the control; identical state bytes before/after. No cap, demand, rights or output altered.

| Diagnostic | Pass | Fail | Meaning |
|---|---:|---:|---|
| Instant construction control | 139/162 (85.8%) | 23 | single-formation supply plans |
| Timed construction | **119/162 (73.5%)** | **43** | single-formation supply plans |
| Timed, excluding 20 passage-blocked lines | 119/142 (83.8%) | 23 | not independent full-roster proof |
| Revised P02D finite controlled POI itineraries | 49/120 (40.8%) | **71/120 (59.2%)** | representative full-region march-and-return |
| Revised P02D all finite scenarios | 85/204 | 119 | underflows at 50 depots |
| P02D sustained concentration | 31/120 | 89 | owner-approved known limitation, not opening criterion |

Twenty timed failures are permission-blocked (no legal route; many across disconnected components), not missing supply; 23 are `self-build-starves` with unsupplied blockers. The instant control clears 20 extra lines, not the finite POI failures. Do not grant passage, and do not equate a single successful line with concurrent full-roster commitments, protected reserves or legal march-and-return readiness. The P02D screen is historical comparative evidence; no full live itinerary replay claimed.

## 4. Far Harad — diagnosis, no unapproved data fix

Far Harad: 55,117 personnel, total monthly issue 7,067,393, ration demand 2,402,730, national ration-only margin 4,664,663. At home-12 (125,67), attributed P02D economy and integrated production agree at **194,684/month**, whereas the opening formations there consume **1,647,840/month** (54,928/day). The other seven Far Harad nodes issue 6,872,709 together. At month five they still have 8,627,599 physical SP and 24,981,056 unconverted purchasing SP; home-12 has zero. Three units short: 86,300, 285,030 and 303,090 SP. This is a local stationing/transport mismatch, not a transcription error in P02E.

Even granting every of the six incident hex edges a full 100,000 SP/month (optimistic routing upper bound, no competing traffic), the required home-12 import 1,453,156 SP/month vastly exceeds 600,000. Automatic freight alone cannot sustainably feed the unchanged stationed forces. The existing 12-edge shipping range and actual legal paths can only tighten that bound. Larger depot capacity or an additional opening reserve postpones, not resolves, starvation. No economics or stock increased.

By month six four opening nodes show this structural issue:

| Faction | Site | Local monthly ration demand | Monthly issue | Required ongoing import | Actual M6 deficit |
|---|---|---:|---:|---:|---:|
| Near Harad | home-11 (103,71) | 1,961,280 | 436,158 | 1,525,122 | 1,305,612 |
| Far Harad | home-12 (125,67) | 1,647,840 | 194,684 | 1,453,156 | 1,453,156 |
| Mordor | home-27 (126,13) | 1,642,530 | 373,119 | 1,269,411 | 1,047,306 |
| Rhûn | home-38 (201,-79) | 3,918,480 | 1,191,675 | 2,726,805 | 686,910 |

Reproduction: load exact `p02e-v1` bundle, then issue six successive strategic `end-month` orders with **no freight, no movement, no new rights**; inspect `state.groups[].lastSupply.deficit`, `state.sites`, and `state.military.accounts`. Months 1–4 no deficits; M5 3 groups 674,420 unmet; M6 16 groups 4,492,984 unmet. Browser's ration hold may stop the advance before the deficit is committed; that is a guard, not a remedy. For Claude's lane, automatic lawful domestic resupply should diagnose local edges/capacity and show the unavoidable import deficit; do not cancel ration protection silently.

Near Harad has 44,028 ready personnel, 5,089,168 issue and 1,961,280 ration demand nationally; its issue is overwhelmingly at a different node from the opening troops. It also fails the six-month idle diagnostic. Its two single lines pass, demonstrating why line coverage cannot certify home readiness.

## 5. Actual checks

- Bundled runtime opens deterministically; `S.validate` passes; p02e-v1 round-trip equal; all 101 approved depots and 142 formation stock/capacity/need records match input, plus unchanged permissions, no ready conditional/release lots; per-faction ordinary personnel conserved.
- Six real `S.apply` monthly turns validated each time; military first-issue debit exactly once; physical balance preserved; at M6 1,026,669,816 SP credited, 276,902,616 converted, 748,076,640 unconverted, 1,690,560 used for teams; exact strategic journal replay.
- v81a legacy genesis byte-identical to the P02E-era bundle (commit 22bea2d); its existing one-month save resumes byte-identically, fresh month **strategic state** equal. Fresh current workspace additionally contains P10 recon metadata; not byte-identical to a fresh pre-P10 advance, intentionally distinguish new-format workspace from old-journal replay.
- 162 actual timed line probes + 162 actual instant line controls; repeated 162 timed probes on PR #27 latest and all line statuses/blocked reasons unchanged; no mutation.
- Pending: exact requested `EVS_TEST_JOBS=4 node run_tests.cjs`; full Node-source and browser regressions, historical extractor/manifest regeneration and deeper full-roster live itineraries. Do not represent this as a new 65/65 run.

## 6. Gate and owner decision

**P02F gate failed.** P02A–E financial/genesis checks are not a readiness certificate. Existing finite deployment failures and actual stationary starvation fail ordinary full-roster domestic readiness. P03/M1 not started.

Recommended owner decision: permit restationing fully mobilized ordinary home formations within each **same connected home region** to their own producing depots, guided by local coupled economic value and ongoing actual ration loads, keeping faction/region totals, compatible packages, opening stock rule, geography, POIs, total economy and legal edge cap conserved. Re-run P02D sizing and P02F after the change, including idle and finite concurrent cases. Where local issue still cannot sustain the roster, surface physical infeasibility; no invented cross-border links, no free supply. Alternative: explicitly approve a different domestic collection/transport model backed by a justified gameplay parameter and real intra-region carrying capacity; or retain intended stationing and acknowledge that readiness is blocked. Merely permitting automatic freight under the present edge cap cannot solve these four home gaps. No decision made here.

Claude's PRs #15–26 implement P04–08, P10–15 and timed construction; separate implementation progress is recorded in the roadmap. Existing WotR edition confirmation and P15 renewed movement acceptance also remain open. M2–M4 and later release gates cannot substitute for the failed M1 opening requirement.
