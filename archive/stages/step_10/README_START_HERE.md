# Last Alliance — Step 3Q first-order integration checkpoint

**Status: the first-order numerical reconstruction is closed as an explicitly conditional baseline. The next research phase is the systematic second-order review of accumulated objections, not another first-order preliminary stage.**

## Scope and continuity

The inherited region geography, crop totals, whole-economy values, population, mobilization analogues, alternative fiscal comparisons, gross livestock stocks, partially observed iron capacity, and preliminary route comparisons are preserved unchanged from Steps 3K–3P. The current checkpoint adds **an integrated four-phase planning comparison**, 90-day and year-round cereal demands, shares of *gross harvest that would need to become army-accessible*, equipment-iron demand, packhorse needs at two hypothetical all-land supply radii, and a transparent what-if gross-harvest sensitivity grid. It **does not** alter the source objection registers or retroactively 'fix' suspicious Dwarven, Elven, Orc or eastern pastoral estimates.

The historical demographic and economic assumptions are not time-varying between S.A. 3429, 3434, and 3441: chronological phase comparisons hold them constant as an explicit simplifying assumption. Sauron's initial attack is not the same military event as the mobilization of the Last Alliance years later.

## Read these files first

1. `outputs/Last_Alliance_Step3Q_First_Order_Integrated_EDITABLE.xlsx`: formula-based, editable nine-tab research workbook. Edit historical assumptions on the blue-cell Assumptions tab. Core comparison is on Phase Comparisons, Factions and Coalitions tabs.
2. `outputs/SA3429_Four_Campaign_Phases_Three_Presets.csv`: 12 scenarios (four per border interpretation): S.A. 3429 Gondor vs Mordor; Gondor vs hypothetically all Evil; S.A. 3434 the fully assembled coalitions; S.A. 3434–3441 year-round siege force.
3. `outputs/SA3429_39_Faction_First_Order_Integrated.csv`, `outputs/SA3429_9_Coalition_First_Order_Integrated.csv`: all three border interpretations.
4. `outputs/SA3429_178_Region_First_Order_Integrated.csv`: original 178 records with additional calculations, all original fields preserved. 74 distinct subregions.
5. `outputs/Gross_Harvest_Access_Illustrative_Sensitivity_NOT_Actual_Surplus.csv`: strictly hypothetical 0.1%, 0.25%, 1%, 5% access fractions. **Not evidence these resources are available**.
6. `outputs/74_Cumulative_Objections_Through_3Q_For_Later.csv`: every inherited objection column intact, plus a new operational integration objection for all 74 subregions.
7. `source_inputs/` contains the six complete Step 3P source CSVs used to rebuild the integration.
8. `source_previous_checkpoint/Last_Alliance_SA3429_Step3P_Physical_Resources_Routes_FIRST_SHOT_SELF_CONTAINED.zip` nests the complete preceding model, including all previous checkpoints.
9. `scripts/build_step3q.py`: standard-library-only rebuild of the calculation CSVs, sourcing from `source_inputs/` when this archive is extracted; `scripts/build_workbook.py` requires installed `artifact_tool`.

## Central first-order comparison (conditional historical analogues only)

| Case | Good funded/recruited comparator | Evil funded/recruited comparator |
|---|---:|---:|
| S.A. 3429: Gondor vs Mordor ONLY | 22,005 | 5,983 |
| S.A. 3429: Gondor vs full Sauron-aligned coalition, all mobilized | 22,005 | 16,884 |
| S.A. 3434: Dagorlad, all nominal coalition contributors | 38,787 | 16,884 |
| S.A. 3434–3441: stable 365-day establishment snapshot | 34,434 | 12,794 |

These numerical outputs **are not plausible claimed eyewitness counts or confirmed troops on the field**. They are inherited Step 3M recruitment comparators restricted by the Step 3N Roman professional-military expenditure analogue, which is particularly inappropriate for Mongol-style pastoral musters and potentially for Orc military organization. The figures are consistent within this deliberately narrow first shot, but the institutional model is not demonstrated for Sauron, Gondor, elves, or dwarves. The initial invasion occurs *before* the alliance; the all-Evil option is a counterfactual upper financing comparator rather than a dated S.A. 3429 muster.

## Food and transport implications

- Soldiers modeled at **0.85 kg cereals/day** from an ancient Roman reference, annual grain output inherited from Step 3K.
- Central 90-day demands: Good **2,967 t**, Evil **1,292 t**. These correspond to **0.195%** and **0.112%** of the factions' gross annual cereals, respectively. They are not evidence that the cereal was stored, exportable, or available in a given battle season.
- Central 365-day demands: Good **10,683 t**, Evil **3,969 t**; correspond to **0.703%** and **0.345%** of gross annual cereals.
- All-land packhorse analogues are **0.062** per infantry for a 26-mi supply leg, **0.375** per infantry for a 52-mi leg. These are transported-demand equivalents and cannot be compared directly to gross equine inventories as though every horse were a spare pack animal.
- Equipment uses a **7.6-kg iron-per-soldier** Roman legion material benchmark as demand only. Actual workshops, iron inventory, smith capacity and training not measured.
- The seven-year cereal calculation assumes a force of identical size throughout, which is not historically demonstrated and is **not** an attrition model.
- **No fixed annual combat or non-combat mortality rate is applied.** The unsupported 5% annual siege loss example from Step 3O is kept only inside the historical archived file and never used in the active model. Battle casualties should be resolved by the game and noncombat disease separately in the future if justified by historical evidence.

## Routes: do not assert certainty that isn't present

The inherited twelve measured/inferred legs and five combined route comparators are retained in `source_inputs`. Their largest uncertainty is chronological and geographical: much of the route mileage is derived from Third Age Fellowship travel, not the Second Age army. Path lengths for Harad, Khand, Rhûn and some northern contingents remain unmeasured. Accordingly, no invented arrival fraction is used to reduce the hypothetical coalition army numbers. A precise field deployment cannot be claimed without resolving those route and logistics objections in the second-order pass.

## What was intentionally NOT fabricated

True requisitionable food surplus, civilian diets and storage, owner-controlled livestock availability, military remount inventories, iron smelter throughput, usable fleet tonnage, wagon numbers, seasonal roads, actual generals' orders, battlefield strength at Dagorlad, on-table losses, replacement rates, and the proportion of a siege army fighting at any given moment.

**This is a substantive completion of the *first-shot audit*, NOT a verification of true military deployment.** Leaving unsupported quantities explicitly unresolved is better than importing arbitrary access/attrition assumptions solely to obtain a definite answer. The next phase is to tackle all accumulated objections systematically, quantify changes where historical or Tolkien evidence permits, and generate a revised second-order model.

## Source references

- Ration: https://brill.com/display/book/9789004687189/BP000017.pdf (Roman 850g comparison among alternatives)
- Second Age chronology: https://encyclopedia-of-arda.com/chronicle.html?c=The+War+of+the+Alliance&endage=2&endyear=3441&startage=2&startyear=3429
- Historical source URLs, original regional profiles and route references: complete inherited Step 3P nested archive and `source_inputs/`.

## Rebuild and verification

Run `python scripts/build_step3q.py` from the extracted package to regenerate the integrated CSVs and QA. If `artifact_tool` is available, run `python scripts/build_workbook.py` for the workbook. The source checkpoint is included so there is no dependency on chat history or live websites for the original inputs. All tables must retain **178 region–preset records, 39 faction–preset rows, nine coalition–preset rows, 74 cumulative objections, and 12 military phase comparisons.**
