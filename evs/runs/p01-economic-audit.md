# P01 — economic opening audit and approval decision

**17 December 2026 | Design/audit complete; policy NOT approved or implemented.**
Controlling [17-prompt roadmap](../ROADMAP.md). Audited the verified EVS v81a opening at source commit `0495c5ed22f6c4b87057a1bd86cafba8ed84440a`, not a hypothetical full-muster roster or a modified save.

## Executive decision

The engine is not deliberately modeling Harad as a land without food. Its opening imports zero from the v43g military-market column at all three Harad homes. With zero market, v81a seeds zero stock and activates no ordinary formations there. Across the opening, this same input failure/coverage gap affects 11 of 42 home depots (nine military-home factions). The earlier geographic economic model gives every one of these home owners a positive population and grain proxy; all 11 have positive legacy staged headcounts and actual ordinary personnel. Nothing in these inputs documents a deliberate famine, blockade or zero-supply scenario. Thus these zeros are strongly supported **model artifacts**, although the specific upstream cause of each zero (mapping, conservative inclusion, missing coverage, or another input decision) remains unproven. Do not claim a historical quantity or invent a farm at each site.

Recommend a single military-procurement floor equal to **50% of the capped legacy staged force's monthly person-food requirement**, keeping any higher existing market. Keep the v81a physical roster, standing formations, recruitment limits, geographic control, relations and movement rights exactly as-is. Keep the original conservative opening selectable and preserve old save replay. Introduce the adjusted economy only as an explicitly named alternative new opening, after approval. No mobilization or army launch occurs merely because food is seeded. P02 is gated by Angus's explicit numerical approval; P03 must then test actual deployment.

## Evidence and reproducibility

