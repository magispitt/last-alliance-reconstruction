# Expanded-board supply transactions — 2026-12-05 UTC
Classification GAMEPLAY_ASSUMPTION; M2/M3/M4 research. Draft PR #8 continuation. No frozen historical estimates, accepted playable policies, map controls or engine rules changed. Previous 47-cell JS diagnostic preserved.
 
## Exact artifact recovery
Downloaded previous successful CI artifacts through GitHub: 15341418971 (run46341641984, lower-anduin-resource-ledgers), 15344107375 (run46346147991, caradhras), 15344593114 (run46347603340, northern-resource-ledgers). Extracted locally, not regenerated or guessed. Map 301/674, northern621/1391, 461 allocated/160 withheld. Exact first301 tiles and674 routes equal in both maps; Central existing stock rows preserved. All preset/access ledgers validated for allocation and source conservation. SHA256:
- 301/map/lower_anduin_map_GAMEPLAY.json 164f7b40acae2d576b328b7c69fd030c992246153ef415f2ba88ffa3e0e81096
- 301/hex_resource_ledger.csv 65fc830fa684d60a2fb76e4f491f03f71128f85ca55758780affb6dfb48f0427
- 301/sector_resource_ledger.csv 1c0efaa412742d3cd9238a41f80a12ab847c1e5fc8bf9f1ad5918456a511a0a8
- 621/caradhras_map_GAMEPLAY.json 258e6f83fe4d775d78480d5065202e9a9bbfd83d9fe6b6ac4ed59302c1725d91
- resources/hex_resource_ledger.csv 6361e6fc26f7535a217e1d332d28a57e4d0a2b6f378411c973d52ed5a5754bfc
- resources/sector_resource_ledger.csv 978bd55ad484cf4f0c58accf87a0b72e55fbac3272cbb271170e7117a7ed81e2
 
## Executable method and verification
scripts/research_supply_transactions.py commit bc769b6c2460cbab2d2fcc16affb283e82817202, blob b657639749c931264f6446124ee2ecaf6bc0d643. Python stdlib Edmonds-Karp shared undirected net capacity, sector-specific reserve source arcs, explicit faction-owned local depots, final net-flow path decomposition (not augmenting paths), independent transaction auditor. Each transaction uses source/path/kg compatible in shape with existing physical_supply.deliver. Local stock at demand tile needs no shipment. Audit rejects foreign stocks, unapproved routes, neutral/hostile control, blocked paths, duplicate vertices, overspending shared edges/entry/stock. Total delivered max, not fairness or minimum transportation cost. Atomic whole-period diagnostic: replay on copy, insufficient delivery leaves original unchanged, no invented automatic attrition. This is an independent audit, NOT actual calls into me1990_physical_supply.py. No fiscal, movement, battle, or service-state simulation. Does not optimize prepositioning for future periods; no convoy transit time. Current stock ownership stricter than engine's pooled control stores, no automatic capture or allied rights.
scripts/check_research_supply_transactions.py commit 7c295f143f0613028a36a0502340c12cd14d0403, blob c6c4a94c118c519a3166f89c4d5811227518f2cc. Ran locally with Python and NetworkX 3.6.1 independent max-flow oracle. 166 map cases = 162 normal/entry blocked/local-only combinations across three presets, three access rates and six board-faction combinations, plus4 explicit bridge/siege cases; 24 large-force native-stock stress cases; 36 annual cases; four multiyear runs. All 190 oracle comparisons passed, all transaction replays/conservation passed; 77 ordinary cases full payment (not a test success rate); negative controls deny neutral Dagorlad, reject tampered transaction, unchanged ledger on failure. Python CLI actually executed Central301 example: 561000kg delivered and consumed,21 transactions,21 used edges,0 offmap draw. Committed script and test harness Git blob SHAs verified exact equality with locally executed files. No full engine suite or CI run claimed. Git clone blocked by network DNS; source engine file re-read via connector blob244a61ae5eac2bcda2fd3ed211566c5ed3cd6f69.
Reproduce: extract those three artifacts into root/301, root/621, root/resources respectively; install NetworkX for test harness only; python scripts/check_research_supply_transactions.py ROOT (writes ROOT/results.json); python scripts/check_research_supply_scale.py ROOT (JSON stdout). Planner standalone no dependency. CLI python scripts/research_supply_transactions.py MAP HEX_CSV SECTOR_CSV POLICY_JSON; explicit classification GAMEPLAY_ASSUMPTION, faction, entry, demands (tile->kg), edge_cap,entry_cap, optional preset/access/blocked/cuts/control_overrides. Keep artifact bytes and hashes, not a reconstructed political map.
 
