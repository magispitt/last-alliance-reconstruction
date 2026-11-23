# 2026-11-23 M1 Umma accounting follow-up

## Completed substantive work
1. Re-inspected Robert McC. Adams, *An Interdisciplinary Overview of a Mesopotamian City and its Hinterlands*, CDLJ 2008:1 (25 March 2008), https://cdli.earth/articles/cdlj/2008-1 , especially §§2.4, 3.4–3.8, 5.1–5.2, 6.7–6.10, 7.1–7.5, 7.9, 7.19. This was the **original online article**, not a snippet. It explicitly cautions against representing other provinces with Umma and says provincial-domain records exclude private and other plots.
2. Created `research/proposals/LA-R3-001-umma-area-definitions-followup-20261123.md`: separate annual cultivated 4,984 ha domain, 4,318 ha allotment, and 4,984 ha fallow. Identified Adams's **127 km²** printed figure and **142.86 km²** literal sum as unreconciled; the discrepancy is **1,586 ha**. The article itself rounds 127/2000 km² to “7 percent”; it is not an independent 7% observation. No evidence supports treating any of these ratios as all cultivated land in Second Age regions.
3. Created `scripts/test_umma_area_accounting.py`: deterministic decimal-based accounting tests, including a negative assertion that 127 km² is *not* the literal sum and that fallow is *not* annual harvest. **Local independent Python Decimal mirror was actually executed and passed** four ratios (2.492%, 4.651%, 6.350%, 7.143%) and the 1,586 ha discrepancy. The exact committed GitHub test file has not been executed in a checkout.

## Model consequences and next task
- No accepted Step3Q/Step4D change. No sourced numerical delta to Good/Evil/Independent under Minimal/Central/Maximal can be inferred. The four affected regions remain conditional on their original model choices.
- Independent paired total-cultivated-area/territory archaeological observation **not yet obtained**. This issue remains open. Do not call the four accounting percentages a historical uncertainty interval.
- **Next bounded task:** inspect independent archaeological irrigation/land-use surveys with matched date and denominator; if absent, explicitly classify LA-R3-001 as not identifiable and switch to LA-R3-002. In parallel execute the exact committed accounting test and GitHub alpha CI if accessible.

## Provenance and persistence
Source: https://cdli.earth/articles/cdlj/2008-1 ; proposal commit 9b0e1aae84af346230f82e7d1586e1ba46bac2a2; executable test commit 7dcfbb804a0877a758ddf458ba89ff0621537fbe. No frozen source files edited.
