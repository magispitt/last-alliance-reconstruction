# LA-R3-001 — Ur III Umma institutional domain is not a cultivated-land fraction
**Status:** SOURCE-CRITICAL FINDING; NO HISTORICAL NUMERICAL CHANGE ADOPTED. 2026-11-23. Issue #1. M1.

## Original primary scholarly text inspected
Robert McC. Adams, *An Interdisciplinary Overview of a Mesopotamian City and its Hinterlands*, Cuneiform Digital Library Journal 2008:1, published 25 March 2008, https://cdli.earth/articles/cdlj/2008-1 . **Specific original sections**: §5.1 (province area), §5.2–5.4 (survey and boundaries), §7.1–7.5 (domain, fallow, private and unregistered lands), §7.19 (other agricultural categories). Source is an original scholarly article, not a secondary web search snippet.

**SOURCE_OBSERVATION (Adams's reporting of administrative records):**
- §5.1: estimated Umma province area about **2,000 km²**, explicitly attributed to Steinkeller; its actual perimeter is not fully known (§5.4). It is an approximate *political-territorial* denominator, not measured arable soil or watered land.
- §7.1: approximately **785 bur₃ = 4,984 ha** of recorded governor-controlled barley land; **another 785 bur₃ = 4,984 ha** reserved for alternate-year fallow; **680 bur₃ = 4,318 ha** of šuku allotments.
- §7.2: Adams says about **127 km²** (roughly 7% of 2,000 km²) was recorded as in use **including fallow**. Note 127/2000 = **6.35%**, while the rounded narrative percentage is 7%.
- §7.3–7.5: Adams explicitly cautions that administrative domain acreage is an incomplete picture; water and fields beyond it existed, including unrecorded cultivation. §7.19 further identifies private orchards and gardens and other non-domain land. §2.4 expressly denies that Umma is demonstrably representative even of other Ur III provinces.

## Important internal arithmetic inconsistency requiring resolution
The three figures as written in §7.1, when added literally, yield:
`(4,984 + 4,984 + 4,318) ha = 14,286 ha = 142.86 km² = 7.143% of 2,000 km²`,
**not** 127 km² (6.35%). This is a **15.86 km² difference**. It is not legitimate to silently correct Adams's text or assume the three categories are disjoint; potential overlap, category differences, rounding, or a textual mistake need checking against the cited original cuneiform work and Dahl (2007:36). The cropped governor + allotment area alone is **9,302 ha = 93.02 km² = 4.651%** of the estimated provincial area, not necessarily the total cultivated area in a given year. All figures remain source-specific and uncertain.

**INTERPRETATION:** Neither 6.35% nor 7.143% nor 4.651% is an empirically measured *total cultivated fraction of an arbitrary province*. They are combinations of institutional records and an approximate territory estimate. The numerical inconsistency makes 6.35% even less suitable as a precise transferable physical crop fraction.

## Independent research check and remaining source needs
Stephanie Rost, *Watercourse Management and Political Centralization in Third-Millennium B.C. Southern Mesopotamia: A Case Study of the Umma Province of the Ur III Period (2112–2004 B.C.)*, Stony Brook dissertation (2015), institutional catalog https://commons.library.stonybrook.edu/stony-brook-theses-and-dissertations-collection/3601/ . The **catalog abstract only** was inspected; it establishes that this is a separate water-management study, but **no new measured total cultivated-area / territory denominator has been verified from its full text**. It is therefore NOT a second numeric analogue and no replacement fraction is proposed. Further source work should inspect Rost's full thesis and the original land-account sources / Dahl 2007:36 to reconcile 127 versus 142.86 km².

## Frozen Step3Q model exposure (live repository source checked)
Fetched `archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv` (Git blob `b8f3e37c29af5b5a2e866e17e4211686cef8ba11`). Actual source columns `preset`, `sector_id`, `allocated_km2`, `step3K_grain_t`, `step3L_value_tGVE`, `estimated_residents` inspected and the four regions read in Central. These values are **existing frozen conditional model outputs**, not SA3429 observations:

| Region | Central area km² | Cereals t/year | Economic proxy tGVE/year |
|---|---:|---:|---:|
| KH02 | 75,537.038 | 227,119.10 | 1,830,678.4928645021 |
| MO05 | 59,625.128 | 179,276.36 | 1,279,363.4731271744 |
| RH01 | 45,494.513 | 136,789.49 | 1,102,582.6422916604 |
| RH02 | 26,117.215 | 78,527.28 | 632,963.949747726 |
| **Total** | **206,773.894** | **621,712.23** | **4,845,588.5580310629** |

All four appear in Central and Maximal; only MO05 and RH01 appear in Minimal. Model alignment for all four is Evil / Sauron-aligned. **No Good, Evil, Independent estimate is changed.**

## Conditional sensitivity only; NOT a proposed revision
For a counterfactual linear cultivated-area-only model, if and ONLY if a specific crop estimate scales with assumed land share `f` and all other model inputs are fixed:
`C_i(f) = C_i(f0) × f/f0`, where `f0 = 0.0635`.
The same scaling cannot automatically be imposed on total tGVE or population because they may include pastoral, non-cereal, and independent demographic terms. It is not known that the Step3Q pipeline is exactly linear in this factor; treat the equation as a **diagnostic illustration**, not a rerun of the full model. Two descriptive reference fractions from Adams's *same institutional record*, 0.04651 and 0.07143, demonstrate the definitional sensitivity but are NOT historical alternatives for Middle-earth.

At fixed `f0`, **ΔGood = ΔEvil = ΔIndependent = 0** in all three presets. A source-licensed full-model recalculation under any new land fraction cannot currently be justified. No numerical assumption is promoted.

## Counterarguments and follow-up
1. Perhaps the recorded institutional area is close to total cultivated area because private cultivation was small. Adams explicitly cautions otherwise (§7.3–7.5, §7.19); the missing quantity cannot be determined from this text.
2. Umma's water-limited geography might resemble some irrigated pockets in Núrnen or eastern river valleys. Resemblance does not identify the proportion of **all** territory cropped, especially when pastoral and steppe ecologies differ and there is no SA3429 agricultural survey.
3. The 127 km² figure may reconcile with another land category or different rounding. Resolve against the primary land records and Dahl 2007 before asserting an error.
4. Administrative grain production, physical cereal harvest, total land in use, and economy tGVE are distinct variables; no direct conversion from the institutional ratio to field-army attendance is justified.

**Next evidence test:** inspect the full Rost dissertation and Dahl's §36 source trail for a comparable *actual* total cultivated-land numerator and territorial denominator. If absent, record unidentifiability and proceed to LA-R3-002, rather than choosing a fictional crop fraction.
