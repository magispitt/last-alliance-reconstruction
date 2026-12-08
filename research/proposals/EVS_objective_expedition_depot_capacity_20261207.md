# EVS expedition affordability and depot-chain capacity — 2026-12-07
Append-only, conditional playtest ceiling. Not actual planned deployments. Sources exact upkeep and allocation ledgers and route note (see JSON). Owner suggests depot stock/capacity sets throughput and chains thicken by need. Proposal: one capacity-equivalent outgoing transfer plus army issue per turn, shared; cannot dispatch more than actual available stock, receiving room and lawful route; no instant arrivals, no separate vehicle ledger. One 100k SP module = 100k SP/turn dispatch ceiling; can receive and dispatch within turn only in actual chronological order. Cap applies per depot not per army/edge. Capital storage provisionally adequate, not infinite by adopted rule. Chain every <=4 accessible land hexes along marching route (last depot <=4 from objective, no new depot required at enemy objective). Strategic water corridors may have wider depot separation; route/time legality retained. Multiple chains may share nodes only with combined capacity. Enemy/contested sites cannot build; prior control/consent, local funds and one-turn construction per module required. No compulsory filling all depots, actual pipeline reserve still needed. For through-freight, charge additive distance cost once at origin, net cargo at intermediates; if onward independent shipments then actual costs apply; no repeated fee for through-order or separate carrier upkeep. No exploitation by relay.

## Calculation
- road: 0.09501567
- up: 0.012746
- down: 0.006373
- spacingHex: 4
- granarySP: 100000
- granaryCostSP: 15000
- annualBudget: full 2.25% fiscal income at opening, no second tax within expedition budget, no other spending; 30-day accounting turn
- frontTurns: 1, 3, 6
- mobilizationTurns: 1
- defaultWage: uniform 7 gross per paid person
- defaultHaul: food only
- return: not budgeted
- capacity: proposed one capacity-equivalent outbound/issue per turn combined; preexisting capital storage assumed, each noncapital hub needs enough capacity for one front turn's net transported demand; construction local costs plus road freight on funding, no unconsumed pipeline inventory added
- march: even progress, land-road freight over mean half march length; final mixed route from prior study where available, otherwise all-road fallback. Rivers upstream conservative; no new navigability claim
- routeSelection: representative nearest staging origin where available, named capital for Lindon/Eregion/Mordor; all roster and income assumed concentrated there at no additional cost; not actual multi-origin routing
- limitations: Capacity floor only; upstream march issues and overlapping columns can require more capacity; distinct water-route facilities omitted, depot sites not verified, transport time and construction completion may delay, no winter/attrition/garrison/demob/return, no actual food procurement constraints, no ally funding. One fiscal year's spending even when duration exceeds twelve months; not deadline. Elapsed active time excludes pipeline and construction delays.
For each proportional roster fraction, cost = mobilization + march + front upkeep + march freight (mean half land distance) + front freight (prior water-aware route if available) + new depot cost + construction funding freight along road. Hub count ceil(march hexes/4)-1, modules per hub ceil(monthly net transported SP/100k), at least one if positive. Depot construction cost at each hub 15k/module × (1+road coefficient × distance from origin). Binary search largest integer model-equivalent affordable; counter/FV approximations fractional proportional not deployable exact bundles. No additional initial stock grants, model cuts, research assumptions silently adopted. Hubs sized to net front flow; upstream enroute consumption, additional river depots, overlapping flows and prefill can raise actual needs. Need actual route and time-sliced simulation. No exact fleet or map rights assumed.

