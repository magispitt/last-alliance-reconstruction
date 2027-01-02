# P02D — demand-derived domestic opening resource candidate

**Scoped checkpoint complete, 2026-12-19; owner decisions still open before P02E.** This is a data/algorithm candidate, not a playable opening, no live events generated and no scenario or save replay changes. P02D consumes the verified P02A/P02B/P02C inputs and P01 exact cohort-hex register, reads the repository's owner decisions, and evaluates both value- and population-based splits without selecting either. Baseline branch read at c0b52338f7ca05e2fb6c4d3018bc257a292beeff, owner decision file blob 0629a0229bbbe658b1254ca047e786b18ecb9bc4. Browser files remain in Claude's separate lane. [Owner decisions](owner-decisions-2026-12-19.md).

## Executive result

| Resource | Coupled value share | Population share |
|---|---:|---:|
| Existing home sites | 42 | 42 |
| P02C relay candidates | 57 | 57 |
| Proposed local Dol Guldur depot | 1 | 1 |
| Total sized nodes | 100 | 100 |
| Mobile formations | 141 | 141 |
| Mobile personnel (includes newly fielded chariot crews) | 1,041,952 | 1,041,952 |
| Mobile creatures (includes purchased draught) | 122,653 | 122,653 |
| Active home creatures (Mordor werewolves) | 24 | 24 |
| Mobile hardware | 1,623 | 1,623 |
| Monthly SP issue, existing scope preserved | 168,719,984 | 168,719,984 |
| Additional proposed issue, formerly unissued Dol Guldur | 106,207 | 106,207 |
| Total candidate monthly military issue | 168,826,191 | 168,826,191 |
| Monthly actual active ration demand | 38,619,180 | 38,619,180 |
| Recurring ration-only margin | 130,207,011 | 130,207,011 |
| First issue draught purchase debit | 1,690,560 | 1,690,560 |
| First issue margin after ration and purchase | 128,516,451 | 128,516,451 |
| Initial carried SP (current month + protected next month) | 77,235,480 | 77,235,480 |
| Opening depot SP envelope | 373,064,453 | 372,898,605 |
| Total physical starting stock SP (depots + carried, counted once) | 450,299,933 | 450,134,085 |
| Total proposed depot storage SP | 551,957,285 | 551,640,054 |
| Concentration / representative split / total finite scenarios | 190 / 13 / 203 | 190 / 13 / 203 |
| Controlled opening POI hexes with local regional finite itinerary | 120 / 120 | 120 / 120 |
| Selected service-node steady replenishment screens failing | 126 / 190 | 125 / 190 |
| Controlled POI service-node steady screens failing | 89 / 120 | 89 / 120 |
| Rooted regional ration deficits (aggregate) | 0 | 0 |

**No economic output has been increased.** Dol Guldur adds formerly unissued, already-included P01 economic value at its own proposed local depot; this changes the fraction of approved output that can be issued, not the output itself. The extra issue is conditional on approving the local candidate. There are no inter-component transfers, invented roads, diplomacy, stock gifts or new recruits. All 48 administrative reserves and all other conditional/delayed source lots remain unchanged.

The 373 million SP depot envelope is the sum of site-specific conservative maxima across alternative simultaneous full-regional concentration and return scenarios, **not** a GDP multiplier, a minimum stock proof, an historical claim or authorisation to grant unlimited stock. Opening carrying and depot stock are separate explicit pre-campaign endowments; the draught purchase is not free. The very large envelope should be reviewed before integration. Indefinite repeated movement or staging is **not** proved: 89 controlled POI service nodes cannot replenish an entire regional active roster every month using the selected paths even though the regional allocation suffices in aggregate. A finite stock endowment cannot cure an indefinite throughput deficit.

## Khand: physical draught purchase

Khand's 1,174 held chariots (1,166 ordinary, 8 command) are paired with their original 2,348 already-mobilised crew. Two draught animals per vehicle is the engine-supported minimum; the alternate four-horse requirement is priced and rationed as a sensitivity, not assumed necessary. The 35,184 cavalry riding horses remain paired with their original riders. New draft lot/cohort identifiers are distinct and explicitly scenario-purchased; no prior source-lot counts change. The minimum candidate forms one additional legal slot-limited group, 5,870 physical slots (1,174 vehicles + 2,348 crew + 2,348 draught animals).

The pinned v81a strategic engine's draft registration needs a physical stock ID and evidence, not a SP purchase price. The available reference pricing table is tactical points, not an SP market price; no strategic animal price, freight toll, depot upkeep charge or separate capital construction SP price was found in the pinned rule implementation. **Proposed gameplay price: 720 SP per draught animal**, equivalent to one campaign-year (12 x 30 days) of existing creature upkeep (2 SP/day). This is a transparent scenario accounting parameter, not a historical animal price. Owner approval of that proposed price is still required before live integration. Book a first-issue military allocation liability at opening, then debit that issue exactly once before the credit is spendable; do not present a free opening purchase or recharge every turn. Both candidates include their ongoing food upkeep.

