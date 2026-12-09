# EVS v0.18 recovery baseline — 2026-12-09

Status update: **actual campaign contents are stored in the verified Git bundle checkpoint at `checkpoints/evs-v18/`**, 89 of 91 original files, 155,740,497 uncompressed bytes, plus per-file manifest. Two source/reference assets are excluded pending rights review. Restore with `python scripts/restore_evs_v18.py`; verify with `--verify-only`. The prior import instructions and file hashes below document the original archive; use the checkpoint rather than requiring another upload. Historical numerical ledgers and live rules unchanged.

Archive: `EVS_full_campaign_v18(1).zip` (original release named EVS_full_campaign_v18.zip); SHA-256 `da6c319086415e25a9582cd7a4300b356d616c79263ef4353574b5c7118c9e95`; 91 regular files, 4 directory entries, 159525088 uncompressed bytes. No archive integrity errors. Import target: `campaigns/evs/v0.18/`. The archive contains original and geography-based openings, UI, engine, regressions, map/economic generation code, territorial rationale/change logs, economic_review/source/economic-geometry/SA3429_Custom_Claim_Cells.geojson, and derived results. Keep exact source bytes; do not regenerate as a substitute for import.

## Key file checksums (SHA-256)
| Path | SHA-256 |
|---|---|
| campaign.py | e428f1ed59d9792f3bd8cfeb3cbb83856008b2099bd3097375d504b204932ba2 |
| play.py | de16a5313e18933fbf30cfe6f9f7b5b900a2aee28051aa40520f1604952ad2d7 |
| play.html | 221d6ab329e1eecd12cb5823ad637a2265081e639da40f7f302bb8d7b6f3dfb9 |
| extended_board.json | 6c3dd8f5207b724cd9ebb1ca55a1043528c863560c24f7c914a05129bc0a1f67 |
| extended_geometry.json | 3c64eddc22bb6c833a4a9ae4ddc28fe109c008cd7486a6dd546944bbb167e38a |
| full_campaign_state.json | d7ac1daba6c0006c89155b5edbd3275e6d95a53617c85e24842a95a1086b35ee |
| geography_campaign_state.json | 159fc3891fabe54a572e5149e6fd0c7fca23d0fbeac99c7872571e225797265b |
| territorial_claims.json | 6270603ae48062e6464377c80b5dc8d38560fba0c914f700b5485d272b02ce56 |
| economic_review/hex_economy.csv | bc79638d92a879d896af0deb47604b3f193a512dfa96ce54e5978906dda25a08 |
| economic_review/faction_economy.csv | 9c8f2e08e82dadfcd2114a13366fda731daef647d779462602b7f7a352050344 |
| economic_review/reconcile.py | 2a83e3d7eef105e4aee29ca52f79389f1e71f07bd998940f948c1fed16386639 |
| extended_map.png (rights review required) | 5c8a5f028efc1938c434d132a31bffb4df2b205101d6d3a155bee8cba13763ca |
| economic_review/source/economic-geometry/SA3429_Custom_Claim_Cells.geojson (rights/provenance review required) | 2769b6a7b8da52c9a41bea98adc937f314e6e1be536fb312235d82433f9d0d2c |

## Import
On a local clone checked out on the current research branch, run `python scripts/import_evs_v18.py PATH_TO_ZIP`. The script verifies the entire archive, refuses overwrite, extracts the package, writes a complete manifest of included/excluded files with per-file SHA-256 hashes, and excludes two rights-review inputs by default. Review generated map/geometry provenance before staging; add separately supplied assets only if redistribution permitted. The script does not commit/push, trigger CI, or modify existing saves. Then inspect `git status`, stage the intended versioned folder and commit with [skip ci]; push to the research branch, read files back, and update this record to reflect actual import and any exclusions. Do not claim fully self-contained reproducibility if input rights prevent it. No need to upload duplicate ZIP bytes if exact package source files and manifest are versioned and can be repackaged.

