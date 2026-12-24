# LA1 — draft people, land and food, March S.A. 3429 (2026-12-24)

## 1. Exact territorial baseline (not a 3429 census)

Base `bf8cf06`; BRIEF on `claude/project-thread-6pwr1v`; political map/helper from PR 188 branch `claude/project-thread-tfucfs` at `eb2000b` (not yet merged when started). The builder reads them from the base once merged, or `LA3429_MAP_ROOT=../la3429-map node evs/la3429/build_people.cjs --baseline` using a separate checkout. No game files copied or changed. Every map land hex has one holder/region. Register rows may share a hex (different cohorts); each is summed once, including withheld/unissued rows.

| People | Residents (rounded) | Output tGVE/yr (rounded) | Soldiers at stated share* |
|---|---:|---:|---:|
| Gondor | 9,673,166 | 15,922,553 | 78,353 |
| Arnor | 9,230,063 | 10,368,801 | 74,764 |
| Umbar | 1,924,771 | 4,487,214 | 15,591 |
| Imladris | 237,055 | 316,428 | not a single ethnic share |
| Harondor Men | 728,182 | 1,141,355 | 5,898 |
| Men of the Mountains | 3,073,507 | 3,267,986 | 24,895 |

*Rounded share of 0.81%; these are diagnostics, not working troops. Six resident/output pairs reproduce BRIEF §3. **All 29 peoples, 39 regions, 26,053 unique land hexes; 26,659 register cohort rows on 23,225 hexes; 2,828 land hexes with no register entry (no inferred residents); no unmatched rows.** Register and regional sums exactly 53,494,036.945900 population and 82,798,064.411500 tGVE (decimal micro-unit arithmetic). These are modelled quantities, not canonical counts. Unregistered is not proof of emptiness. Dwarven numbers here are geographical diagnostics, not a replacement for the separately recalculated Dwarves.

## 2. Why the older army denominators differ

At the **rounded** BRIEF shares (invert soldiers/share only to diagnose scope, never to set populations):

| People | Implied old denominator | Territorial minus implied | Sector/land explanation |
|---|---:|---:|---|
| Gondor | 11,637,284 | −1,964,118 | GO01–05/09/10 core lower Anduin, Ithilien, coast; GO06–08 Calenardhon/White Mountains now divided; GO11 Andrast/Drúwaith Iaur, GO12 Harondor excluded. Mountain region alone has 2,956,285 White Mountains-origin people; Harondor has 728,182 total. |
| Arnor | 8,509,136 | +720,927 | AR01–06/08 native Eriador and AR07 Minhiriath/Eryn Vorn. Map includes 7,656,721 native Eriador Men, 532,756 Eryn Vorn-origin, 512,061 Dunlending-origin, 338,857 Lindon-origin, 95,205 Eregion-origin, 50,894 mainland Númenórean-origin and 42,969 Bruinen locals. These are not all ethnic Dúnedain. |
| Umbar | 1,743,827 | +180,944 | UM01 cape/harbour, UM02 coastal supply hinterland, UM03 hypothetical northern havens. New outline contains 1,276,398 Umbar-origin and 648,374 Harad-origin; 423,760 Umbar-origin residents are in Far Harad. The old hypothetical mainland Númenórean allocation is not a separate census on these hexes. |
| Imladris | 124,810 | +112,245 | IM01 Bruinen valley and IM02 defended side valleys: crosswalk 120,632 + 4,317 = 124,949 Bruinen local proxies, not Elven census; new region includes 122,515 Eregion-origin, 78,953 Bruinen locals, 34,357 Eriador Men and 1,231 Northmen. 42,969 Bruinen locals instead fall in Arnor. |
| Harondor Men | 476,667 | +251,515 | GO12 Poros–Harnen claim vs separate neutral map: 234,942 Harondor-origin, 243,737 Lower Anduin, 166,827 Mordor, 82,675 Harad. |
| Men of the Mountains | 1,849,383 | +1,224,124 | GO08 Lossarnach/Lamedon/Morthond/Ringló and GO06–07 uplands/defences were Gondor's maximal historical proxy. New independent valleys hold 2,956,285 of 4,083,281 White Mountains-origin residents, plus 85,472 western coastal and smaller groups; 605,682 of that origin still live in Gondor, 415,897 in Calenardhon. |

