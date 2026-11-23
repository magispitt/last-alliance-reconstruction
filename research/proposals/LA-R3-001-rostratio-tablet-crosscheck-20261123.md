# LA-R3-001 — independent tablet-summary cross-check (23 November 2026)

**Status: SOURCE_OBSERVATION / COMPUTED; no accepted Middle-earth transfer.** This is a new cross-check of the previously unresolved 127 km² versus 142.86 km² discrepancy, not a resolution of the original tablets.

## Source inspected
Stephanie Rost (2020), “Insights into the Administration of Ancient Irrigation Systems in Third Millennium BCE Mesopotamia,” in *Mathematics, Administrative and Economic Activities in Ancient Worlds*, chapter 5, pp. 159–200, **pp. 162–166, especially §5.1.3 p.165–166**. DOI: https://doi.org/10.1007/978-3-030-48389-0_5 ; accessible text: https://www.academia.edu/77562872/Insights_into_the_Administration_of_Ancient_Irrigation_Systems_in_Third_Millennium_BCE_Mesopotamia .

Rost cites **three actual land-survey tablets** (footnote 7): **MCS 6, 83 / BM 105334 (AS 2); MVN 21, 341 (undated); AnOr 1, 303 (undated)**. On p.165 she reports **2,249 bur 15 iku** for provincial-sector agricultural land, including **785 bur cultivated state land, 785 bur fallow and 679 bur 15 iku subsistence plots**, relying on Vanderroost (2008:131–132; 2012a I:87–93) and earlier studies. These are three named tablet witnesses **as cited by Rost**, not tablets independently transcribed here. Rost's phrase “land cultivated by the provincial sector” is an administrative umbrella **including fallow**, not annual cropped hectares.

Rost p.166 states a conversion **1 bur ≈ 6.48 ha** and an approximate aggregate **14,000 ha**. Adams (2008), CDLJ 2008:1 §§7.1–7.2 (https://cdli.earth/articles/cdlj/2008-1), reports **4,984 ha cropped domain + 4,984 ha fallow + 4,318 ha allotments = 14,286 ha** by literal addition but prints about **127 km² = 12,700 ha** (attributed to Dahl 2007:36). Both sources therefore give a substantially larger named-category sum than Adams's 127 km², but **do not yet explain** why the published total differs.

## Unit cross-check (executed in local Python Decimal)
Assuming the conventional **18 iku per bur** for the arithmetic, Rost's 2,249 bur 15 iku = **2,249.833333... bur**. At **6.48 ha/bur** this is **14,578.92 ha**. Adams's category-rounded hectares total **14,286 ha**; the difference is **292.92 ha**, illustrating that unit conventions/rounding must be checked before treating them as identical measured totals. Rost's converted aggregate exceeds the 12,700 ha figure by **1,878.92 ha**. These are calculations from **different published approximations**, not a correction to either publication. Do not assert that a single 6.48-ha conversion was used by Adams: 4,984/785 ≈ 6.349 ha/bur.

Rost p.162–163 (§5.1.2) explicitly distinguishes governor-controlled **institutional** lands from the larger **royal sector** and states that her irrigation documents exclusively describe the institutional sector. Thus even a perfect reconciliation of the tablet category total would **not** identify all Umma cultivation, much less annual cropped share in MO05/KH02/RH01/RH02.

## Required follow-up and historical transfer gate
1. Inspect Dahl (2007) *The Ruling Family of Ur III Umma*, **p.36 and p.180**, and Vanderroost (2012a I:87–93), for the precise origin of **127 km²**, measurement conversions, whether royal lands are omitted, and possible rounding/overlap. Neither original was read in this session.
2. Compare the three identified tablets directly before claiming a corrected ancient total; Rost is a secondary synthesis of them.
3. No measured total annual cultivated-area/territory ratio was obtained; **6.35% remains unidentifiable as total cultivation**, and there is no justified conditional numerical replacement for the four Middle-earth regions. Do not scale cereals, tGVE or armies.
4. Frozen Step3Q and Step4D untouched. Next independent workstream: M3 route provenance or M2 faction-phase ledger.

**Verification:** Local Python Decimal script executed and printed PASS for the arithmetic; this note's companion test is not claimed to have run from a GitHub checkout.
