# Draft phase-specific starting contingents (GAMEPLAY_ASSUMPTION)

This is a **standalone scenario budget**, not actual troops in the Last Alliance and not a replenishment schedule. Source: `02_phase_ledger_CONDITIONAL.csv`, derived from archived Step4D 39-faction comparators and 21 reconciled phase cases; no original text newly consulted. The exact comparator is retained in every output row. Never sum different comparators as separate armies.

Choose one political preset (Minimal/Central/Maximal), one inclusion mode (core/expanded), and one SP scale for a scenario. Default **Central / core / 1000** for exploratory play; not tuned for balance. Quantization: round comparator/scale to nearest integer (half up), minimum 1 SP for a selected positive comparator, otherwise 0. The three scale choices (500/1000/2000) explore granularity only. These ratios are game conversion factors, NOT a soldier headcount per SP or an estimate of the proportion mobilized. Small factions are deliberately rounded up to remain represented. Do not use SP as WotR points or historical army sizes.

- 3429: Gondor and Mordor core; expanded optionally includes four other Evil-aligned factions. Northern Good factions remain off-theatre, not non-existent.
- 3434: seven Good factions and Mordor core; expanded also includes Umbar, Harad, Khand and Rhûn. Presence is not full mobilization.
- 3441: Gondor, Arnor, Lindon, Imladris and Mordor core for a stand-alone siege/finale setup prior to the named deaths; expanded permits the three other Good and four other Evil factions. Greenwood and Lórinand archive flags are war-wide/3434 losses, not evidence of siege attendance; no numerical casualty multiplier is applied. Khazad-dûm continuing contingent is unknown.
- Independents never automatically join a coalition. Zero coalition SP is not zero local military strength; local garrisons/diplomacy are separate.

3429 and 3434 use the archived Roman 90-day comparator; 3441 uses the population-scaled Roman 365-day comparator as a separate conditional budget. Neither comparator establishes field attendance or surviving strength. In a continuous 3429–3441 game carry actual recorded survivors and recruitment forward; do not reset from these later standalone budgets. Recruitment ceilings, troop types, placement, individual named heroes and WotR/SBG conversion remain unfinished.

## Default-scale coalition budget sensitivity

| Preset | Phase | Core Good | Core Evil | Expanded Good | Expanded Evil |
|---|---:|---:|---:|---:|---:|
| Minimal | 3429 | 16 | 6 | 16 | 11 |
| Minimal | 3434 | 28 | 6 | 28 | 11 |
| Minimal | 3441 | 22 | 5 | 25 | 10 |
| Central | 3429 | 22 | 6 | 22 | 16 |
| Central | 3434 | 42 | 6 | 42 | 16 |
| Central | 3441 | 34 | 5 | 37 | 15 |
| Maximal | 3429 | 23 | 6 | 23 | 23 |
| Maximal | 3434 | 44 | 6 | 44 | 23 |
| Maximal | 3441 | 34 | 5 | 38 | 19 |

Run `python scripts/phase_starting_contingents.py --check` and `python scripts/test_phase_starting_contingents.py`. This packet is provisional until tested and used in actual multi-army play.