**Evidence (derived):** original-sector-analogues.csv, original-faction-sector-crosswalk.csv, and exact joined source groups. The crosswalk's maximal corrected sector sums (GO 14.759m, AR 8.601m, UM 1.940m, IM 124,948) are not the same as the implied denominators: different original presets, owner/source geography, subsequent cohorts and rounded rates. The archaeology of the working setup note does not recover an exact numerical bridge; these are quantified scope explanations, not an asserted exact old-account reconciliation. Keep BRIEF working sizes unchanged.


## 3. Population proposals and historical comparisons

The executable evidence register is `evs/la3429/population_plan.cjs` (sources, access route, parameters and reasons). No exact 3429 census exists. England's observed collapse and recovery (4.81m in 1348, 1.90m in 1450, 2.83m in 1541) inform the low/recovered/high core range; no 1,728-year compound growth assumption. New England's relatively few net settlers and substantial late-17th-century population illustrate why nine ships are not a denominator for a realm. Existing colonies and native residents matter; neither their numbers nor Númenórean longevity can be inferred from that example. The middle keeps the core register, with a severe forest-origin retention sensitivity for Arnor. Three sparse-land analogues span roughly 0.49, 2.12 and 7.34 persons/km² (Iceland, Durness and Highlands respectively); same rule for all five named thin lands. These are territorial density ceilings rather than evidence of local headcounts. The upper comparison is provisional (indexed thesis excerpt). The register predates many events and some destruction may already be embedded in its proxies; avoid another unsupported fixed percentage.

Enedwaith and southern Greenwood adjustments transfer the proportion attributable to the relevant named origin to Dunland and Greenwood respectively (full survival of that share is an explicit guess). Drúwaith Iaur, excess in the other lands and net core changes have explicit unlocated demographic balances; no invented destination or deletion. Drúwaith Iaur's mostly Dunlending-origin register is not an ethnic Drúedain count. Neither Harondor nor Calenardhon is assumed to have suffered its later Third Age disasters yet. Imladris requires a different refugee accounting in part 4. Joint scenarios use the same low/middle/high parameter sets; destination min/max may reverse as more people move out of a sparse source.

## 4. Imladris: Elves are not Men

Tolkien's *Unfinished Tales*, History of Galadriel and Celeborn, and *Lord of the Rings*, Appendix B, SA1697 (read through Tolkien Gateway's [Sack of Eregion](https://tolkiengateway.net/wiki/Sack_of_Eregion), [SA1697](https://tolkiengateway.net/wiki/Second_Age_1697) and [Eriador](https://tolkiengateway.net/wiki/Eriador)) identify Elrond's Eregion refugees and a separate route through Khazad-dûm toward Lórinand. No numbers are supplied. The limited identifiable proxy pool is 122,515 Eregion-origin residents in Imladris plus 191,198 in ruined Eregion (not all Eregion-origin cohorts elsewhere). Separate Imladris's 114,540 human-origin residents and cap those at the same sparse density. The low/middle/high **guesses** use refugee survival 2.50/4.81, midpoint to 100%, 100%; and Imladris share 25%, 50%, 75% of those survivors. These are intentionally broad sensitivity parameters, not Elven growth or mortality rates. The survivors not assigned to Imladris go to Lórinand; any loss is explicitly an unlocated balance, not a proven death. The proposal does not silently count the same Eregion residents twice. Refugee ethnicity and total are the weakest inputs; other Eregion-origin cohorts outside the two focal regions remain unverified.
