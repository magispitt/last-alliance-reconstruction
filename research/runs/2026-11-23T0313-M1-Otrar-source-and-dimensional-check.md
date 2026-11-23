# 2026-11-23 03:13 MST — M1 Otrar independent source and dimensional validation

## Work performed
Read AGENTS.md, research/NEXT_RUN.md, research/state.json, research/queue.json, relevant research protocol, recent GitHub commit history, most recent M1 run diff, issue #1/#3/#4 descriptions, actual engine/graph/scenario files, and relevant 74-province seed excerpt. Source: Clarke, Sala, Deom & Meseth (2005), *Irrigation and Drainage* 54:375–388, DOI 10.1002/ird.195, full author-uploaded text https://www.researchgate.net/publication/230209680_Reconstructing_irrigation_at_Otrar_Oasis_Kazakhstan_AD_800-1700 , especially pp. 377–379, 387–388. See full evidence and caveats in research/proposals/LA-R3-002-Otrar-canal-capacity-source-audit-20261123.md.

## Substantive result
The original article gives a reconstructed 6 m³/s canal, assumed 30% efficiency and 0.88 L/s/ha requirement: 6×0.30/(0.88/1000)=2045.4545 *potentially serviceable* hectares. The paper's assumed ancient yield (1 t/ha) and reconstructed population Table II are model outputs, not observed contemporaneous crop acreage and population. The paper's 200 km² is settlement-remnant extent, not a comparable province denominator. Therefore this source cannot justify replacing the Step3Q Umma fraction or Khand/Rhûn density and cereal estimates.

## Validation actually performed
A local Python Decimal calculation executed successfully: 2045.454545 ha, and 1000/3000 tonnes at 3500 kcal/kg and 2200 kcal/person/day imply 4358.6550/13075.9651 *gross hypothetical* persons. The same equations and additional assertions were committed in scripts/test_otrar_conditional_capacity.py, but the exact committed script has NOT been executed in a GitHub checkout. Existing repo alpha and integrity scripts NOT executed. Do not report CI pass.

## Persisted work
- research/proposals/LA-R3-002-Otrar-canal-capacity-source-audit-20261123.md
- scripts/test_otrar_conditional_capacity.py
- this unique run note

## Historical impact and milestone
M1 issue #1/LA-R3-002: source-definition improvement, no accepted numeric correction; still open. Step3Q/Step4D unchanged; approved Good/Evil/Independent delta 0 in Minimal, Central, Maximal. M0/M2/M3/M4 not closed.

## Next bounded task
Execute the exact committed Otrar test and alpha regressions in a real checkout; investigate original Meseth 2004 population reconstruction, then move to a 74-ID provisional route ledger if no independent measured population and cropped area exists.