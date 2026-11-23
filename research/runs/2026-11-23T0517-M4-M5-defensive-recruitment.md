# M4/M5 run — 2026-11-23 05:17 Edmonton — defensive recruitment branch and independent expected ledger

## Entry points and overlap
Read AGENTS.md and research/NEXT_RUN.md first; then last run report, M4 issue #4, relevant engine/scenario/graph source, research protocol and roadmap sections. Recent repository head before writes: 4c6c8e3c04c95b5dc8f71b380d62c4cbc86803b2. No accepted historical model files modified.

## Objective 1: second playable branch
Added `deliverables/alpha_gondor_morannon_recruit_variant.json`, a variant of the five-sector provisional corridor. Evil uses its first turn's two supply tokens to recruit one abstract strength point at NE13 while Good advances to GO03. In turn 2 Good attacks NE13: 3+4=7 versus Evil 3+3=6; Evil loses one strength and retreats to MO02 with strength 2. In turn 3 Good attacks MO02: 3+6=9 versus Evil 2+1=3; defender has no legal retreat from the attacked depot, and is eliminated. Good holds the depot for a second consecutive turn in turn 4 and wins. This tests a defensive choice rather than replaying the unchanged original scenario.

## Objective 2: auditable turn sheet and engine regression
Added `deliverables/alpha_gondor_morannon_recruit_expected_trace.csv`, recording all four turns' per-side income, treasury, army location and strength, province counts, battles, depot streak and winner. Added `scripts/test_gondor_recruit_variant.py`, which calls the actual repository scenario runner and checks each turn against the independent expected ledger. The test is committed but **has not been executed in a complete repository checkout**.

## Check actually executed
Executed an independent Python implementation of the published income/connectivity and turn rules in a local container. All 4 turn records, 56 ledger cells, resource flows, battles, recruitment and depot-victory calculations matched the expected ledger (PASS). This is a separate cross-check, **not** an execution of the committed alpha engine or the new committed test script. GitHub combined commit statuses returned an empty status list; this does not demonstrate a passing CI run.

## Provenance and historical impact
The province IDs derive from the existing archive seed; four routes remain explicitly provisional `GAMEPLAY_ASSUMPTION`. The seed's Independent NE13 is overridden as Evil solely for the two-player tutorial. No new Tolkien or historical source was inspected; no claims of historical troop attendance, Second Age roads, actual harvests or numeric estimates are made. Step3Q/Step4D and all Good/Evil/Independent historical totals under Minimal/Central/Maximal remain unchanged.

## Next acceptance target
Run `python3 scripts/test_gondor_recruit_variant.py` and the existing regression suite in a full checkout, resolve any discrepancy, and introduce a true Independent diplomatic/control state rather than silently assigning Independent provinces to Evil. Separately investigate Tolkien's route descriptions before promoting any of the four edges to sourced geography.