- [v81a source](https://github.com/magispitt/last-alliance-reconstruction/tree/0495c5ed22f6c4b87057a1bd86cafba8ed84440a/evs/browser) and [expedition verification](v81a-reserve-expedition-report.md). The audit loads the v81a bundle directly and calls `EVS.open()` once, reading the actual resulting state, data ledger and `v43g_site_mobilization.csv` embedded source. The v43f reserve-candidate schema and v43g source identify homes, reserve people, earlier daily SP, legacy/hybrid markets and staged targets. The v47a conserved physical roster, with v63/v64 restored map/home allocation, is authoritative for actual people and assets. No use of old reserve numbers as a new physical roster.
- [Site audit CSV](p01-site-audit.csv): every site, exact current hex, terrain, historic reference hex/region, original military-market inputs, recruit cap and already recruited, actual inactive/active/ordinary personnel, local groups, depot and army food, storage, current physical demand, net production, release turn, proxy evidence and alternative policies. [Faction audit CSV](p01-faction-audit.csv): all 67 faction identities, food, recruitment and person/creature/hardware census, map land hexes, home/conditional/relief classification, evidence and alternatives. `q00` = original, `q25`, `q50`, `q80` = sensitivity scenarios, not saved game inputs. A faction with no economic home is explicitly distinguished from an economic home with zero production.
- [Geographic v22 reference snapshot](p01-geographic-v22-reference.csv), sourced from Angus's project Library file `geographic_economy_v22.csv`, version 1, dated 2026-12-10 ([original](https://chatgpt.com/library?file_id=libfile_72c1459523b48191955ed480b43a0175&account_id=personal)). This is the project's older relative economic proxy, not a primary historical census or physical food table. Crosswalk is explicit in diagnostic; the same aggregate may appear in multiple faction and site rows for evidence only. **Never sum duplicated geographic proxies.** The shared keys Harad, Longbeard Dwarves, Northern Orcs, Native Eriador Men and Enedwaith/Dunland are especially important. Hostile Mountain Men uses the related White Mountains proxy, not a precise boundary match. Map-only southern Westlands umbrella has no direct one-to-one v22 row; its constituent regional identities do not imply a second economy. Conditional proxies need not have an exact geographic match.
- Run from repository root: `node evs/benchmarks/p01_economic_audit.cjs evs/browser evs/runs evs/runs/p01-geographic-v22-reference.csv`. It reads the sources, writes the two CSVs plus an optional detailed local JSON and prints calibration/summary; it **does not change game sources or state**. Tested against the exact v81a bundle: assertions pass for 67 factions, 72 sites, 42 homes, 11 zero homes, source market equality, all 31 opening groups' demand and stock attribution, baseline stock conservation at every home, positive grain/resident evidence for each home, positive legacy and ordinary pool for each zero home, and no negative local monthly operating margin. Candidate policy preserves existing higher markets, conserves genesis stocks including already loaded armies, stays within storage, and leaves all non-home site numbers unchanged. This is a read-only numerical audit, not an implemented opening regression or a verified expedition.

## Opening mechanics and diagnosis

The v55a opening used by current campaign source (`engine-campaign.js`, lines 1692–93 and opening around 1731–44) reads `Hybrid conservative monthly market` directly as monthly food P; opening site seed = 2P; storage capacity = max(100,000, 4P). The old reserve count establishes a recruitment cap. At genesis the standing foot screen can activate only when production and `Hybrid staged people` are positive; headcount is capped by that target, floor(P/60) and actual candidate lots. Formed troops carry 60 person-days, drawn from the site's seed. All actual opening groups consume one food/person/day; creature consumption is 2/day, hardware 0, 30 days/month. The original monthly production is therefore a physical ration abstraction, not the older `Daily SP` figure (a different financial/cost abstraction). No valid physical-food conversion from old SP or grain proxy is established.

Home totals: 42 sites in 30 military-home factions; 31 productive sites, 31 standing groups, 185,475 active and 856,525 inactive personnel at those homes. Monthly production 13,415,322; standing demand 5,564,250, no negative local margin. Opening depot stock 15,702,144 plus groups' carried stock 11,128,500 = 26,830,644 (exactly 2P). Storage 54,886,408 at homes; reference recruitment cap 1,040,365, already recruited 185,475. The overall surplus does not make zero-market faction reserves deployable: they cannot receive foreign food without a lawful network. The old reserve count, raw current inactive personnel and current ordinary foot eligibility are materially different and cannot be conflated.

| Classification | Count | Treatment |
|---|---:|---|
| Zero-production true military homes | 11 sites / 9 factions | Correct via common floor (not per-faction exceptions). Positive old grain proxy + legacy staged force + actual ordinary lots. |
| Positive military homes | 31 sites | No existing-demand deficit. Six fall below recommended floor, so the same rule applies; 25 unchanged. |
| Conditional independent stock proxies | 28 sites / 28 identities | No independent ordinary home economy or opening active demand. Retain zero production/stock and 60,000 storage; role-specific/conditional availability remains. No fabricated independent economies for creatures, heroes, entities or off-map networks. |
| Delayed Númenórean relief | 2 sites / 1 faction | Keep release turn 84 and zero opening production/food; both have 600,000 storage, delayed reserves of 6,489 and 3,244 personnel. Do not activate prematurely. Future relief logistics remain their own question. |
| Map-only territory identities | 8 factions, no sites | Preserve geography and no dedicated autonomous muster/market. Some are umbrellas already containing military-home children. No double-counting or automatic access rights. Independent military establishment would need source-grounded scenario work. |

Map-only identities (traversable owned hexes): Forodwaith 3,439; Men of Minhiriath and Enedwaith 482; Druedain 637; Native Men of the Southern Westlands 1,998; Longbeard Dwarves 635; Fangorn Ents 68; Northern Orcs 198; Entwives of the gardens and Dagorlad 341. Recovered ownership is not always a direct match to economic households, and some home owners hold only an anchor hex. Basing production on current owned hex count alone would reproduce the problem or assign resources twice. Neutral territory and uncertain or disputed boundaries remain just that.

### Why zero is not evidence of absent food

| v22 geographic identity (shared where appropriate) | Resident proxy | Grain proxy | v81a zero military homes |
|---|---:|---:|---|
| Harad | 6,809,049 | 1,602,076 | Near Harad; Far Harad ×2 |
| Blue Mountains Dwarves | 93,117 | 7,367 | Blue Mountains |
| Longbeard Dwarves | 291,002 | 14,920 | Iron Hills; Khazad-dûm; Northern Longbeards |
| Northern Orcs | 68,423 | 7,514 | Iron Hills Orcs; Northern mountain Orcs |
| Lorinand | 65,075 | 11,178 | Lórinand ×2 |

The proxy cannot directly establish edible military surplus, climate, seasonal harvest, civilian use or historical trade. Low dwarven grain is compatible with procurement, husbandry or trade rather than automatic starvation, but mining output itself is not edible. Orc food source likewise not quantitatively resolved. This policy explicitly abstracts minimum pre-existing homeland military procurement at home depots (which may include local trade already abstracted historically), not creation of transport rights or fictitious runtime transfers. It does not convert another faction's stocks into free food or claim that a dwarf or Orc faction can feed an unlimited expedition.

## Candidate numerical policy and calibration

For each of the 42 already existing military homes, set:

- `L` = v43g Legacy staged people; `R` = v43g Reserve people; `A` = current conserved ordinary personnel allocated at that home and already formed there (ordinary non-role-stock personnel; cavalry riders count as people, not their mounts).
- `B = min(L, R, A)`. This caps the old staged expectation by both prior recruit limit and actual ordinary local headcount. Never sum a v22 regional proxy at multiple homes; actual lot allocation provides the split.
- `P_new = max(P_v81a, floor(30 * q * B))`, with recommended `q = 0.50`.
- `depot_stock_new = depot_stock_v81a + 2*(P_new - P_v81a)`; army food stays identical. Combined site + local army genesis food = 2P_new, not 2P_new additionally on top of existing army food. Storage = max(original capacity, 100,000, 4P_new); retain the existing 60-day seed and 120-day storage proportions rather than inventing new ratios.
- Keep already-recruited and standing troops exactly unchanged. **Do not rerun genesis recruitment with higher production**: in P02 preserve the original opening muster amounts and formation IDs. Revised resources must be recorded in the new genesis, not added to an existing save or supplied by runtime transactions without provenance. Monthly output, transfers and construction use the normal conservation rules; preserve no unauthorized routes, economic exception, arbitrary resources, territory change, or reserve release.

Why 50%? On the 31 positive v81a homes, measured `P/(30*L)` quartiles are 0.796 / 1.000 / 1.209 (linear interpolation); `P/(30*R)` quartiles 0.331 / 0.536 / 0.586. A 0.50 floor is below even the lower quartile of old staged-force values and further bounded by actual ordinary personnel. This is conservative relative to the current scenario's practice, not a statistically estimated historical harvest rate. A strict 0.25 and a lower-quartile-like 0.80 provide a useful sensitivity bracket. Maintaining larger existing production avoids destabilizing already functioning theaters; the floor also handles unusually low positive figures in exactly the same way as zeros.

| Policy | Changed of 42 homes | Monthly food | Increase vs v81a | Depot stock | Storage | Local surplus foot-equivalents | Initial additional foot upper bound |
|---|---:|---:|---:|---:|---:|---:|---:|
| Original v81a | 0 | 13,415,322 | 0 | 15,702,144 | 54,886,408 | 261,698 | 232,447 |
| q=0.25 | 13 | 13,931,541 | +516,219 (+3.85%) | 16,734,582 | 56,170,240 | 278,903 | 249,652 |
| **q=0.50** | **17** | **14,583,543** | **+1,168,221 (+8.71%)** | **18,038,586** | **58,547,872** | **300,637** | **271,386** |
| q=0.80 | 19 | 16,391,444 | +2,976,122 (+22.18%) | 21,654,388 | 65,750,960 | 360,897 | 330,763 |

Definitions: local surplus foot-equivalent = sum of per-home max(0,floor((P - already active monthly demand)/30)). Initial additional foot upper bound = sum of per-home min(raw inactive ordinary foot lots, remaining recruit cap, floor(max(0,depot food - 30 days current garrison demand)/60)). A mounted cohort may need rider plus mount food, and real muster must obey whole-unit composition, builders, actual recruit rules, physical capacity, reserve authorizations and lawful route. These are independent local arithmetic ceilings, **not** expedition forecasts or suggestions that every eligible army can march at once. Existing armies retain their 60 days carried stock; no current active garrison demand. All supply inside columns remains separate from depot stock.

### Decision-ready faction table (all 30 home owners)
| Military home faction | Homes / zero | v81a monthly food | Proposed monthly food | Existing monthly demand | Proposed depot stock | Proposed capacity | Initial extra foot ceiling |
|---|---:|---:|---:|---:|---:|---:|---:|
| Lindon | 2 / 0 | 1,376,008 | 1,376,008 | 687,960 | 1,376,096 | 5,504,032 | 22,934 |
| Eregion | 2 / 0 | 371,203 | 376,599 | 164,010 | 425,178 | 1,506,396 | 2,518 |
| Greenwood | 3 / 0 | 840,916 | 882,030 | 420,420 | 923,220 | 3,528,120 | 15,386 |
| L├│rinand | 2 / 2 | 0 | 27,855 | 0 | 55,710 | 200,000 | 928 |
| Khazad-d├╗m | 1 / 1 | 0 | 38,790 | 0 | 77,580 | 155,160 | 1,293 |
| Northern Longbeards | 1 / 1 | 0 | 39,375 | 0 | 78,750 | 157,500 | 1,312 |
| Iron Hills | 1 / 1 | 0 | 39,375 | 0 | 78,750 | 157,500 | 1,312 |
| Blue Mountains Dwarves | 1 / 1 | 0 | 28,320 | 0 | 56,640 | 113,280 | 944 |
| Mainland N├║men├│reans | 1 / 0 | 37,170 | 37,170 | 18,570 | 37,200 | 148,680 | 620 |
| Native Eriador Men | 3 / 0 | 1,037,520 | 1,037,520 | 518,760 | 1,037,520 | 4,150,080 | 17,292 |
| Bruinen valley local inhabitants | 1 / 0 | 16,560 | 16,560 | 8,280 | 16,560 | 100,000 | 276 |
| Calenardhon allies | 1 / 0 | 66,960 | 66,960 | 33,480 | 66,960 | 267,840 | 1,116 |
| Lower Anduin Men | 1 / 0 | 669,600 | 669,600 | 334,800 | 669,600 | 2,678,400 | 11,160 |
| Men of An├│rien and Ithilien | 1 / 0 | 342,000 | 342,000 | 171,000 | 342,000 | 1,368,000 | 5,700 |
| Western coastal Men | 1 / 0 | 266,400 | 266,400 | 133,200 | 266,400 | 1,065,600 | 4,440 |
| Harondor Men | 1 / 0 | 34,560 | 34,560 | 17,280 | 34,560 | 138,240 | 576 |
| Central Anduin frontier Men | 1 / 0 | 2,160 | 2,160 | 1,080 | 2,160 | 100,000 | 31 |
| Native peoples of future Umbar | 1 / 0 | 243,360 | 243,360 | 121,680 | 243,360 | 973,440 | 4,056 |
| Northmen | 2 / 0 | 218,880 | 218,880 | 36,720 | 364,320 | 875,520 | 2,760 |
| Dunlending ancestors | 1 / 0 | 595,440 | 595,440 | 297,720 | 595,440 | 2,381,760 | 8,873 |
| Men of Eryn Vorn | 1 / 0 | 64,080 | 64,080 | 32,040 | 64,080 | 256,320 | 1,068 |
| Hostile Mountain Men | 2 / 0 | 89,269 | 222,480 | 44,610 | 355,740 | 889,920 | 5,929 |
| Dorwinion | 1 / 0 | 528,480 | 528,480 | 264,240 | 528,480 | 2,113,920 | 8,808 |
| Rh├╗n | 2 / 0 | 3,782,880 | 3,782,880 | 1,183,140 | 5,199,480 | 15,131,520 | 66,342 |
| Khand | 1 / 0 | 1,239,026 | 1,239,026 | 278,850 | 1,920,352 | 4,956,104 | 32,005 |
| Near Harad | 1 / 1 | 0 | 41,670 | 0 | 83,340 | 166,680 | 1,389 |
| Far Harad | 2 / 2 | 0 | 615,975 | 0 | 1,231,950 | 2,463,900 | 20,532 |
| Mordor | 2 / 0 | 1,592,850 | 1,592,850 | 796,410 | 1,592,880 | 6,371,400 | 26,548 |
| Northern mountain Orcs | 1 / 1 | 0 | 132,000 | 0 | 264,000 | 528,000 | 4,400 |
| Iron Hills Orcs | 1 / 1 | 0 | 25,140 | 0 | 50,280 | 100,560 | 838 |

The complete CSVs include all 37 other (non-home) identities and location-level values, including conditional assets and map-only factions. For all unchanged military-home factions the proposed monthly market and depot stock remain identical to v81a.

### Harad and the user's Umbar acceptance case

Near Harad: 44,028 inactive personnel, 31,687 ordinary foot, 13,604 recruitment cap; proposed market 41,670/month, stock 83,340, storage 166,680, initial extra foot ceiling 1,389. Far Harad: 55,117 inactive personnel, 40,208 ordinary foot, 84,698 reference cap (larger than actual personnel), proposed aggregate market 615,975, stock 1,231,950, storage 2,463,900, extra foot ceiling 20,532. Far Harad home-12's old staged 46,409 is bounded by 35,578 ordinary actual local personnel, hence 533,670/month; home-13 contributes 82,305/month. Combined 657,645/month and 1,315,290 opening depot food, allowing at most 21,921 additional 60-day-provisioned foot at the existing homes, before engine checks. The low alternative q=0.25 permits 10,959, q=0.80 permits 34,190 by the same arithmetic. It cannot mobilize all Haradrim in one click merely because there are 99,145 inactive personnel: some are mounted, special, not currently eligible or exceed local authorized recruitment cap. Nor does it make the Umbar march legal: native Umbar is separate territory and existing initial permission set is not altered.

### Trade-offs and decision gate

A richer production model (civilian subsistence, actual arable geography, harvest seasons, dwarven trade, different transport, prices) might produce more historically differentiated supplies. Present v22 proxies and recovered political geometry do not identify a defensible physical conversion or supplier at each anchor. Computing food from contemporary ownership polygon area would likely punish fragmented geography and count umbrellas twice; multiplying grain/fiscal potential by a guessed universal coefficient would equate unlike old units and economics. Directly raising production only in Harad would be arbitrary and perpetuate the same issue elsewhere. The proposed *minimum* procurement capacity is traceable, uniform and reversible while retaining current economic differentiation and scarcity above the floor. Its downside is using a military estimate as a proxy for minimum military food availability, not an independently reconstructed civilian economy. If an independent military-economic historical model is desired, defer a separately scoped, evidence-grounded calibration rather than expand P02. Food at dispatch and depot construction costs still need physical network simulation.

**Approval required before P02:** Select q=0.25 (strict), **q=0.50 (recommended)**, or q=0.80 (more generous), retaining two months opening food, four months depot storage (100,000 minimum), existing opening force activation, unchanged rights/roster and explicit optional new scenario. A different number or economic method is welcome but requires revising the audit before implementation. Do not treat earlier approval of the roadmap as approval of this policy.

**P01 result:** Audit and decision-ready data complete; diagnostic assertions passed. No opening, game code, release or existing campaign changed. No P02/P03 work attempted.
