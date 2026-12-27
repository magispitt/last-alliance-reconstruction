# LA1: the land, people and army sizes of March S.A. 3429

Done by ChatGPT on 24 December 2026 (PR 194), checked and finished by Claude on 26 December. Data: `evs/la3429/people.json` and `army_sizes.json`. Evidence: [LA1-evidence.md](LA1-evidence.md); its section 5 has the changes of 26 December and overrules the sections before it.

**Result.** The project's register of people by hex joins the 3429 map exactly: 29 peoples, 39 regions, 26,053 land hexes, 53,494,037 residents. Nothing is counted twice.

| People | Residents, middle (low to high) | Food a month | Soldiers (low to high) | Before |
|---|---:|---:|---:|---:|
| Gondor | 9,673,166 (5,581,000 to 14,001,773) | 35,123,278 | **77,700** (44,822 to 112,443) | 94,262 |
| Arnor | 8,799,972 (5,228,565 to 13,236,525) | 21,806,577 | **68,663** (40,797 to 103,280) | 68,924 |
| Umbar | 1,924,771 (1,132,454 to 2,866,896) | 9,898,267 | **13,771** (9,515 to 18,832) | 14,125 |
| Imladris | 195,175 (58,168 to 349,825) | 574,687 | **7,529** (2,505 to 14,574) | 7,239 |
| Greenwood | 1,465,639 | 2,856,185 | **72,634** (51,970 to 84,863) | 78,762 |
| Lórinand | 600,721 | 1,214,731 | **26,689** (14,639 to 44,988) | 14,142 |
| Harondor Men | 728,182 | 2,517,695 | **3,877** (2,170 to 3,877) | 3,861 |
| Men of the Mountains | 3,073,507 | 7,208,792 | **24,895** | 14,980 |
| Dunlendings | 1,204,207 | 2,896,359 | **9,754** (9,130 to 10,370) | 22,720 |
| Men of Eryn Vorn | 179,253 | 352,330 | **1,452** | 4,783 |

The other peoples keep their 1693 sizes.

**Why Gondor shrinks.** The older figure counted people who live on land the new map gives to the Men of the Mountains, Harondor and others. Gondor and the Men of the Mountains together change little: 102,595 now, 109,242 before.

**Weakest numbers.** How many Elves of Eregion survived and where they went (a guess, and the source of Imladris's army and of about 6,900 of Lórinand's soldiers). How many Elves left the southern Greenwood. How far Eriador recovered from the war of the 1690s.

**Check:** `node evs/la3429/verify_people.cjs`.
