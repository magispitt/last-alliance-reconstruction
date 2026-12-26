# P01 completed reconciliation candidate — S.A. 1693, v81a
**Status:** design/audit complete; owner subsequently approved proportional economic value, unified GVE/SP and the [domestic readiness-based opening-network criterion](opening-network-decision.md). The candidate stock/capacity tables below are preserved as historical analysis, not authoritative opening infrastructure; see the new decision. No source-engine, map, roster, campaign or release modified. Approved baseline rate 2.25% and whole-economy assumption retained. This is an auditable *working scenario*, not a census, proof of a fully supportable real economy or a new historical finding.

## Deliverables
- [Authoritative working cohort-by-hex register (gzip CSV)](cohort-hex-register.csv.gz) — 26,659 rows from 26,189 archived source records, 29 cohorts and 23,225 mapped source hexes; 470 extra rows are fractional **recruitment identity allocations only**, not additional residents. 7,056,215 uncompressed bytes; uncompressed SHA-256 c031278b2eb6ce66d5ce533d73be589354873e7cd5446ec05ac9d9a549e909e2; gzip 385,854 bytes, SHA-256 ff995c2bd4e9cbc78cf741e5b7fa16d49eef5caa00db00dc02b8ea63e9c121a7, exact remote Git blob 5976e3be2e997a751fef939c7444b022276da871.
- [29 source-group totals](source-groups.csv); [current actor accounts](actor-accounts.csv) — 67 actors plus explicit scope/unassigned rows, including each of 30 ordinary military homes; territorial residents, economic account, recruitment identity and site output separate aggregation perspectives.
- [All 42 home-depot allocations](depot-allocation.csv); [economic-account → site crosswalk](economic-to-depot-crosswalk.csv); [withheld / unavailable register](withheld-and-unissued.csv).
- [Independent population and inventory scenarios](independent-populations.csv), [summary and policy](summary.json); [reproducible script](../../../benchmarks/p01_reconcile.cjs).
- Original [74 sector analogue](../original-sector-analogues.csv), [source crosswalk](../original-faction-sector-crosswalk.csv) and [nation lineage](../nation-lineage.csv) remain provenance; no new external analogue/calibration claimed.

## Demographic reconciliation
The exact v42 archive (SHA-256 b9cea0191c83242307b15fefe2c4afa4161ae405a784c1298ef794e42a2cecc4) contains v39 hybrid hex_source_hybrid.csv and v42 regional_summary.csv; use hybrid only, not alternative regional_prior. Map exported from exact v81a opening via p01_export_map.cjs, 31,128 unique cells, 67 actors, 42 home sites. Source group residents retain v39 estimates except Harad and Northern Orcs. The original 17 matching actor-level source totals remain within original rounding. Existing civilian crop-value coverage and specialist cohort relocations are kept.

| Scope | v39 mapped source | reconciled mapped source | Method |
|---|---:|---:|---|
| Harad-origin | 7,460,596.982 | 3,463,000 | v41/v42 terrain-density reference, current R130 split; scale original rows by revised/source total |
| Northern mountain Orcs | 821,563.203 | 209,075 | v42 revised demographic source cohort target |
| Iron Hills Orcs | 160,816.554 | 40,925 | v42 revised demographic source cohort target |
| White Mountains & Calenardhon source | 4,083,280.882 | 4,083,280.882 | no arbitrary population reduction: same-source included jurisdiction population 2,229,889.5 agrees with v42 manpower 2,229,890; remaining 1,853,391.382 exists as residents with recruitment identity unassigned, not recruited by another faction |
| All ordinary mapped proxies | 58,224,013.685 | 53,494,036.946 | two demographic revisions; mountain scope only |
| Included economic residents | 54,215,317.905 | 49,613,875.165 | keep prior included/withheld scope pending actual rights/settlement evidence |
| Withheld residence proxies | 4,008,695.780 | 3,880,161.781 | retained explicitly by old eligibility, not made into tax/army population |

Harad: 1,138,926.240 revised Harad-origin residents on current Near territory, 1,491,741.956 on Far territory, 832,331.803 on other/disputed/unallocated territory. To preserve owner-accepted R130 **recruitment** populations 1,537,834 / 1,925,166, share non-home Harad-origin rows 47.926531% Near / 52.073469% Far (residual reconciliation, **assumption**, not migrated people or known ethnic identity). The actual territorial accounts include mixed-source residents (Near 1,317,479.526; Far 2,261,058.937; unresolved 541.094), whereas recruitment is source-identity aggregation. Preserve all non-Harad resident rows except Orc-specific scaling; no blanket change to territorial totals.

