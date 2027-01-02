# Owner decisions for P02D — 2026-12-19

Recorded by Claude from the owner's own words in the project thread (2026-12-19 19:38 UTC). These are gameplay/scenario decisions, not historical findings. They resolve the two open P02B/P02C items named in the ROADMAP progress register.

## 1. Khand chariot draught teams — buy them from Khand's military budget

Owner: "If Khand has budget then I don't see why it can't pay for the teams."

- Khand's 1,174 held chariots (1,166 ordinary, 8 command) get draught teams **purchased from Khand's own finite military SP allocation**, as an explicit scenario assumption. Do not dismount existing cavalry; the 35,184 paired riding horses stay with their riders.
- Need: 2,348 (two-horse) to 4,696 (four-horse) animals, per the engine's existing team rules (see `evs/runs/p02b/README.md`, exception 2).
- Khand's P02B ration-only margin is 15,259,933 SP/month (`evs/runs/p02b/faction-rosters.csv`), so the purchase is affordable in principle. P02D must price the teams with an existing cost rule if one exists; if no animal price exists, propose one as a labelled gameplay parameter and report it rather than inventing a historical price. Include the teams' upkeep (2 SP per creature/day under current rules) in Khand's demand.
- Label the new draught cohort as a scenario purchase with its own lineage; keep source-roster conservation for everything else.

## 2. Split home regions — supply separately, apportion armies by regional economy

Owner: "cut-off local depots sounds interesting. I'm hoping that the repo has data we can use to calculate the economies of each region, then the armies can be apportioned accordingly."

- Supply each disconnected domestic component separately with its own local depots (P02C components). No invented links, roads or rights between them; diplomacy can still open routes in play.
- Apportion each affected faction's mobilised army between its regions in proportion to each region's own economy, using the P01 register (`evs/runs/p01r/reconciled/cohort-hex-register.csv.gz`, `depot-allocation.csv`). Conserve faction totals exactly; report before/after per region.
- The data exists at hex level. Current site-level figures (assigned population / value tGVE) versus current P02C mobile personnel:

| Faction | Site | Population | Value (tGVE) | Mobile personnel now |
|---|---|---|---|---|
| Northmen | home-35 | 593,170 | 630,626 | 8,696 |
| Northmen | home-36 | 516,796 | 1,432,136 | 802 |
| Hostile Mountain Men | home-40 | 87,130 | 92,311 | 9,168 |
| Hostile Mountain Men | home-41 | 2,288,042 | 2,490,094 | 8,808 |
| Lórinand | home-21 + home-22 | 62,994 | 61,508 | 4,378 (both in one component) |

  The present placement is far from economic proportion (e.g. Northmen home-36 holds ~69% of value but ~8% of personnel).
- Lórinand's 52-cell Dol Guldur component (around 115,-4) has no home site. Check whether any register hexes fall inside it; if so, propose how that economy and any proportional share are anchored (new local depot as a scenario assumption) rather than leaving the value unissued silently.
- Open question for P02D to surface, not decide: whether economic share should be by coupled value (tGVE, recommended, matches the 2.25% allocation rule) or by population.