| | Two-horse candidate | Four-horse sensitivity |
|---|---:|---:|
| New draft animals | 2,348 | 4,696 |
| Purchase SP | 1,690,560 | 3,381,120 |
| Extra monthly creature demand SP | 140,880 | 281,760 |
| Total Khand monthly issue SP | 20,967,973 | 20,967,973 |
| Revised total monthly rations SP | 5,848,920 | 5,989,800 |
| Margin after rations SP | 15,119,053 | 14,978,173 |
| First-issue margin after purchase SP | 13,428,493 | 11,597,053 |
| Ration-margin affordability ceiling SP per animal | 6,439 | 3,189 |

The affordability ceiling is arithmetic, not a proposed price or authorisation to spend the entire margin. The two-horse candidate is fully sized; the four-horse alternative is a conserved package plus purchase/upkeep sensitivity, not a second full network sizing. Marching hardware still needs feasible transport evidence under the current engine; actual wheel/terrain and planner acceptance remain P04–P08.

## Regional apportionment — choose one basis

Using the exact P01 source rows for each P02C domestic component rather than legacy home labels, apportion the total personnel with largest remainder; split original compatible packets by the same weights, preserve all primary-companion role/lot quantities, then correct integer personnel rounding with homogeneous one-person ordinary foot packets only. Existing local anchors are retained when a portion stays in its original region. New formations have the same P02B physical-slot cap; no cavalry mounts are detached and no person is created or lost.

| Faction / component | P01 included value tGVE | P01 population | Prior mobile personnel | Value-share candidate | Population-share candidate |
|---|---:|---:|---:|---:|---:|
| Northmen home-35 (100,-1) | 630,626.345 | 593,170.153 | 8,696 | 2,904 | 5,076 |
| Northmen home-36 (123,10) | 1,432,136.252 | 516,795.561 | 802 | 6,594 | 4,422 |
| Hostile Mountain Men home-40 (76,28) | 92,310.749 | 87,129.601 | 9,168 | 643 | 659 |
| Hostile Mountain Men home-41 (100,27) | 2,490,093.597 | 2,288,042.331 | 8,808 | 17,333 | 17,317 |
| Lórinand home-21+22 (100,1) | 61,507.711 | 62,994.587 | 4,378 | 2,456 | 2,169 |
| Dol Guldur (111,-1, depot candidate 115,-4) | 48,147.538 | 64,136.314 | 0 | 1,922 | 2,209 |

Totals exactly 9,498 Northmen, 17,976 Hostile Mountain Men and 4,378 Lórinand. The [regional apportionment CSV](regional-apportionment.csv) also shows creatures and daily SP before/after. Each region can support its own apportioned ration demand in aggregate:

| Faction / component | Monthly SP issue | Value monthly demand / margin | Population monthly demand / margin |
|---|---:|---:|---:|
| Northmen home-35 | 1,391,087 | 147,900 / 1,243,187 | 258,360 / 1,132,727 |
| Northmen home-36 | 3,159,124 | 335,400 / 2,823,724 | 224,940 / 2,934,184 |
| Hostile Mountain Men home-40 | 203,626 | 19,290 / 184,336 | 19,770 / 183,856 |
| Hostile Mountain Men home-41 | 5,492,853 | 519,990 / 4,972,863 | 519,510 / 4,973,343 |
| Lórinand main component | 135,677 | 76,200 / 59,477 | 67,050 / 68,627 |
| Dol Guldur proposed local | 106,207 | 59,460 / 46,747 | 68,610 / 37,597 |

**Recommendation (not selected): coupled value.** It aligns regional distribution with the approved unified economy and 2.25% military allocation. A population split is also valid and may better reflect recruitment geography. Northmen are the major practical difference. The owner expressly reserved this decision; the versioned manifest has selectedVariant = null. Neither variant moves armies between regions in play: these are pre-campaign scenario musters only.

### Unissued economy and additional isolated territories

