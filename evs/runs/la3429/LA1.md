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

