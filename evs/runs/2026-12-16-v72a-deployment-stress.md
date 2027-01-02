# EVS v72a — Step 9 deployment stress checkpoint (2026-12-16)

**Incremental automation milestone 2 release; Step 9 acceptance not complete. No milestone 3 work.**

## Changes
Alternative legal whole-army staging berths inside the same objective radius if the nearest assignment conflicts with reserved lanes; exact demand and all shared edges are resurveyed before approval. A full receiving depot no longer deadlocks dispatch when actual food already exists: rated legal routes and physical buffers must be verified, unproved freight lines explicitly distinguished from real throughput, and individual unsupported formations held. Actual urgent rations can follow approved policy routes before opportunistic freight. Held field armies do not fill discretionary travel stock. Construction parties cannot skip beyond a legal freight link just because they carry spare food; supply-legal detours are permitted. Reuse validation of unchanged internally deep-frozen map, roster and permissions only; changed and imported data still checked. Canonical module embedding matches transformed source. No accepted historical data, initial force numbers, production, carrying capacity, movement, freight rules or food consumption changed.

## Actual full-coalition test
Prior isolated maximum nonhostile directional transit/supply/construction rights retained as test-only assumptions. Start turn 43 with all 129 previously surveyed Rhûn depots actually built. Four operations reserve 4,419,690 monthly food for 147,323 field personnel, across 186 freight lines, 2,843 physical edges, 17 producing sites and 50 berths. Edge usage <=100,000; total world monthly production 13,415,322 unchanged. An initial Evil west shortfall of 205,776 rated food/month (with other operations' reservations) was resolved by selecting different legal whole-army berths in the same region. The 3,100 personnel temporarily detached in 31 physical construction crews remain part of the acceptance denominator; their separate 93,000 monthly food requirements are NOT covered by these field quotas.

The first branch advanced actual turns 43–52 with every world standing force fed, then held on turn 53 due to a projected 3,000 food shortage for a 100-person Rhûn construction detachment at an isolated forward site. No starvation month was advanced. The real journal was replayed from turn 43 to the start of turn 51; authorized project metadata re-evaluated against actual sites, without changing historical events, creating food, increasing capacity or accepting neutral aid. The corrected connected-builder restriction prevented the isolation and the actual corrected turn 53 and following months paid all rations.

**Last confirmed actual month advance: turn 58 → 59; 16 consecutive genuine supplied months from turn 43 (replayed prefix and corrected branch), 150,423 coalition personnel and 185,475 world standing daily demand conserved.** At this checkpoint 660 sites exist and 112 of 576 required physical relay/march endpoints remain missing. Last safe preview turn 59 showed 97 missing, but the subsequent end-month was not confirmed.

| Theatre | Inside assigned region turn 58 | Required (all crews included) |
|---|---:|---:|
| Good, Ost-in-Edhil (radius 2) | 37,987 | 47,426 |
| Good, Gundabad (radius 2) | 14,334 | 15,238 |
| Evil, Ost-in-Edhil (radius 8) | 0 | 48,321 |
| Evil, Gundabad (radius 5) | 0 | 39,438 |
| Total | 52,321 | 150,423 |

Every actual advance checked zero group ration deficits, exact personnel, valid state and food conservation. This is **preparation and partial deployment**, not five months after full arrival. Evil corridors remain incomplete. Some Good formations need additional physical berth buffers or departure room, and crews must ultimately be fed inside their respective theatre. No food/transport increase allowed.

## Verification and continuation
23 legacy actual-engine + 61 mocked interface assertions, 17 infrastructure and 16 coordination checks passed on the revised logic, plus full receiving-depot regression distinguishing unproved freight from physical buffer readiness and preserving manual pause. The v72a core and mocked UI ran after final changes; no actual browser acceptance. Full test exercised actual shared food and connected construction. Developer commands: `node evs/browser/verify_v72a_buffer.cjs` and `node evs/browser/verify_v72a_deployment.cjs checkpoint.json scenario.json 2 next.json` (isolated test checkpoint required).

The local executor was interrupted by a permission reset (invalid Windows permission path `file:///workspace`) while the full simulation was still running. Last local checkpoint paths were `work/deploy72-next-save.json` and `work/deployment-scenario.json`; hold branch saved as `work/deploy72-hold53-save.json`. These checkpoint files could not be read or uploaded after reset. Resume last valid local save, finish physical Evil networks, provision and deploy remaining formations including every crew, then require five actual paid months after all arrive. Do not claim Step 9 passed.

Formal M0 100%, M1 85%, M2 85%, M3 72%, M4 78%, M5 52%, M6 0% unchanged.
