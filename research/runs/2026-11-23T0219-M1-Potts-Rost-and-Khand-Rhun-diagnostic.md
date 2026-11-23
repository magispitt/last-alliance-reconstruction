# 2026-11-23 02:19 MDT — M1 source triangulation and LA-R3-002 diagnostic

## Objective A — independent original scholarship, issue #1
Read D. T. Potts (2010), “The Size of the Cultivated Area of the Mesopotamian Alluvium as an Historical and Politico-Empirical Problem,” *The Empirical Dimension of Ancient Near Eastern Studies*, pp. 271–292, especially p. 287, https://www.academia.edu/1898200/Potts_2010_The_size_of_the_cultivated_area_of_the_Mesopotamian_alluvium_as_an_historical_and_politico_empirical_problem_WOO_6_ ; and Stephanie Rost (2020), “Insights into the Administration of Ancient Irrigation Systems in Third Millennium BCE Mesopotamia,” pp. 159–200, esp. p. 197, DOI https://doi.org/10.1007/978-3-030-48389-0_5 . Rost's 2015 dissertation institutional catalog/abstract was inspected, but **not** its entire dissertation.

Potts repeats the Adams 127 km² institutional-recorded land / ~2,000 km² Umma denominator, not an independent complete cultivated-area observation; he questions the derivation of an earlier much larger Ur III alluvium estimate. Potts p. 287 juxtaposes inconsistent modern national arable/irrigated statistics and warns against confident comparison. Rost p. 197 identifies institutional irrigation as a subset whose management need not describe other systems. Full source-critical argument and units in `research/proposals/LA-R3-001-Potts-Rost-independent-triangulation-20261123.md`. **No source-licensed replacement percentage**. Prior Adams 127 vs 142.86 km² arithmetic remains unresolved.

## Objective B — LA-R3-002 diagnostic from frozen archive
Parsed actual `archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv` with a quote-aware JavaScript CSV parser (read-only). Created `research/proposals/LA-R3-002-Khand-Rhun-cereal-population-diagnostic-20261123.csv` containing all 12 existing rows for KH01/KH02/RH01/RH02/RH03 (2 Minimal, 5 Central, 5 Maximal), original model fields, and an explicitly labeled diagnostic annual cereal tonnes / modeled resident.

Central model values:
| Sector | Model annual cereals t | Model residents | Cereals t / modeled resident | English cereal population cross-check / density population |
|---|---:|---:|---:|---:|
| KH01 | 28,434.97 | 24,988.736 | 1.138 | 4.698 |
| KH02 | 227,119.10 | 31,270.401 | 7.263 | 29.989 |
| RH01 | 136,789.49 | 18,833.564 | 7.263 | 29.989 |
| RH02 | 78,527.28 | 10,811.859 | 7.263 | 29.989 |
| RH03 | 35,242.90 | 30,971.568 | 1.138 | 4.698 |

**Interpretation:** These are striking *model-internal discrepancies*, not a measured cereal surplus or empirical harvest. The primary population method for all five is density, whereas grain and the English population cross-check inherit different time/place analogues. The two bands reflect inherited modeled crop profiles; **do not** infer a real oasis share, exports, depopulation, available military grain, or corrected population. This supplies a precise next research target: find matched-period oasis/steppe population, crop area and yield evidence, then compare definitions.

## Actual tests
- Quote-aware CSV parsing executed in connected JavaScript runtime against the repository file.
- For all 12 rows, recomputed `english_cereal_population_crosscheck_NOT_MAIN / estimated_residents` and checked absolute difference from archived `crosscheck_to_primary_ratio` < 1e-6: **12/12 passed**.
- Checked exactly 12 selected rows: **passed**.
- Calculated cereal tonnes / modeled resident and persisted full-precision source columns plus 8-decimal diagnostics.
- **No Python repository checkout tests executed**; do not claim CI passed.

## Model and milestones
M1 issue #1: stronger independent corroboration of unidentifiable institutional-to-total transfer; leave open pending actual original Dahl account. M1 LA-R3-002: a new source-linked quantitative mismatch packet, not a new accepted estimate. Step3Q and Step4D untouched. **Approved ΔGood=ΔEvil=ΔIndependent=0** under Minimal/Central/Maximal. M0/M2–M6 not advanced by exit criteria.

## Next bounded work
Investigate a same-date, same-territory historical oasis/steppe observation with population, crop hectares and yields; otherwise start a clearly provisional M3 route ledger tied to actual 74 province IDs. Execute the exact committed alpha tests through GitHub Actions/checkout when accessible.