- Dol Guldur has 43 included source rows assigned to Lórinand, all previously unissued for lack of connected own/constituent home. 48,147.537961 tGVE, 64,136.314 residents, 1,274,493 annual SP and 106,207 monthly SP at the approved formula. One other nonplayable row is withheld. Proposed independent domestic node at (115,-4), same actual controlled passable geographical marker, not a claim of a dated fortress. Neither existing home connects to it. Without this conditional node and allocation the prior Lórinand ration margin is only 17 SP/month. No new economy invented.
- **Important additional owner decision:** Umbar's isolated 138-cell component holds 240 included source records, 520,619.041201 residents and 1,036,068.709649 tGVE; currently unissued. At identical rate this would allow 2,285,445 SP/month at an optional local depot, highest included value passable unoccupied own hex (91,91). Its present main home component has 13,704 mobile personnel and 6,914,758 SP/month; an analogous redistribution would yield 10,300 main / 3,404 isolated by value or 9,739 / 3,965 by population. No new depot, issue or redistribution is activated in either sized candidate because Umbar was not in the named owner decision. This is a proposed extension for owner review, not silent withholding. Rhûn's six-cell detached component has zero source rows and no named POI; no invented economy or depot.
- 302 previously included source records remain unissued: 1,308,184.273737 tGVE (including Umbar), 713,383.513817 residents. 3,407 withheld records remain withheld. The manifest lists all unissued source actors/reasons and raw row IDs. P01 source values/people are conserved exactly.

## Economic catchments and issue

For all 26,659 P01 register rows, preserve exact micro-tGVE/population, source hex, economic actor, prior authorised recipient and resulting allocation scope. Use deterministic multi-source shortest round-trip movement-point distance on actual same-owner passable unblocked domestic cells to assign already-issued eligible own economic records to the nearest authorised candidate node. Retain the prior P02A site for constituent/umbrella account rows or foreign/exceptional assigned geography, rather than widen their existing rights. Commerce is the approved unified economic abstraction; no extra military transit through those source territories is asserted, and every freight path in this screen is own territory. 22,907 already-issued source rows retained (10,554 reattributed to different own domestic nodes, 12,353 to original nodes); 43 Dol rows separately proposed; 302 included unissued and 3,407 withheld remain explicit.

Preserve **every original P02A parent site's exactly rounded annual and monthly SP credit** and allocate it once to its new receivers using integer largest remainder on attributed value, with annual residual SP separately apportioned. This avoids increasing or losing credit simply by creating more nodes. Old total 2,024,640,061 annual / 168,719,984 monthly SP unchanged (253 whole annual unissued SP remain unissued; exact fractional residual stays with original parent). Dol's proposed issue derives independently using the same rate on its existing included value, not a supplement to an old site. Proposed totals 2,025,914,554 annual / 168,826,191 monthly. The manifest records the full unique row-to-node ledger and parent issuance records (not a second spendable credit). P02E must persist an issue ID per period and source parent/receiver, not issue from both the aggregate and the source.

## Demand, protection, stock and freight sizing

1. Model the given 30-day calendar and 30 movement points per turn, terrain-dependent daily movement consumption, the existing v81a 60-day logistics target / 30-day reserved current or next month, and 12-edge freight range / 100,000 SP shared monthly edge capacity. In v81a movement spends daily demand per movement point; stationary remaining days consume the rest of the month. A month of simultaneous movement never incurs a second month of upkeep for marching days.
2. Each formation starts with exactly its own daily SP demand times the current month's 30 days plus the next protected 30 days. This is derived from engine ration protection, not a multiple of production. Each group has the same group storage requirement and refills to current+next only when colocated at a node. For a non-depot POI, the group travels/camps through month end on its own rations, then returns to its service node in the following month; replenishes upon return before month end. Longer off-depot occupation is not established. Fixed site service gets a protected month of stock independent of mobile loads.
3. Use selected P02C exact legs (each <=12 edges and <=30 MP both directions) and one conservative full monthly slot per leg; do not claim an optimal ETA, which belongs to P04–P08. All formations depart simultaneously and wait for the slowest to arrive, consume a concentration month/visit, and return to independent home anchors. Test every controlled geographic objective and retained/candidate supply node as a concentration destination (190 distinct target screens). Test one concurrent split to distant objectives for 13 regions with at least two intact formations and targets. Include simultaneous fixed garrison demand.
4. Prior month's gross military issue becomes available at subsequent month start (a conservative staging convention for engine end-month issue); the first issue includes Khand's explicit purchase liability. Local needs get the local issue first. Remaining credit may replenish deficits via the exact selected network routes, sequentially transshipping at nodes, each freight order within 12 edges; every repeated edge use in either direction counts against the same undirected physical monthly cap. No cost-free teleportation of physical goods. Dispatch is stable greedy donor-to-deficit, not a max-flow optimisation over all possible routes or a proof that no other legal corridor can help.
5. For each depot and finite scenario record local loads/service, prior issue actually used, delivered freight, and remaining demand to withdraw from prepositioned stock. Compute the maximum cumulative draw across all alternative scenarios, then add one protected month of that depot's actual fixed site service. Storage must hold this opening stock, one gross monthly issue, and the largest monthly receipt including transshipment. The envelope is conservative: no banking of currently unused issue to reduce the initial endowment; no alternate-corridor optimisation, no multi-link progress in a single turn, no arbitrary output multiplier. Retained unspent fiscal SP remains a finite military credit rather than filling physical storage without limit; P02E must implement that conservation. Unspent SP is not again counted as stock. Finite scenario replay verifies no site/group stock underflow/overflow and no double-count of carried stock. No replenishment cost other than actual rations and draft purchase is specified in existing strategic rules; annual capital/maintenance tariffs were not invented. Opening depots are pre-campaign infrastructure endowments; later construction and upkeep must consume actual finite resources and obey existing permissions.
6. Separately screen monthly indefinite replenishment of entire regional roster at each service node with no drawing from the startup endowment. All regions afford aggregate rations (with Dol locally proposed) but 89/120 controlled POI service-node concentrations fail on selected shared freight paths. A visit spur itself cannot sustain an indefinite stationary camp even if its service node passes. These are unresolved selected-network throughput failures, not findings of intrinsic impossibility across all possible legal routes. For selected routes with repeated deficit, a larger finite stock only postpones depletion. Report them honestly; do not raise edge throughput or economic output, invent links or grant rights to fit demand. If owner requires sustained concentrations rather than finite travel/return, investigate alternate legal corridors, demand-backed local node refinement and/or simultaneous freight scheduling before accepting a readiness claim.

