# LA-R3-001: identification audit of Umma's agricultural denominator (23 November 2026)

**Status:** SOURCE_OBSERVATION + arithmetic; **no accepted historical correction**. Scope: MO05, KH02, RH01, RH02. This note adds an *estimand/identification* test to earlier acreage audits, not another purported measurement of Second Age cultivation.

## Original source actually inspected

Robert McC. Adams, “An Interdisciplinary Overview of a Mesopotamian City and its Hinterlands,” *Cuneiform Digital Library Journal* 2008:1 (25 March 2008), https://cdli.earth/articles/cdlj/2008-1 (HTML paragraphs are stable section references).

* §5.1: 2,000 km² is **Steinkeller's approximate provincial extent**, not a surveyed cultivated-area denominator. §5.2: surface survey coverage was limited by dunes; only twenty Ur III sites identified by the older survey. §2.4 expressly declines to claim that Umma represents other provinces.
* §7.1: 785 bur (4,984 ha) provincial barley domain *cultivated*, an equal area held in alternate-year *fallow*, and 680 bur (4,318 ha) **šuku allotments**. These are administrative categories, not a universal land-cover census.
* §7.2: Adams reports **about 127 km²**, described as **“or 7 percent”**, *recorded as in use* even allowing for fallow. Our 127/2,000=6.35% is a calculated ratio, **not a reported 6.35% precision claim**. The article cites Dahl 2007:36 for the 127 km²; Dahl's page was **not independently read this session**.
* §§7.3–7.5: boundaries of the provincial domain are administratively constructed; canals extend beyond it and other cultivation could be omitted. Adams explicitly says actual irrigated limits require satellite imagery.
* §7.19: privately held palm orchards and vegetable gardens and rented land appear in individual transactions rather than comprehensive inventories. Consequently the record is **not an exhaustive count of productive acreage**.
* §4.3: the recorded 840 *erin* receiving a barley loan are **not proven soldiers**; do not use this as a muster coefficient. §6.13: even the reported 48% *bala* extraction from domain barley is disputed, and is **not** a transferable accessible-surplus share. Both are relevant objections for M2/military logistics.

## Independent arithmetic / category discrepancy

The companion executable `scripts/umma_identifiability.py` uses decimal arithmetic and was executed in a local container before commit.

| Quantity | Computation | Result | Epistemic label |
|---|---|---:|---|
| Administrative province area | 2,000 km² × 100 | 200,000 ha | estimated SOURCE_OBSERVATION |
| Named active cultivated domain + allotments | 4,984 + 4,318 | 9,302 ha | calculated from reported categories |
| Named active plus named fallow | 9,302 + 4,984 | 14,286 ha | literal sum, overlap unknown |
| Reported recorded area | 127 km² × 100 | 12,700 ha | approximate SOURCE_OBSERVATION |
| Literal sum less reported area | 14,286 − 12,700 | **1,586 ha** | **unresolved** |
| Active named / province | 9,302 / 200,000 | 4.651% | administrative category share, NOT total cultivated fraction |
| Reported recorded / province | 12,700 / 200,000 | 6.350% | institutional footprint proxy, NOT total cultivated fraction |
| Literal sum / province | 14,286 / 200,000 | 7.143% | category sum, NOT total cultivated fraction |

**Crucial identification issue:** Let `A` denote actively cultivated provincial-domain fields and allotments (9,302 ha), `U` unrecorded actively cultivated land (unknown), and `O` any overlap or inconsistent categorization (unknown). Total active cultivated area is **not identifiable** from `A` alone: even under a simplified disjoint-case model `T_active = A + U`, the source supplies no measurement of `U`. Fallow is not annual cropped acreage; 127 km² cannot be substituted for `T_active`. The 1,586 ha discrepancy means the literal three-category sum cannot automatically be treated as a disjoint inventory either. Two *mathematically possible* values of U in the script demonstrate nonidentifiability; neither is proposed as a historical scenario.

## Transfer gate and falsification

For any proposed analogue-based cultivated-area fraction `f` for a Middle-earth region, require (1) same temporal definition (annual cropped vs irrigable vs fallow); (2) complete field coverage, including private/noninstitutional plots; (3) geographically comparable denominator and independently measured perimeter; (4) ecology and water access; (5) source evidence for a plausible Second Age transfer. Adams does **not** meet (2), (3) or (5) for the intended transfer. The published fraction therefore cannot establish `f_MO05 = f_KH02 = f_RH01 = f_RH02 = 0.0635`.

If future evidence licenses an alternate fraction `f_alt`, a **conditional** cereal-only sensitivity under unchanged yields/other factors is `C_alt = C_frozen × f_alt/0.0635` *only if* the archived model's cereal equation is verified to be linear in this exact fraction for that row. It is not an accepted prediction; neither total economic tGVE nor armies may be scaled without examining their distinct equations and constraints. Do not use this formula with an invented `f_alt`.

## Objections and next work

1. Resolve Adams/Dahl's 127 km² versus 142.86 km² with Dahl 2007 p.36 or an original accounting tablet; **not yet resolved**.
2. Find an independently observed (not irrigation-capacity-modeled) *annual* cropped-area/territory pair with documented scope; prior Otrar canal capacity is not one.
3. Switch next to M2 muster/transport source distinctions and M3 sourced route topology rather than repeating the same source query. **Step3Q and Step4D unchanged.**
