# LA1 — March S.A. 3429, draft for Angus (2026-12-24)

**Result:** 29 peoples, 39 regions, 26,053 distinct land hexes. The register's 26,659 cohort rows (23,225 hexes) join exactly: **53,494,036.945900** residents and **82,798,064.411500 tGVE/year**. No double count; 2,828 hexes have no registered cohort, not proven empty. See [full evidence, §1–2](LA1-evidence.md) for the reproduced six-row BRIEF table and quantified sector crosswalk (Gondor excludes mountain valleys and Harondor; Arnor includes native Eriador and forest origins; Umbar includes native Harad; Imladris's old IM01–02 proxies were not an Elven census). Old rounded army shares do not uniquely reconstruct the original denominators.

| People | Residents low / middle / high | Middle tGVE/year | Monthly SP | Working army → implied |
|---|---:|---:|---:|---:|
| Gondor | 5,265,520 / 9,112,181 / 14,001,773 | 15,287,524 | 33,722,479 | 94,262 → 73,809 |
| Arnor | 5,228,565 / 8,799,972 / 13,236,525 | 9,885,648 | 21,806,577 | 68,924 → 71,280 |
| Umbar | 1,132,454 / 1,924,771 / 2,866,896 | 4,487,214 | 9,898,267 | 14,125 → 15,591 |
| Imladris | 58,168 / 195,175 / 349,825 | 260,525 | 574,687 | 7,239 → 7,529* |

Derived, not approved. *Imladris: 119,192 Elves, 75,983 Men at middle; 6,913 Elves-only or 7,529 combined if Men muster at 0.81% (Elves 5.80%). Eregion refugees are textual evidence, their number/survival/division guesses. Working armies' personnel food/month: 2,827,860; 2,067,720; 423,750; 217,170 SP respectively. Animal quantities are absent; add 60 SP per animal per month. Output keeps regional per-person rates; SP is pooled before future depot rounding, not proof of physical delivery.

| Thin region | Low / middle / high residents |
|---|---:|
| Enedwaith | 35,122 / 153,335 / 530,770 |
| Drúwaith Iaur | 80,123 / 349,797 / 672,642 |
| Calenardhon | 61,307 / 267,653 / 828,638 |
| Harondor | 66,325 / 289,558 / 728,182 |
| Southern Greenwood | 65,854 / 287,504 / 662,026 |

The historical analogues are documented in [evidence](LA1-evidence.md) and [marked parameters](../../la3429/population_plan.cjs). Middle moves ~559,410 from Enedwaith to Dunland, ~356,270 from southern to northern Greenwood; the Eregion refugee ledger conserves its identifiable pool with an explicit unlocated balance. Net middle unlocated demographic difference −1,988,959 (loss, migration or proxy error, not proven deaths). The applied density caps and refugee shares are the weakest numbers. Later Third Age plague was not backdated.

**Decisions:** Recommend middle as a provisional demographic starting point, not an exact census. Angus must approve the recovery envelope, thin-land caps and uncertain internal/unlocated movements, Imladris refugee division and eligibility of Men, and any consequent army changes. Harondor would imply 2,345 soldiers; Mountain-Men unchanged territorial proxy 24,895; both require separate review. No working sizes changed.

**Check:** `LA3429_MAP_ROOT=../la3429-map node evs/la3429/verify_people.cjs` passed all baseline, scenario, range, SP, marking and territorial checks (map PR #188 at eb2000b). When that map merges, omit the environment override. No campaign tests or engine changes; no towns, depots or army lists.