### Concrete example: Mordor to Mt Doom

Both home musters can follow existing own controlled paths to Mt Doom (133,14) via candidate depot (133,13), conserve all 17 formations and pay all monthly stationary/march rations. In the conservative 8-month out/visit/return envelope, the modeled depot draws total 28,186,784 SP from initial endowment, with maximum shared edge throughput 100,000 SP per month. This is not a live ETA. At that service node an indefinite full-roster concentration needs 5,045,700 SP/month but current selected paths/local catchment leave a 4,437,975 SP/month recurring deficit even though Mordor's overall ration margin is 8,083,897 SP. The existing freight cap is the bottleneck. Similar limitations occur in Near and Far Harad, Greenwood, Lindon and native Eriador. The full 30-faction report includes Dwarves, Harad and Lórinand; cross-border Harad-to-Umbar is not treated as domestic.

## Verification and artifacts

Exact deterministic regeneration of both candidate registers and scenario evidence passed. Independent verification loads pinned engine and P01/P02A–C data, validates every source row, original parent budget, 100 candidate site owners/build eligibility, preserves 3,732 lot-account checks across both variants, tests all primary-companion role lineage, 12 regional splits, and replays 406 alternative modeled itineraries (2,846 monthly turns, 17,184 march steps, 26,158 protected carry checks, 4,663 freight orders, 165,833 path-edge checks with 1,504 distinct directed engine S.edge validations). Separate overlapping opposite-direction physical-edge fixture forces a 50-SP cap despite nominal 100-SP link capacity. PASS. The test does not prove actual live strategic planner execution, globally optimal movement, or a global maximum flow.

- [Versioned opening resource candidate](../../reference/p02d_opening_resource_manifest.json.gz): both unselected variants, nodes, link and coverage references, exact source attribution, parent credit and reserve lineage, draft purchase, depot stock/capacity, formation carry, regional/faction summary and steady screens.
- [Scenario schedule evidence](scenario-evidence.json.gz): exact per-formation month paths, loads, monthly site requirements, freight legs, edge totals and endowment draws for every alternate scenario.
- [Faction affordability](faction-affordability.csv), [regional split](regional-apportionment.csv), [regional affordability](regional-affordability.csv), [isolated economies](isolated-economies.csv), [depot sizing](depot-sizing.csv), [economic catchment](economic-catchment.csv), [scenario summary](scenario-summary.csv), [steady-state screens](steady-state-screen.csv), [summary](summary.json), [verification](verification.json).
- Build from repository root: node evs/scripts/build_p02d_network.cjs; independent verification: node evs/scripts/verify_p02d_network.cjs. Both accept optional exact pinned v81a browser directory argument. No changes to browser/UI/planner/workflows. If Claude later changes browser source, regenerate against the pinned source or explicitly review and version input changes rather than silently overriding pins.

**Stop before P02E.** Scoped P02D candidate complete and verified, not integrated or selected. Open: (1) choose economic-value vs population split; (2) approve two-animal team and suggested 720 SP gameplay price, with first-issue liability; (3) approve Dol Guldur local depot/previously unissued source credit; (4) decide whether Umbar's unissued isolated economy should receive same treatment; (5) review the conservative depot opening endowment/physical throughput failures, determine whether finite first deployment/return is sufficient or require tighter stock sizing and further lawful domestic throughput refinement. Keep P02E work separate, with no implementation until owner direction. No intermediate release.

