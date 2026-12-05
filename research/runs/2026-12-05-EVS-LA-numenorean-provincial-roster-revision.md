# Owner-approved Second Age roster revision: Númenóreans and Gondorian provinces

2026-12-05. Conditional gameplay roster, not a change to accepted historical population or budget estimates. Full revised 41-army ledger: `research/proposals/EVS_LA_numenorean_provincial_rosters_20261205.json`, commit `4b2dc60f1bc7dd0d9984fc4c793833a8d2331e4b`. Base profile audit commit 7affa7f378647d2b0f055c05035311815e84328a. No main merge.

## Decisions
- Remove both Minas Tirith Knight variants from Mainland Númenóreans (EVS), Gondor (LA), Arnor (LA). No mounted auxiliary replacements in these rosters. Non-Númenórean cavalry unchanged. Umbar retains 43 four-company Morgul Knight Regiments (344 models), reflavoured Black Númenórean Knights, a speculative owner-approved exception.
- Citadel Guards, Citadel Guards (longbows), Guards of the Fountain Court are Dúnedain Veteran Infantry, Dúnedain Veteran Archers and Dúnedain Elite Infantry respectively. Printed titles, mechanics and rarity preserved; no arbitrary elite cap.
- Add Lossarnach and Lamedon only to Gondor LA as Rare; printed WotR 2009 pp99–100 directly visually inspected. Each has 1–6 companies, eight infantry models/company. Lossarnach 25/company, heavy armour/two-handed weapons, Set to Receive; Lamedon 30/company, armour/two-handed weapons, Furious Charge. Both banner +35 and horn +15; no generic captain listed. Full formation costs 200 and 230. Forlong and Angbor excluded as Third Age named characters.
- Retain artillery as opening inventory, not proof all engines deployed at Dagorlad; no added artillery quota. Artillery crews remain unquantified. Other potential provincial formations not adopted.
- Replace ineligible Steeds of Pure Blood one-for-one with Orcbane Weapons (100 points each) in the three cavalry-free armies; preserve all other Fortune/Fate purchases including six paid Palantíri. Regenerate affected capacity/example targets; no new named heroes, no change to hosts.

## Reoptimization
Existing integer caps and fixed Fortune/hero purchases. Exhaustive balanced integer remainder masks for each Common/Rare count, Rare formations <= Common formations and Rare companies <= Common companies; maximize Rare formation count, then points spent. Deterministic first feasible tie at equal objective. Full command and maximum formation size preserved. Other 38 army rows unchanged.

| Faction | Integer cap | Old models | New models | Old engines | New engines | Spent | Reserve | Steeds replaced |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mainland Numenoreans | 8593 | 660 | 912 | 42 | 42 | 8460 | 133 | 1 |
| Arnor | 206318 | 15829 | 22513 | 1026 | 1050 | 206300 | 18 | 32 |
| Gondor | 361133 | 29533 | 45505 | 1701 | 1071 | 361115 | 18 | 58 |

### Mainland Numenoreans

| Profile | Formations | Companies | Models | Points |
|---|---:|---:|---:|---:|
| Númenórean Warriors | 7 | 42 | 336 | 1750 |
| Númenórean Archers | 7 | 42 | 336 | 1960 |
| Guards of the Fountain Court | 5 | 30 | 240 | 1550 |
| Avenger Bolt Thrower | 5 | 30 | artillery | 1500 |
| Battlecry Trebuchet | 4 | 12 | artillery | 1200 |

### Arnor

| Profile | Formations | Companies | Models | Points |
|---|---:|---:|---:|---:|
| Warriors of Arnor | 176 | 1056 | 8448 | 44000 |
| Rangers of Arnor | 176 | 1056 | 8448 | 40480 |
| Guards of the Fountain Court | 117 | 702 | 5616 | 36270 |
| Avenger Bolt Thrower | 117 | 702 | artillery | 35100 |
| Battlecry Trebuchet | 116 | 348 | artillery | 34800 |

### Gondor

| Profile | Formations | Companies | Models | Points |
|---|---:|---:|---:|---:|
| Númenórean Warriors | 148 | 888 | 7104 | 37000 |
| Númenórean Archers | 148 | 888 | 7104 | 41440 |
| Citadel Guards | 149 | 894 | 7152 | 46190 |
| Citadel Guards (longbows) | 148 | 888 | 7104 | 50320 |
| Guards of the Fountain Court | 119 | 714 | 5712 | 36890 |
| Avenger Bolt Thrower | 119 | 714 | artillery | 35700 |
| Battlecry Trebuchet | 119 | 357 | artillery | 35700 |
| Axemen of Lossarnach | 118 | 708 | 5664 | 23600 |
| Clansmen of Lamedon | 118 | 708 | 5664 | 27140 |

## Coalition totals
| Campaign | Side | Integer budget | Spent | Reserve | Models | Engines |
|---|---|---:|---:|---:|---:|---:|
| EVS_expanded_playable | Good | 1436983 | 1436170 | 813 | 166105 | 129 |
| EVS_expanded_playable | Evil | 1546358 | 1545950 | 408 | 156393 | 665 |
| LA_expanded_all_east_evil | Good | 1689270 | 1688305 | 965 | 180901 | 2208 |
| LA_expanded_all_east_evil | Evil | 1655816 | 1655405 | 411 | 157687 | 776 |

Checks executed during generation: all three revised armies within cap; Rare caps by formation and company; within-rarity balance <=1; maximum nominal and actual Fortune counts; equal total Fortune expenditure; affected target capacity >= copies; no removed cavalry in those armies; Umbar retained; all four side budgets, model slots, spend, reserve and Fortune counts reconcile against 41 faction records. Full revised JSON reopened from GitHub and parsed. No CI run, no separate persistent optimizer script, no full tactical target adjudication, no demographic double-counting audit. Model counts are slots, not established historical deployments.

M0 100% · M1 85% · M2 85% · M3 72% · M4 78% · M5 52% · M6 0%. Current focus M2 historical profile eligibility; maturity unchanged.