Ordinary proxies and independent populations have distinct scope. Accepted 54+296 adult Ents, 350 Entwives, Drúedain 350+285 and Northwestern Forodwaith ~640 recorded separately; the old Forodwaith 1,966 whole-area proxy not additive, and Drúedain may overlap ordinary human population proxy (do not add until verified). Independent populations, conditional creatures, named/manifestation assets, merchant beasts and overseas relief inventories are not automatically extra economic residents, food sources or recruitment rights. The [accepted composition register](../../../reference/COMPOSITION_DECISIONS.md) and conserved v81 physical inventory remain authoritative for the other conditional role stocks. Locations are proxy anchors only, not verified per-hex habitation. Unknown remains blank, not zero population. No extra age-cohort, sex/biological assumptions or new faction roster.

Manpower recalculated with earlier rates (Swiss 5.7987555%; Byzantine .8066667%; eastern mixed 2.8632479%; frontier 4.358648%; mainland Númenórean expedition cap 2,675), from common records. Current 1,042,000 home personnel, 185,475 active, and separate 9,733 relief conserved. Harad 44,032+55,122 =99,154 reference vs 44,028+55,117 actual. An arithmetic difference in Harondor/frontier v42 regional allocation: old 2,124+126 vs direct 2,120+130, same total 2,250; preserve existing actual 2,112+72. No retrospective roster adjustment. The manpower figures are institutional reference capacities, not a claim a population can field its entire capacity indefinitely. Subsequent owner decision (2026-12-18): the revised campaign opening will mobilise the full ordinary available home roster, with the historical v81a partial activation preserved for old saves. The demographic table's v81 active numbers remain historical baseline evidence, not the new readiness target; see [opening-network decision](opening-network-decision.md).

## Unified economic values
Apply approved rate .0225 once to full *collectible/included geographic output* (total v39 hybrid tGVE, all sectors, without additional mixed-source percentage or cereal test). For the revised Harad and Orc source groups, recommended **population-coupled value**: keep historical value per resident constant (scale grain and noncrop value once by source population factor). This is the already tested v43j/v43k alpha=1 productivity sensitivity, not a newly calibrated elasticity; not an assertion of actual crop change. Retain unchanged original value as a fixed-output sensitivity, alpha=0; both are estimates, not probability bounds. The White Mountains case changes recruitment scope only, not residents/output. Do not interpret sector tGVE as physical crop tonnes or disrupt the normal commerce abstraction. No arbitrary baseline cereal veto.

| Value measure | v39 / coupled baseline candidate |
|---|---:|
| Old included unified economic VA (tGVE/yr) | 85,144,272.939 |
| Reconciled included value (tGVE/yr) | 77,842,734.837 |
| Assigned to eligible home-site catchments | 76,486,403.025 |
| Included but presently unissued | 1,356,331.812 |
| Fixed-output sensitivity assigned | 83,511,049.188 |

Assign each included cell/source contribution once: old account actor mapped to current regional actor (inherited prior P01 source/subregion rule), Harad via actual current Near/Far owner. For an umbrella without its own military home, permit only its listed constituents with actual legal transit/supply and a connected current map path; otherwise leave unissued. Use nearest eligible same-account home by BFS graph edges, stable site-ID tie break; check passable terrain, blocked edge, ownership, diplomacy, hostility and siege. This is an **administrative/normal commerce catchment**, not physical military freight: no 12-edge cutoff on civil commerce; actual military movement and freight use existing range and edge capacities. Both recipient and economic account are preserved in crosswalk. Some included rows have no permitted connected home (1,355,608.482 tGVE) or unresolved Harad current affiliation (723.329 tGVE); retained, not simply credited elsewhere. Do not mix source, territory and recipient-output totals.

## SP issuance (approved) and original stock policy (superseded sensitivity)
Existing .85 kg GVE/SP numeraire from Step3N/EVS = 0.00085 tGVE/SP. Proposed model treats unified military allocation as an **abstract provisioning-SP envelope** and smooths annual issue over existing 12×30-day turns:
```
annual_allocation_SP = floor(assigned_annual_tGVE * 0.0225 / 0.00085)
monthly_production_SP = floor(annual_allocation_SP / 12)
opening_site_stock = max(v81_site_stock, 2*monthly_production_SP - existing_carried_stock, 0)
opening_site_capacity = max(v81_capacity, 100000, 4*monthly_production_SP, opening_site_stock)
```
This is the direct legacy SP value conversion and v81a opening 2×stock/4×capacity policy, with existing carried stocks subtracted to avoid duplication and no reduction of grandfathered existing capacity. Floor per site; 252 annual SP fractional-month remainder not issued. Full 2.25% envelope converted to SP is a **gameplay abstraction / upper provisioning capacity**, not observed food-only expenditure: Roman comparator covered wider military costs. Do not otherwise issue the same GDP as wages/arms/food; current food demand remains one per ordinary soldier/day, 2 creature/day, 0 hardware/day (not changed). If owner wants costs priced separately, require an independently supported allocation or change of SP numeraire; no arbitrary competing-cost fraction invented here. No implicit foreign military rights or construction after opening.

