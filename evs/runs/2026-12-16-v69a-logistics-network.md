# EVS v69a — automation milestone 2 follow-up (2026-12-16)

Status: incremental verified release. Full-coalition five-consecutive-month acceptance **not met**; milestone 3 not begun.

## Changes
- Directional, explicit depot construction permission requires nonhostile relations plus transit and supply. Physical army must occupy build hex; foreign depot belongs to host and starts with zero production and stock unless existing food is transferred. No historical ledger, geography, resource production, freight edge capacity, or transport range changed.
- Independent legal corridor surveys, production-constrained shared-edge max-flow capacity surveys, regional operation capacity survey, real army builder assignments, persistent blueprints and automatic fixed-path recurring freight activation only after relay endpoints physically exist. A survey is not a shipment guarantee. Leave appropriate builders unassigned or detach them through the ordinary conserved split order.
- Supply-aware staging and forward movement, configurable ordinary-foot detachment sizing (default 3 edge equivalents for new plans, old saves retain compatibility), minimum ration provisioning and month hold for every army/garrison including unassigned/paused groups. Referee can explicitly disable hold; ordinary direct month orders remain authoritative.
- Indexed validation, immutable shared geometry/genesis snapshots, indexed roster demand, pass-local graph cache and targeted route searches. Opening reconstructed locally in ~4.2s versus ~50s prior. Intermediate first preview 20.2s versus prior 92.3s, not a controlled identical-order benchmark.
- Source package built from the v68a offline player and exact statically linked changes in canonical strategic_campaign.cjs/unified_roster.cjs. No tactical changes.

## Acceptance tests (actual engine; independent disposable scenarios)
Full scenario: 150,423 standing coalition personnel, 62,664 Good and 87,759 Evil; 185,475 world standing food-demand units conserved. Explicit hypothetical maximum-access grants (4,122 additional lawful directional transit/supply/construction grants, not live historical relationships). Nearest theatre, Good radii 2/2 and Evil 8/5 at Ost-in-Edhil/Gundabad, no direct opposite-coalition permissions. Opponents do not contribute food. Monthly edge cap 100,000 and range 12 remain unchanged.
 
| Final v69a combined run | Assigned | Reached regional radius in held turn 2 |
|---|---:|---:|
| Good Ost-in-Edhil | 47,426 | 27,521 |
| Good Gundabad | 15,238 | 14,734 |
| Evil Ost-in-Edhil | 48,321 | 12,479 |
| Evil Gundabad | 39,438 | 0 |

Combined final run: two months actually advanced, zero actual ration deficits; 638 preview orders and 140 constructed depots. Turn 2 held due to four Rhûn detachments (47,380 + 3 × 95,940 = 335,200 food projected deficit). No hostile contact yet. Intermediate v69b variant (not release) achieved all 62,664 Good within their regions and 25,673 Evil west, zero Evil north, four safe advances then a 117,513 Rhûn ration gap. Later strict movement/berth checks avoid unsupported movement fallback; the final result is not equivalent to that intermediate result. Neither is five full months concentrated.

Rhûn corridor test: conserved 100-person construction party physically built nine requested relays by turn 16, then a 3,000-person column reached hex 103,-34 (within five hexes of Gundabad) at turn 24 and sustained five actual consecutive month ends through turn 29. Other standing forces remained supplied. This is not a full-coalition deployment.

Rhûn capacity survey: 39,438 personnel require 1,183,140 food/month; source budgets 600,000 and 583,140 from actual existing production, 18 flow paths, 129 missing physical relay sites, 12 actual 100-person builder detachments (from existing armies), 100,000 maximum shared-edge capacity. Survey found the nominal total in 165ms. At end of 32 preparation cycles (turn 31 preview), 108/129 projected sites constructed, two builder projects stalled (7/18 and 4/14); zero actual ration deficits in preparation. The blueprint is not an operational capacity promise; the remaining 21 depots, actual independent lane deliveries, troop allocation by berth, and full standing deployment still require verification. In particular the survey's divisible food quotas require feasible whole-person allocation. No artificial food or throughput adjustment.

## Verification
- 23 actual-engine regression checks, including five Northmen ration payments (arrival second month), shared edge limits, conservation, normal freight cap and authoritative replay.
- 38 focused assertions: directional construction grant and hostile rejection, zero-stock/zero-production host depot, earlier snapshot untouched, two edge-disjoint routes, actual builder dispatch, unassigned force hold equal to disposable actual shortage.
- Fixed-path network activation, serialized replay and regional operation capacity survey passed separately (70,110/70,110 food/month surveyed in a small test).
- 57 mocked DOM/Canvas integration checks, 1,154 paint calls. This is an interface event harness, not live browser visual acceptance.
- Reproduce with bundled browser code and node tests in evs/browser; stress fixture scripts in evs/browser/tests/v69a-corridors. No saved live campaigns changed.
 
## Next required work (still automation milestone 2)
Fix stalled builder assignment and path/berth sequencing; complete physically built independent network and ensure each staging location and donor actually sustains assigned whole armies; prepare infrastructure before dispatching full columns. Repeat full combined test until every assigned force is in region and five consecutive month ends have zero deficits. Do not bypass ration hold or modify production/edge capacity to pass. Distinguish capacity survey, physical infrastructure, actual monthly delivery, and final arrival acceptance.

Formal historical project maturity retained: M0 100%, M1 85%, M2 85%, M3 72%, M4 78%, M5 52%, M6 0%. Separate from automation milestones 1–4.
