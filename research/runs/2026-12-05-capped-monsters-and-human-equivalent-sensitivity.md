# Capped northern monster armies and separate human-equivalent capacity experiment

2026-12-05. Owner approved both dragon configurations, Stone Giants, Cave Drakes and a global cap of 3 recruitable Balrogs in the Moria-list armies; separately requested an unadopted sensitivity using human-equivalent points and land proxies. Neither replaces accepted historical demographic data. Current conditional roster revision: research/proposals/EVS_LA_capped_northern_monster_rosters_20261205.json at f9c312bed1930e99bebc86a1a48d2046a8f86eca. Sensitivity: research/proposals/EVS_LA_human_equivalent_capacity_sensitivity_20261205.json at 1cea721db4f532eb08adf892a63a6eec133c2c92. Both reopened and parsed.

## Capped northern rosters

Global cap 3 per epoch; allocate all three in this conditional inventory, exclude Durin's Bane, no automatic availability/deployment. Test all 4 splits and maximize total ordinary Rare formation count then spent points, using full command, both rarity limits, fixed existing Fortune purchases and allowances, equal-weight Common and uncapped Rare types with counts differing by at most one in each army. Balrog count is exempt from balance but counted in rarity. Tied optimal splits 2:1 and 3:0; first selected by deterministic lower Iron Hills count. No source establishing Balrogs in Iron Hills. The three entities must not respawn automatically or be assumed to serve Sauron. Political rules not implemented.

| Formation | Iron Hills models | Northern models | Combined points |
|---|---:|---:|---:|
| Mountain Orc Warband (shields) [Moria Goblin Warband (shields) (WotR, p. 182)] | 288 | 1152 | 8,100 |
| Mountain Orc Warband (shortbows) [Moria Goblin Warband (shortbows) (WotR, p. 182)] | 288 | 1080 | 7,695 |
| Mountain Orc Prowlers [Moria Prowler Warband (WotR, p. 183)] | 288 | 1080 | 7,695 |
| Warg Pack | 72 | 288 | 4,600 |
| Giant Spider Brood | 54 | 288 | 5,985 |
| Cloud of Bats | 54 | 288 | 5,985 |
| Mountain Orc Warband (hand weapons) [Moria Goblin Warband (hand weapons, no shields) (WotR, p. 182)] | 216 | 1080 | 6,480 |
| Spider Queen | 3 | 13 | 2,320 |
| Cave Troll | 3 | 14 | 1,275 |
| Stone Giant | 2 | 14 | 4,000 |
| Spider Broodling Swarm | 36 | 168 | 4,080 |
| Armoured Mountain Orcs [Gundabad Blackshields (WotR, p. 185)] | 216 | 936 | 6,480 |
| Cave Drake | 3 | 14 | 2,720 |
| Dragon of Ancient Times | 3 | 13 | 6,400 |
| Dragon of Ancient Times (magic upgrade) | 3 | 13 | 7,600 |
| Balrog of Morgoth | 2 | 1 | 1,500 |

| Faction | Cap | Spent | Reserve | Models |
|---|---:|---:|---:|---:|
| Iron Hills Orcs | 17,276 | 17,275 | 1 | 1,531 |
| Northern mountain Orcs | 71,965 | 71,965 | 0 | 6,442 |

Same roster per epoch. Fixed coalition budgets unchanged; EVS Evil 155,021 models, LA Evil 156,315 models. Giant/drake/dragon/magic dragon/Balrog total 22,220 points (24.9% of northern cap). Four modified faction/epoch rows checked, both rarity caps, balance, budget, paid Fortune allowances, target capacity and coalition totals verified. No CI.

## Unadopted human equivalent sensitivity

Two independent changes isolated: A preserve inherited reference manpower, use uniform 20 points per 8 combatants (Oathsworn Militia); B also replace original mobilization rates with common 0.008066666666666668 human expedition benchmark. B reconstructs inherited resident proxies algebraically by dividing reference manpower by inherited category rate; not a new land survey or demographic estimate. Mainland Númenor retains staged 2,750 manpower, rather than reassign whole island. Original rates and budgets retained in separate columns; original faction participation assumptions unchanged. Eastern Dwarves still conditional reserve.

| War | Mode | Good points | Evil points | Good/Evil |
|---|---|---:|---:|---:|
| EVS | original | 1,436,990 | 1,546,363 | 0.929 |
| EVS | uniformPrice | 676,098 | 1,278,087 | 0.529 |
| EVS | uniformHumanRateAndPrice | 255,996 | 397,548 | 0.644 |
| LA | original | 1,689,277 | 1,655,820 | 1.020 |
| LA | uniformPrice | 907,888 | 1,270,566 | 0.715 |
| LA | uniformHumanRateAndPrice | 532,687 | 329,657 | 1.616 |

Model/engine figures in sensitivity JSON are proportional fixed-mix diagnostics, NOT rebuilt legal armies. No assertion scaled named heroes/hosts/Fortunes/monster caps remain legal. Exact points budgets are the test; a full alternative army construction would need reselecting purchases at the new scale.

NE02 Fangorn and NE05 Entwife gardens are independent and unassigned; Dagorlad NE13 separate and excluded. Brown Lands gardens destroyed during LA (Tolkien Letter 144); no post-destruction capacity retained. Use current late-epoch resident proxy as capacity comparator only; no actual Ent census. Generic Ent 125 points and Great Eagle 140 points (WotR 2009 Forgotten Kingdoms profiles; cost corroborated by accessible rulebook text and contemporary play report; printed page not reverified in this pass). Entwives hypothetical use of Ent profile, combat not established. NE02 yields 3,120 points/24 Ent equivalents; NE05 39,841/318. Separate inventories, no automatic Good mobilisation.

NE12 northern mountain residual after Dwarf ceiling = 660,436.11 resident proxy, currently assigned Orcs. Eagle allocation transfers a share of this pool rather than adding land or military capacity; no NE09 Eagle allocation assumed. At 50% split: old rate 35,982.61 points each, 257 Eagle equivalents; human rate 6,659.40 points each, 47 Eagles. Other shares in JSON. Second Age mountain Eagle presence inferred from later setting (https://tolkiengateway.net/wiki/Great_Eagles), not attested specific site. Conditional coalition effects test full Ent/garden capacity and Eagle transfer, not historical alignment or deployment. All 41 original caps reconciled, NE12 population and point transfer conservation checked. No CI, no alternative budget adoption, no new strategic enforcement or standalone optimizer. Main unchanged.

M0 100% · M1 85% · M2 85% · M3 72% · M4 78% · M5 52% · M6 0%. Current focus M2, no maturity change.