| Quantity | v81a | coupled candidate |
|---|---:|---:|
| Monthly home SP production | 13,415,322 | 168,719,984 |
| Annual site military allocations | — | 2,024,640,060 |
| Opening depot stock | 15,702,144 | 326,311,468 |
| Opening total depots + carried | 26,830,644 | 337,439,968 |
| Home-depot capacity | 54,886,408 | 674,879,936 |
| Already active monthly consumption | 5,564,250 | 5,564,250 |
| Fixed-output sensitivity monthly | — | 184,215,527 |

This is roughly 12.58× old production and substantial storage growth; not a measured stockpile. **Alternative:** preserve current physical home-depot storage limits, cap initial stock to the existing capacity, and expand through actual construction later; the depot CSV contains alternative stock and 60-day muster limits for every site. Under this alternative many sites cannot use full monthly output without expansion. Subsequent owner decision replaces both stock choices with a demand- and network-derived full-domestic-deployment criterion; see [opening-network decision](opening-network-decision.md). No need to alter the approved 2.25% rate merely to fit the roster.

## Acceptance screens (not a march)
| Home | Candidate monthly SP | Initial 60-day recruit ceiling respecting existing reserve cap | Old-capacity alternative |
|---|---:|---:|---:|
| Near Harad home-11 | 5,089,168 | 13,604 | 1,666 |
| Far Harad home-12 | 4,419,021 | 27,579 | 1,666 |
| Far Harad home-13 | 2,648,372 | 12,629 | 1,666 |
| Harad combined | 12,156,561 | 53,812 | 4,998 |
| All four Dwarven homes | 1,213,890 | 19,904 | 6,664 |
| Northern Orcs, two homes | 584,911 | 10,476 | 3,332 |

Harad: 6,000 actual ordinary foot per home (18,000 total; within respective existing recruitCap and availability, each under 10,000-model group cap) requires 360,000 SP/site initial, 1,080,000 total, and recurring 540,000 SP/month plus transport/any other force commitments. Candidate home stock 10,178,336 +8,838,042+5,296,744 =24,313,122, all three positive. Actual existing-capacity option permits only 4,998 foot ready simultaneously with 60d store at these sites; must stage/expand, no actual route simulation. Dwarves have positive mixed economy derived issue (Khazad-dûm353,036, Iron Hills369,023, Northern Longbeards270,186, Blue Mountains221,645 monthly). Current economic veto resolved **in proposed data**, not runtime. Movement to Minas Tirith/Umbar, lawful diplomacy, real depot construction, throughput (100k/edge per turn), coherent shared calendar remain P03/M2; no arrival claim.

## Reproducibility / verification
Archive hash verified in this workspace. Extract the exact v42 archive tables under economic_review: v39/hex_source_hybrid.csv, v39/cohort_decisions.csv, v39/jurisdiction_accounts.csv, v29/source_group_balance.csv, v42/region_summary equivalent named regional_summary.csv and faction_summary.csv into one directory (base filenames). Use the v81a source 0495c5ed22f6c4b87057a1bd86cafba8ed84440a and existing [P01 export script](../../../benchmarks/p01_export_map.cjs); map export SHA256 ed0f75083b5a2328c204ba0d11a2d871d6c58c57c482e59d1090005ec83c75b0. Old v39 hybrid table SHA256 56484f7f78a159803a74d0c09761264070b592a234d9a9d7242a0333793fa83d. Existing audit inputs [factions](../../p01-faction-audit.csv) and [sites](../../p01-site-audit.csv). Run:
```
node evs/benchmarks/p01_export_map.cjs evs/browser map81.json
node evs/benchmarks/p01_reconcile.cjs extracted-tables map81.json evs/runs/p01-faction-audit.csv evs/runs/p01-site-audit.csv output
```
Node v24.24.0; all 8 generated CSV/JSON files independently regenerated byte-identical; original jurisdiction reaggregation within 0.07 person/tGVE; 29 source group conservation, population/recruitment/territorial dimension totals, Harad split, valuation and depot allocation conservation, 30 home actors/42 sites, 1,042,000 roster and stock/capacity invariants checked. Gzip round-trip equals original CSV, Git blob hash matches local. No runtime simulation modified or tested as if new inputs were accepted.

**Subsequent owner decision:** coupled value per resident and direct 0.85kg GVE/SP are approved. Neither fixed storage alternative is authoritative: derive initial domestic readiness infrastructure and protected supplies from the full ordinary roster, routes and modeled constraints. See [opening-network decision](opening-network-decision.md). P02 implements approved inputs only; exact depot placement/stock/capacity remains to be calculated. Optional faction-specific rate research is not a blocker.
