# Erebor to the Iron Hills Dwarves: what it adds (2026-12-24)

Owner decision: the mountain (hexes 136,-41 and 137,-42) belongs to the Longbeards from the start, and their resources are recalculated by the method used for every other people. No city: that is T.A. 1999.

| S.A. 1693 | Before | After | Change |
|---|---:|---:|---:|
| Iron Hills Dwarves, people | 97,369 | 99,753 | +2,384 |
| Iron Hills Dwarves, soldiers | 5,646 | 5,784 | +138 |
| Iron Hills Dwarves, food a month (SP) | 369,023 | 378,197 | +9,174 |
| Northmen, soldiers | 9,501 | 9,501 | 0 |
| Northmen, food a month (SP) | 4,550,211 | 4,549,815 | -396 |

## Calculation

- Land: 2 hexes x 322.9913519 km2 = 645.98 km2.
- People: x 3.68993567 per km2, the density behind the Iron Hills land (sector NE09, `p01r/original-faction-sector-crosswalk.csv`) = 2,383.6.
- Soldiers: 99,753.0 x 5.7987555% (Swiss register, one third in the field) = 5,784.4. Before: 97,369.4 x the same = 5,646.2.
- Output: 2,383.6 x 1.66953690 tGVE a head (Iron Hills account, 162,561.778 / 97,369.383) = 3,979.57 tGVE a year, plus the 179.40 the two hexes already give (`p01r/reconciled/cohort-hex-register.csv.gz`).
- Food: x 2.25% / 0.00085 tGVE per SP / 12 months = 9,174 SP a month. 138 soldiers eat 4,140.
- The two hexes hold 151 Northmen. As on the rest of the Iron Hills land they stay, pay to the Dwarves and still count as Northmen for recruiting, so the Northmen lose output only.

Derived: everything in the table, from the project's own rates. Guess: that Dwarves lived at Erebor as thickly as in the Iron Hills. No text gives numbers; Tolkien Gateway says only that the Longbeards held the mountain from at least the early Second Age (The Peoples of Middle-earth, Of Dwarves and Men).

S.A. 3429 uses the same figures, since the project counts no growth between the two dates.
