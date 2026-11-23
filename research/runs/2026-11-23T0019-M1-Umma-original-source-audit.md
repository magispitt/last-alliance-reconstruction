# 2026-11-23 00:19 MDT — M1 LA-R3-001 source audit and reproducible diagnostic

## Substantive work
1. **Original source read**: Robert McC. Adams (2008), *An Interdisciplinary Overview of a Mesopotamian City and its Hinterlands*, CDLJ 2008:1, https://cdli.earth/articles/cdlj/2008-1 , §§2.4, 5.1–5.4, 7.1–7.5, 7.19. Original article inspected, not merely a search excerpt. Found a **category and arithmetic problem** in the frequently transferred 6.35% ratio. Adams's 127 km²/2,000 km² measures reported **institutional** domain use (including fallow), not total cultivated territory. His individual stated components 4,984 ha cropped domain + 4,984 ha fallow + 4,318 ha allotments add to 142.86 km², not 127 km². Whether overlap/rounding/record-definition reconciles this remains UNKNOWN. Adams expressly discusses undocumented fields and non-domain orchards and gardens.
2. **Independent literature lead**: Stephanie Rost (2015), *Watercourse Management and Political Centralization in Third-Millennium B.C. Southern Mesopotamia*, Stony Brook institutional dissertation record https://commons.library.stonybrook.edu/stony-brook-theses-and-dissertations-collection/3601/ . **Only abstract/catalog verified**; no cultivated/total-area ratio established and no replacement transferred.
3. **Actual frozen archive checked**: `archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv` Git blob `b8f3e37c29af5b5a2e866e17e4211686cef8ba11`. Parsed source CSV using connected-tool JavaScript CSV parser and checked ten records for four regions: 2 Minimal, 4 Central, 4 Maximal. Four-region Central annual cereal sum = **621,712.23 t**; tGVE sum = **4,845,588.5580310629** (exact decimal verified independently). The original numeric model was not modified.
4. **New diagnostic script**: `scripts/umma_domain_sensitivity.py` reads actual frozen archive CSV and asserts counts and totals; calculates **ILLUSTRATIVE ONLY** cereal linear rescaling under three institutional-category definitions. No new land-use share is adopted, no tGVE or demographic rescaling. The code has been committed, but **the committed Python script was NOT executed in a repository checkout**.

## Independently executed arithmetic / illustration
The connected-tool runtime parsed the actual 178-row CSV and computed the following **hypothetical** cereal outputs under `C(f)=C(0.0635)*f/0.0635`; these are not historical reconstructions and not evidence for alternative cultivation percentages:

| Preset | Included contested regions | Frozen cereals t/year | Illustrative f=0.04651 | Illustrative f=0.07143 |
|---|---:|---:|---:|---:|
| Minimal | 2 | 316,065.85 | 231,499.57 | 355,536.75 |
| Central | 4 | 621,712.23 | 455,367.49 | 699,352.83 |
| Maximal | 4 | 621,712.23 | 455,367.49 | 699,352.83 |

This is a sensitivity to **different readings of the same Umma institutional records**, NOT a set of sourced Middle-earth cultivated-area scenarios. The equation does not establish Step3Q model linearity, and no approved Good/Evil/Independent output changes. The baseline remains unchanged in all three presets. These four regions are Evil-aligned in the archive; any other alignments' direct modeled effect is zero in this illustrative isolated computation.

## Files
- `research/proposals/LA-R3-001-Umma-domain-denominator-audit.md`
- `scripts/umma_domain_sensitivity.py`
- This append-only run report.

## Status / remaining uncertainty
M1 issue #1 advanced with a real primary-source methodological finding, not closed. Original institutional denominator cannot license total cultivated land in four Middle-earth regions. No independent same-era matched cultivated/territorial fraction verified; must inspect full Rost and Dahl 2007:36 and trace cuneiform category arithmetic. M0, M2–M6 unchanged. No accepted Step3Q or Step4D changes. GitHub CI status and Python execution remain unverified.

## Single next bounded task
Open Rost (2015) full dissertation and Dahl (2007:36) or the underlying Umma land accounts to determine whether Adams's 127 km² and 142.86 km² can be reconciled, and whether any independently measured **total** cultivated-land numerator with matched territorial denominator exists. If not, mark the transfer unidentifiable and advance LA-R3-002 instead of recycling this source objection.
