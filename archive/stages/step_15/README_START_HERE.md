# Last Alliance S.A. 3429 — Step 3L: historical first shots for all economic production

**Purpose.** User's desired method is: every one of the 74 fixed territorial sub-areas receives a *first* numerical comparison transferred from the closest documented historical economic structure, even if imperfect; objections are recorded for second-order improvements. No calibration to pre-existing population, crown or army targets.

## What is new

- **74/74 physical regions**, with **178 active region-preset allocations** across Minimal, Central and Maximal territorial scenarios.
- Initial comparisons for **15 economic value-added categories**: cereals, other crops, orchards/vineyards, livestock, forestry, fishing/hunting, mining, food processing, textiles/leather, other manufacture, construction, trade/finance, shipping/transport, housing/domestic, public/other services.
- **Good / Last Alliance**, **Evil / Sauron-aligned**, and **Independent** grouped summaries for each of the three border scenarios. This is a *military-political grouping*, not a moral assertion about entire peoples.
- Standalone editable spreadsheet and offline browser explorer; independent switching of borders, ownership, inclusion and economic analogy. Original 777-cell geometry and previous model remain packaged in the nested Step 3K self-contained checkpoint.
- 74 regional objections, documented numerical source profiles and separate physically documented production benchmarks.

## Core calculation (not a Second Age GDP measurement)

1. Keep Step 3K's `first_shot_output_t` for `wheat_net_seed` and `barley_net_seed` **unchanged** for each preset allocation. Hay is **not** counted as human food or monetized without a price source.
2. Choose a documented historical value-added account/profile: England c.1300/1381, Sweden 1835, Norway 1835, Italy 1861/1891, Mongolia 1992 mixed with Sweden, or Arctic Inuit with Norway comparative non-hunting sectors. Every profile's *source link*, *date*, *component ratios*, and *transfer warning* are recorded.
3. Divide the historical profile's economic value for a sector by its historical arable crop/vegetable value. This yields a **documented historical relative-value ratio**. Multiply Step 3K's annual grain mass by this ratio to obtain an annual hypothetical **tGVE** (grain-value-equivalent) amount for the sector. This equates **the selling value of 1 tonne of net grain proxy with 1 tGVE**, as the reference numeraire, not 1 tonne of meat, iron or ship cargo.
4. Do **not** add earlier Step 3B workshop capacity revenue or old Step 3C partial GDP, since these would count the same activities twice.
5. For Forochel, Step 3K correctly had no cereal output. To avoid falsely estimating no society, use **late 19th-century Polar Inuit 0.5 persons /100 km²**, 1936–37 Greenland non-trading-group dietary intakes (3,268 kcal male and 2,634 female per adult per day), their midpoint (2,951), and USDA 3.4 million kcal per tonne dry wheat to generate a hunting-food equivalent. The non-hunting sectors borrow Norwegian 1835 ratios to fish/hunting incomes, **an especially weak extrapolation**, flagged as such.

**This is a first-shot, empirically anchored counterfactual full-scope output index. It is not confirmed archaeological output, not a physical product census, not a currency-exchange conversion, and not a validated GDP estimate.**

## Source profiles and their measurements

