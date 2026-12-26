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

## 5. Output and food

Middle estimates preserve the destination region's exact baseline tGVE per resident, rather than treating military SP as literal farming. Formula: output × 2.25% / 0.00085, floor yearly and divide by 12, floor monthly. LA1 pools each people before eventual depot-level rounding (no catchments created). All regional output and yearly/monthly SP ranges are in `people.json`.

| People | Middle tGVE/yr (rounded) | Monthly SP | Working personnel ×30 | Before animal/other costs |
|---|---:|---:|---:|---:|
| Gondor | 15,287,524 | 33,722,479 | 2,827,860 | 30,894,619 |
| Arnor | 9,885,648 | 21,806,577 | 2,067,720 | 19,738,857 |
| Umbar | 4,487,214 | 9,898,267 | 423,750 | 9,474,517 |
| Imladris | 260,525 | 574,687 | 217,170 | 357,517 |

An animal adds 60 SP/month; no 3429 animal quantities are approved yet, so the comparison is a personnel-only lower bound, not a physical supply guarantee. The remaining SP could at most feed 514,910 / 328,980 / 157,908 / 5,958 animals respectively if nothing else used it. Construction, upkeep, freight, carried food, storage, and lawful routes are later work. The builder and verifier run in under a minute without packages. Verified exact original register totals and every land hex once; all three proposed population totals equal the original plus respectively −10,914,032.545888, −1,988,959.046696, and +9,248,981.420315 unlocated net demographic balances. Internal transfers cancel exactly. These balances are explicitly uncertain, not a disappearance of people without account. All output arithmetic and marks verified.

## 6. Army recommendation (not activated)

Nearest whole person, at the BRIEF rates: Gondor 9,112,180.773333 × 0.0081 = **73,809** vs 94,262; Arnor 8,799,971.713125 × 0.0081 = **71,280** vs 68,924; Umbar 1,924,771.467610 × 0.0081 = **15,591** vs 14,125. Imladris 119,191.505160 Elves × 0.058 = **6,913** (Elves only); 75,983.200000 Men × 0.0081 contributes about 615; combined rounded total **7,529** vs working 7,239. (Rounded components need not sum to rounded total.) The Men can be counted only if Angus approves their eligibility at the same human share; no evidence of all serving Elrond. Harondor's separate sparse scenario would imply 2,345 vs 3,861, and the unchanged territorial Mountain-Men proxy implies 24,895 vs the setup note's 14,980; neither is an adopted revision. Recommend the middle demographic and corresponding military estimates as the draft starting point, not recalibration to match armies. Retain all working army sizes until Angus approves populations, the refugee and migration assumptions, and Imladris recruitment policy. No troop inventories, towns, depots, or 1693 changes.

## 5. Changes of 26 December 2026 (Claude)

**Calenardhon and Harondor keep the register's people.** The draft cut both to the density of Durness in northern Scotland in 1801 (2.1 persons per km²). Two faults:

- *It counted the thinness twice.* The register's people for these lands were estimated for 3429 to begin with. The original sector GO06, "Calenardhon and upper Entwash", already says "early Gondor provincial settlement intensity uncertain" and uses a frontier share of ploughland, 4.6%. It gives 6.6 persons per km², against 24.1 in the rest of Gondor. That is a thinly settled land already.
- *Durness is a poor match*: a far northern coast of rock and moor, against a grass plain crossed by the great road of a kingdom, with fortresses at both ends.

A better parallel is the project's own comparison for this land, northern England. Yorkshire had 44,304 people in 1086, after the devastation of 1069 to 1070, and 406,782 in 1290 (Broadberry et al., table 8B, p. 25, read directly). On 14,850 km² (area of 1831) that is 3.0 and 27 persons per km². Calenardhon at 6.6 lies near the bottom of that range, 1,700 years after Sauron's army passed through. No text found calls it empty in 3429: Tolkien Gateway dates its losses to the plague of T.A. 1636 and after. Low is now Yorkshire in 1086; middle and high are the register. Effect: Gondor gains about 4,500 soldiers against the draft.

Enedwaith, Drúwaith Iaur and the southern Greenwood stay cut, because a text supports each: the felled forests and driven-out people, the land without Númenórean settlement, and Oropher's move north. The density used there (2.1) is close to Yorkshire's 3.0 after its devastation.

**No one serves in two armies.** The draft counted everyone on a realm's land for that realm, but the armies of Lindon, Mordor and Harad already count all their own people, wherever they live. Arnor's land holds 338,857 Elves of Lindon, Umbar's 648,374 Haradrim, Harondor's 166,827 people of Mordor and 82,675 Haradrim, Gondor's 80,545 people of Mordor. They are taken out of the new armies. In return Umbar's army counts the 423,760 people of Umbar on Far Harad's land, as in 1693. The food their land gives stays with the holder of the land.

**Greenwood and Lórinand.** The Elves of the two forests number as many as in 1693, plus the refugees. About 356,000 move from south to north with Oropher; those left in the south are Lórinand's by Angus's choice.

**The Dunlendings and the Men of Eryn Vorn** are counted on their own land, like the Men of the Mountains. In 1693 the Dunlendings' 22,720 included people who now live in Arnor and on the Drúedain's land.

**The Longbeards of Gundabad move with their people.** The register has 97,304 of them on land the Orcs hold in 3429. The map puts them in the eastern Grey Mountains, so their people and food go there; without that their 5,642 soldiers would have had food for 79.