## Recovered rule decisions (owner statements in LA10 transcript)
- Models, SP, time and land are strategic resources; unified SP, all military maintenance SP physically transported. **Wages removed**, earlier 7 SP/day wage-inclusive expedition estimates superseded. Allies may share logistics with permission and transfer SP. Infrastructure preparation can precede mobilisation; recurring freight/maintenance separate from one-time construction.
- 30-day monthly turns, twelve turns/year, three winter turns with warfare permitted. Regional movement penalties; exact implementation to be checked against latest engine. 12-mile hexes; 40 MP nominal movement allowance and 10,000-model independent columns; movement scaling by slowest WotR Move / 6. Terrain costs working values: plains 2, forest/hills/tundra 3, marsh 4, pass 6, crossings additional.
- Permanent depot module 100k SP capacity and outbound throughput/month, 15k SP cost, one turn; four accessible land hexes service range. Monthly starvation, no daily starvation resolution. Fortresses store one year of maximum-garrison provisions. Strategic siege rules focus on blockade and starvation; assaults external. No emergency defence requirement, no separately tracked construction workforce; recruitment/training excluded from core.
- Five game scales: Mighty Empires strategic engine; Lost Battles, WotR, SBG and Battle Companies external encounters. Non-LB casualties track actual killed models; fleeing models recover after the battle. LB final states: fresh/undeployed/withdrawn no losses, spent 5% permanent/5% wounded, routed 25% permanent/25% wounded, shattered 50% permanent/50% wounded; recovery differs by victory/defeat. Validate implementation, not just these design notes. Naval/aerial rules low priority. Dragons included with Northern mountain Orcs. Exceptional upkeep: spider broods 4 SP/day, bat swarms 1, Sauron and Balrogs 0; siege engines three crew provisions/day.
- Data-generated map, natural settlement/terrain-driven hex borders; distinct economic source sectors, political claims, actual control, population associations. Unclaimed does not imply uninhabited; preserve independent and disputed communities. v0.17 northern frontier and Mordor corrections; v0.18 read-only fiscal/population/grain/terrain research layers. Do not overwrite live budgets or inventories from v0.18 sensitivity analysis until reviewed.

## Recovered numerical baseline and limitations
31,128 board cells, 80 ordinary columns, 493,559 roster slots, 795 engines; seven conditional/delayed rosters tracked separately. Opening v0.17 geography-based state has 33 political actors including Forodwaith, Drúedain, Ents and Entwives. Original annual income 2,579,356,565 SP, opening treasury 2,566,279,160 SP and provision stocks 13,062,405 SP preserved. v0.18 potential territorial fiscal estimates: Good 419.516m, Evil 1,132.266m, neutral approx 706.23m; not adopted taxation. Proportional revised army estimate 360,074 models vs 493,559 original is not a validated roster and must not be adopted blindly. Correct northern Dwarf/Orc shared-population allocation and Lond Daer colonial source registration; distinguish independent communities. Earlier economic work 3K–3Q already covers nonagricultural sectors, not a missing research programme. Latest separate faction comparison CSV not in this archive; recomputable from original inventory and economic data.

## Next work
1. Restore the committed v0.18 snapshot and run local regression/launch tests; retain prior source inputs and hashes.
2. Consolidate definitive rules and verify the engine implements them; do not repeat prior research. Resolve contradictions with older proposals (wages, winter, maintenance).
3. Complete encounter detection/interception, battle export/import, monthly shortages/retreat/occupation edge cases, victory and scenario administration, usable controls and multi-year test. Refereed play is target; autonomous AI not required for initial complete engine.
4. Reconcile economic allocation separately without silently changing accepted historical numerical model. Do not block generic engine completion on historical uncertainty.
5. Verify original source GIS/board preprocessing availability (older economic_geometry.zip artifact ID 15671408213 and EVS_extended_campaign_board.zip). Report gaps. No CI requested.