- **ENG1381**: broad English farming shares are **51.2% arable / 48.8% pastoral in the 1300s** and the **1381 GDP** division **45.5% agriculture / 28.8% industry / 25.7% services**. Different details of manufacturing/services and added forestry/fishing are borrowed from Sweden 1835. This source mix is explicit, not an English 1381 sector census. [Oxford historical national accounts](https://ora.ox.ac.uk/objects/uuid%3A7492273c-857d-45b4-9702-3716fca15418/files/rj9602229v)
- **SWEDEN1835**: contemporary-reconstructed economic value added per capita: vegetable agriculture £1.61; animal agriculture £0.96; forestry £0.54; fishing £0.02; mining £0.16; food processing £0.54; textiles/leather £0.60; other manufacture £0.31; building £0.31; and service categories from the same national-account table. The original national-account source groups vegetables, not strictly grain. [Edvinsson national accounts Table 1](https://www.historia.se/SPEH12.pdf?origin=publication_detail)
- **NORWAY1835**: 1835 accounts value-added lines include agriculture 51,569, forestry 14,150, fisheries 7,223, whaling 499, mining 2,800, manufacturing 19,000, construction 8,000, maritime shipping 8,603 and many service entries (all contemporary thousand NOK). The total agriculture line is split using the **separate but published Norway 1835 vegetable £1.09/animal £1.02** split; manufacturing divided using Sweden 1835 subindustry composition. [Norges Bank GDP by industry](https://www.norges-bank.no/contentassets/ce8120e0663146128a7df50da4d9e189/workingpaper_gdp-by-industry-1830-1930.pdf?ft=.pdf&v=09032017123509) and [Edvinsson Table 1](https://www.historia.se/SPEH12.pdf?origin=publication_detail)
- **ITALY1861**: complete Italian national accounts, agriculture+forest+fishing combined 8,615,517, mining 25,189, manufacturing 2,080,548, construction 199,769, trade 672,819, etc. Combined primary industries are split using Norwegian 1835 proportions; Italian agricultural mix uses **1891 gross shares**: cereals and pulses 29.4%, other field crops 9.6%, wine/olives/trees 34.6%, animal goods 23.4%, cocoons 3.1%. Gross farm shares are not strictly value-added shares, and 1891 is not 1861. [Italian GDP 1861](https://academic.oup.com/edited-volume/28378/chapter/215290589); [Italian 1891 commodity shares](https://academic.oup.com/view-large/497810502)
- **MONGOLIA1992**: State-reported 1992 value of farm gross output: **1,800 million tugriks animal husbandry / 422 million crops** (constant 1986 prices). These form the pastoral-to-cereal ratio; all nonfarm categories use Swedish 1835 national accounts. This is a **modern socialist/post-socialist** comparator for ancient Khand and Rhûn, very far from period-matched; the user prefers an explicit weak shot to a made-up ratio. [IMF historical account](https://www.elibrary.imf.org/view/journals/002/1997/092/article-A001-en.xml)
- **ARCTIC1937**: density from late nineteenth-century Polar Inuit and recorded 1936–37 East Greenland diet. Non-hunting economic structure from Norway 1835 is exceptionally speculative. [Polar Inuit historical density](https://gwern.net/doc/sociology/2022-boyd.pdf); [Greenland diet](https://pmc.ncbi.nlm.nih.gov/articles/PMC8172218/); [USDA wheat caloric reference](https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg20.pdf)

## Which outputs are real physical quantities?

- **Grain (Step 3K first-shot)**: nominal tonnes of net grain proxy. It is not a reliable farm-gate price, and for some regions was itself a transfer from total arable or garden acreage.
- **Hay (Maximal Arnor)**: historical pasture/hay tonnes; kept out of human cereal and GDP totals pending comparable fodder valuation.
- **Other 14 first-shot economic categories**: **tGVE**, a quantity of *value*, not tonnes of products. Do not describe a figure of 10,000 tGVE mining as 10,000 tonnes of ore.
- **Physical benchmarks table** shows additional documented site/production examples, **not additive outputs**, because the actual establishment count and intermediate inputs have not been reconstructed.

## Main methodological objections (recorded, not used to stall first shots)

1. Historical national/regional value-added shares do not specify total population/occupations of S.A. 3429 territories. Scaling all industry from cereal harvest is **particularly poor for Dwarves, ports and uninhabited frontiers**.
2. Some historical numbers measure **gross output** (1891 Italian crop shares, 1992 Mongolian husbandry) and are compared to source **value added**. They remain first-shot ratios only.
3. Economic **time periods differ**: medieval England, 1835 Sweden/Norway, 1861/1891 Italy, and modern Mongolia. Technologies and prices are not interchangeable.
4. Step 3K's cereal proxy may not represent actual cereal harvest in **Entwives' gardens, rural Elven groves, volcanic Mordor** or other unusual landscapes.
5. The current whole-economy profiles are generic national structures: **Khazad-dûm's mithril and mining**, Círdan's construction of ships and Umbar's overseas commercial fleets are poorly captured. An additional mining/shipyard physical comparator is preserved separately.
6. Crop share and price ratios are not labor or fiscal surplus. **Government crowns** require separate state fiscal extraction assumptions, and army support requires logistics.
7. Historical land-use percentages and Tolkien boundary assumptions from Step 3K are still first shots; there is no fresh political map reassessment here.
8. Eriador/Lindon/Greenwood and regional eastern peoples are **heterogeneous**. Good/Evil is shorthand for campaign alignment, not an ethical characterization.
9. Where a historical profile does not separate orchard output (e.g., Sweden/England/Norway), the orchard category records **0 separately identified**. It is *not* evidence that no fruit was grown; it may be included in broader vegetable agriculture.

## How to edit

1. In `Last_Alliance_Step3L_Historical_Whole_Economy_EDITABLE.xlsx`, set `OVERVIEW!B3` to **Minimal / Central / Maximal**.
2. In `EDIT_74_SECTORS`, change `Owner EDIT` (political attribution), `Include 1/0`, `Historical profile EDIT` (choose a different documented economic comparator), or the scale multipliers (defaults 1, **not empirical claims**).
3. In `PROFILE_SOURCES`, change the historical output ratios to implement further evidence or a second-shot adjustment. The workbook recalculates `FACTIONS_LIVE` and `GOOD_EVIL_LIVE`.
4. For visual editing, open `SA3429_Step3L_All_Production_Explorer.html` (offline), and **Export scenario JSON** to preserve your edits. JSON from Step 3K is not identical in schema; it must be translated if applied here.
5. Reassigning an existing allocated region's owner transfers its credited production. To change which of the **777 conflicting political claim cells** are actually active, use the nested previous boundary/terrain explorer, then rebuild these economic allocations.

## Files

- `SA3429_74_Sector_Economy_By_Preset.csv` — 178 allocated entries × 15 modeled value-added categories.
- `Faction_All_Outputs_Min_Central_Max.csv` — every playable faction and Independent × 3 presets.
- `GOOD_EVIL_INDEPENDENT_All_Presets.csv` — geopolitical comparison.
- `Historical_Observed_Value_Added_Profiles.csv` — all model ratios and source URLs.
- `74_Region_Specific_Objections.csv` — 74 individual transferred-evidence concerns.
- `Physical_Historical_Output_Benchmarks.csv` — examples that must not be added to values without further calculation.
- `Last_Alliance_Step3L_Historical_Whole_Economy_EDITABLE.xlsx` — formula-driven and user-editable.
- `SA3429_Step3L_All_Production_Explorer.html` — fully offline scenario explorer.
- `scripts/` (in ZIP), `inputs/step3k/results/` (in ZIP), nested `source_previous_checkpoint/` (in ZIP), and SHA-256 manifest.

## Rebuild from ZIP

Requires Python 3.11+ and `artifact_tool` to produce the `.xlsx`. From within the extracted archive's root directory:

```bash
export LA_STEP3K_ROOT="$PWD/inputs/step3k"
export LA_STEP3L_OUT="$PWD/rebuilt_outputs"
python scripts/build_last_alliance_step3L.py
python scripts/build_step3L_workbook.py
python scripts/build_step3L_explorer.py
```

This rebuilds the quantitative CSVs from packaged original Step3K records (no older chats needed), then builds the editable spreadsheet and explorer. Compare the numerical outputs with the archived CSVs (timestamps/XLSX zip metadata need not match).