| Faction | Objective | March mi/turns | Roster | 1 front turn | 3 front turns | 6 front turns | 3 role-pay | 3 all upkeep freight | Hubs × modules (3 default) | Approx FV (3 default) |
|---|---|---|---:|---:|---:|---:|---:|---:|---|---:|
| Lindon | R | 672/4 | 52112 | 18680 | 13278 | 9346 | 11417 | 5601 | 13 × 10 | 159.0 |
| Eregion | R | 276/2 | 14522 | 10070 | 6456 | 4203 | 5155 | 3523 | 5 × 5 | 76.5 |
| Lorinand | R | 240/2 | 1970 | 1429 | 947 | 605 | 766 | 532 | 4 × 1 | 7.2 |
| Khazad-dum | R | 204/2 | 2993 | 878 | 566 | 369 | 506 | 314 | 4 × 1 | 3.2 |
| Mainland Numenoreans | R | 648/3 | 1104 | 1104 | 1104 | 1104 | 1104 | 1104 | 13 × 1 | 3.0 |
| Native Eriador Men | R | 396/2 | 34584 | 34584 | 34584 | 34584 | 34584 | 34584 | 8 × 11 | 141.0 |
| Northmen | G | 144/1 | 3798 | 3798 | 3798 | 3798 | 3798 | 3798 | 2 × 3 | 18.0 |
| Mordor | R | 780/5 | 35526 | 35526 | 35526 | 35526 | 35526 | 18897 | 16 × 16 | 297.0 |
| Harad | R | 1236/6 | 66640 | 48816 | 39968 | 31488 | 36088 | 16833 | 25 × 37 | 354.5 |
| Khand | R | 1488/7 | 34520 | 26236 | 21361 | 16753 | 19162 | 8183 | 30 × 18 | 209.8 |
| Dunlending ancestors | R | 432/2 | 19848 | 19848 | 19848 | 19848 | 19848 | 19848 | 8 × 6 | 73.0 |
| Men of Eryn Vorn | R | 708/4 | 2136 | 2136 | 2136 | 2136 | 2136 | 1370 | 14 × 1 | 3.0 |
| White Mountains and Calenardhon | R | 360/2 | 14832 | 14832 | 14832 | 14832 | 14832 | 14832 | 7 × 5 | 52.0 |
| Iron Hills | G | 660/3 | 3031 | 157 | 104 | 69 | 95 | 35 | 13 × 1 | 0.6 |
| Northern Longbeards | G | 216/1 | 3031 | 1164 | 669 | 408 | 600 | 356 | 4 × 1 | 3.8 |
| Iron Hills Orcs | G | 660/3 | 1406 | 577 | 375 | 245 | 348 | 148 | 13 × 1 | 0.0 |
| Northern mountain Orcs | G | 216/1 | 7935 | 7935 | 6418 | 3946 | 5902 | 3423 | 4 × 3 | 46.1 |
| Rhun | G | 1080/5 | 68280 | 66015 | 49572 | 36099 | 44793 | 16277 | 22 × 28 | 505.3 |
| Greenwood | G | 300/2 | 58802 | 30974 | 20158 | 13324 | 15948 | 8905 | 6 × 7 | 149.1 |
| Blue Mountains Dwarves | R | 852/4 | 2205 | 0 | 0 | 0 | 0 | 0 | 17 × 0 | 0.0 |
| Calenardhon allies | R | 396/3 | 2232 | 2232 | 2232 | 2232 | 2232 | 2232 | 8 × 1 | 6.0 |
| Dorwinion | R | 828/5 | 9564 | 9564 | 9564 | 9564 | 9564 | 9564 | 17 × 6 | 90.0 |
| Lower Anduin Men | R | 852/4 | 22320 | 22320 | 22320 | 22320 | 22320 | 21734 | 17 × 7 | 90.0 |
| Men of Anorien and Ithilien | R | 648/4 | 11400 | 11400 | 11400 | 11400 | 11400 | 11400 | 13 × 4 | 42.0 |
| Western coastal Men | R | 720/4 | 8880 | 8880 | 8880 | 8880 | 8880 | 8880 | 14 × 3 | 33.0 |
| Harondor Men | R | 1020/5 | 1152 | 1152 | 1152 | 1152 | 1152 | 843 | 21 × 1 | 3.0 |
| Central Anduin frontier Men | — | —/— | 72 | — | — | — | — | — | — | — |
| Native coastal Men of future Umbar | R | 1476/7 | 8112 | 8112 | 8112 | 8112 | 8112 | 4973 | 30 × 3 | 30.0 |
| Bruinen valley local inhabitants | R | 12/1 | 552 | 552 | 552 | 552 | 552 | 552 | 0 × 1 | 0.0 |
| Numenorean relief expedition | — | —/— | 8545 | — | — | — | — | — | — | — |
| Great Eagles of the Northern Mountains | — | —/— | 19 | — | — | — | — | — | — | — |
| Fangorn Ents | R | 360/3 | 24 | — | — | — | — | — | — | — |
| Entwives of the gardens and Dagorlad | R | 492/3 | 342 | — | — | — | — | — | — | — |
| Druedain | R | 696/4 | 16 | — | — | — | — | — | — | — |
| Forodwaith | G | 588/3 | 8 | — | — | — | — | — | — | — |

Ents and Entwives owner exempt from transported provisions, not assessed for wages or land/water suitability; all other unquantified cases unresolved. Eastern Dwarves LA-only excluded. Neutral participation not assumed. All estimates assume no losses and all budget spent solely on expedition, no permanent garrisons, no return reserve, no winter delay spending, no subsidy. Not a prediction of war opening. Verified bounds true; no CI, engine change or main merge. M0–M6 unchanged 100/85/85/72/78/52/0.
