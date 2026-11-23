# LA-R3-002 — Otrar oasis: source-observed canal versus modeled carrying capacity (2026-11-23)

**Status:** M1 conditional comparison, NOT an accepted change to Step3Q/Step4D. Issues #1 and LA-R3-002. This source is a matched *study area* with historical canals and settlement archaeology, but NOT a direct historical census of crop hectares, yield and population.

## Primary study actually read
D. Clarke, R. Sala, J.-M. Deom and E. Meseth, “Reconstructing Irrigation at Otrar Oasis, Kazakhstan, AD 800–1700,” *Irrigation and Drainage* **54** (2005), 375–388, DOI 10.1002/ird.195. Author-uploaded full text: https://www.researchgate.net/publication/230209680_Reconstructing_irrigation_at_Otrar_Oasis_Kazakhstan_AD_800-1700 . Inspected pp. 376–379 and 386–388, particularly p. 387 and Table II on p. 388. Cross-checked conference version https://www.academia.edu/16682658/Reconstructing_irrigation_at_Otrar_Oasis_Kazakhstan_AD_800_1700 (pp. 251–263). Use journal pagination for citations.

## Evidence ledger with epistemic status
| Input | Units / time | Type | Scope and warning |
|---|---|---|---|
| Historical canal networks and changing offtakes | AD 200–1700 phases | SOURCE_OBSERVATION from archaeological and aerial surveys | Otrar, Syr Darya/Arys; not annual cropped acreage |
| Main canal up to 6 | m³/s; reconstructed canal | Reported physical capacity, not observed ancient annual delivery | p. 387 |
| 30% efficiency | fraction | **CONDITIONAL_CASE** assumed by authors | p. 387; not independently measured ancient efficiency |
| 0.88 | L/s/ha | **CONDITIONAL_CASE** water requirement | p. 387 |
| 2045 | ha | Derived *maximum serviceable area*, NOT observed historical hectares | p. 387 |
| 0.5–1.5 | t/ha | Preliminary modeled yield under favorable conditions | p. 387, not ancient harvest observation |
| 1.0 | t/ha | **CONDITIONAL_CASE** assumed ancient yield by authors | p. 387 |
| 1,000–3,000 | t/year | Authors' potential canal crop output | p. 387, not recorded harvest |
| 3,500 | kcal/kg | Authors' assumed cereal caloric conversion | p. 387 |
| 1,500 / 2,200 | kcal/person/day | Authors' assumed modern subsistence/working needs | p. 387 |
| 11,770 / 11,770 / 16,730 / 21,570 / 23,000 | modeled people in AD 200–650 / 650–950 / 950–1200 / 1200–1350 / 1350–1700 | **CONDITIONAL_CASE**, Meseth (2004) carrying-capacity outputs | Table II, p. 388; NOT independent population censuses |
| ~20,000 late-period inhabitants | people | Secondary UNESCO (2004) estimate cited by authors | p. 387; original UNESCO method not inspected |

## Executed dimensional check
With q=6 m³/s, efficiency e=0.30, crop demand d=0.88 L/s/ha = 0.00088 m³/s/ha:

**A_service = q × e / d = 6 × 0.30 / 0.00088 = 2045.4545 ha.**

The paper's rounded 2045 ha checks arithmetically. Under the paper's **hypothetical** 1,000–3,000 t/year and 3,500 kcal/kg, at 2,200 kcal/person/day, the *gross-calorie* capacity would be 4,358.66–13,075.97 people (no seed, loss, feed, trade or dietary diversification deducted). This is a single-canal demonstration, not the oasis population in Table II. Do NOT equate them.

The 200 km² on p. 377 is an area of Otrar **settlement remnants**, not a surveyed province or territorial denominator. Dividing 2045 ha by 200 km² would produce an invalid irrigation-to-territory ratio. No observed ancient annual crop hectares / full contemporary territorial area pair is established.

## Comparison to KH01/KH02/RH01/RH02/RH03
Existing Step3Q Central diagnostic cereal t / modeled resident: KH01 1.138; KH02 7.263; RH01 7.263; RH02 7.263; RH03 1.138 (see research/runs/2026-11-23T0219-M1-Potts-Rost-and-Khand-Rhun-diagnostic.md). The Otrar numbers are model-derived, include no matched census, and describe a single oasis/canal. They therefore **cannot validate or replace** either band, nor determine surplus, population or army strength. Otrar also demonstrates changing irrigated settlement extent by period: no stationary land-use fraction is defensible from it.

## Counterarguments and decision
The historical canal reconstruction is a useful closer ecological analogue to some possible river oases than English cereal farming. However, its yield, irrigation efficiency and modeled population are conditional rather than three independent observations. Its dated historical context is AD 200–1700, not Tolkien's Second Age. **No numerical transfer adopted.** No change to Good/Evil/Independent for Minimal, Central or Maximal. Preserve frozen data.

**Next source task:** Locate Meseth (2004) original field-area reconstruction and UNESCO (2004) settlement population methodology; determine if any independently measured contemporaneous cropped hectares and population exist. If unavailable, close this particular comparison as not identifiable and move to M3 routes/M2 army evidence.