## New opening network results
Central native 1% stocks, monthly demand Gondor561t/Mordor153t, original caps600t/edge1000t/entry. Both 301/621 maps same opening results, because northern territory adds no stocks or routes in their own jurisdiction:
|Scenario|Gondor delivered t|Mordor delivered t|
|---|---:|---:|
|Normal|561|153|
|No offmap draw allowed|561|153|
|Entry hex blocked|561|104.975|
Bridge edge cut: Minas Anor306t and Ithil255t still supplied (47-board Anor69.767t), alternate local depots mitigate. Siege at Ithil: Anor306t/Ithil17.441t only, total323.441t. Normal Gondor local-only21 transactions. These are fixed-period maxima not engine actions. Northern single-site Imladris/ Lorinand1SP monthly25.5t, own site and reserve only, independent stocks excluded; initial Central1% 76.908/36.493t across whole owner incl offmap (different from single sector IM01/LO01). Entry blocked/local only12.688/4.322t; normal monthly full payment. No faction transit agreement.

## Annual and seven-year stock cases
Six30d months plus185d winter, fixed 22/6SP and northern1/1SP. Existing legacy same winter caps vs previously documented equal daily throughput 3700000/6166666kg winter (not adopted historical winter productivity). Central1%:
|Faction|Legacy paid days|Equal-daily paid days|Equal-daily consumed t|
|---|---:|---:|---:|
|Gondor both maps|180|365|6825.5|
|Mordor both maps|365|365|1861.5|
|Imladris621|90|90|76.5|
|Lorinand621|30|30|25.5|
Gondor legacy winter demand3459.5t, max1200t after six paid months, short2259.5t. Mordor winter943.5t met. Imladris month4 available.408t, Lorinand month2 10.993t. At5% Imladris pays full year; Lorinand pays180d but winter only29.473/157.25t. Higher access does not fix Gondor's fixed winter bottleneck. Previously verified seasonal service and scripted 3429 branches remain unaffected; physical-only test does NOT pay fiscal maintenance (existing Roman full-strength annual charge1409/529 tokens vs initial1247/417).
Zero additional harvest and equal-daily caps on301: year1 full for both, Gondor pays90d year2 then max403.242/561t, Mordor120d then63.426/153t. With explicitly repeated full initial conditional annual stocks at start of years2–7 (G8911.742t/year M2536.926t/year), both pay2555d, consume47778.5/13030.5t. No automatic harvest entitlement, no siege, no combat, no fiscal proof. No inference historical seven-year siege size; existing prior seven-year garrison exercise is different.
 
## Corrected-scale and core removal
scripts/check_research_supply_scale.py commit 2b2a407eefa37b7449cad7c0b999d3c6f96f4f3f, blob df23e9c0248f96281499c4c9b796228cdd53b316; locally executed, exact blob match. Nine native preset/access allocation replays identical; 24 Central301 stress cases reallocate source area/cereal x1 or x4 with fixed hex area; remove MO01/MO02 production only as explicit sensitivity. Population not changed within stress test. Concentrate G109567.092... at Osgiliath, Mordor116705 (=half233410 whole establishment, illustrative not historical) at Barad-dur for30d; demands2793.961/2975.978t. At1%:
|Scale|Faction|Core excluded|1kt entry delivery t|3kt entry delivery t|
|---:|---|---|---:|---:|
|1|Gondor|no|2234.884|2793.961|
|4|Gondor|no|2234.884|2793.961|
|1|Mordor|no|1996.317|2536.926|
|4|Mordor|no|1996.317|2975.978|
|1|Mordor|yes|1642.250|2038.225|
|4|Mordor|yes|1642.250|2975.978|
At5% 1kt entry G2374.420t, M2214.877t or2200t without core;3kt entry full demands in each case. Scale correction cannot bypass local bottlenecks, but greater reserve helps when entry capacity increased. No evidence actual entry capacity, no real crop surplus, no new historical or game adoption. Full model integration through delivered-grain override remains conditional.
 
## Next
Prioritize actual adapter into player-order/referee phase API (call existing deliver on copy, respect already-used shared capacity and actual phase/actor/ownership; separate prepositioning and shortage adjudication), real 301 board command replay and fiscal regression. Then independently authorised coalition transit/food transfer rather than Independent stock pool; separate northern mobilisation from opening. Source-grade transport capacity and annual extraction unknown. Avoid redundant 47-cell static tests or inventing new game assumptions. M0–M6 unchanged100/85/85/72/78/52/0. No CI dispatch or merges.
