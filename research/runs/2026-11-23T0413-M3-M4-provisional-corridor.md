# M3/M4 run — 2026-11-23 04:13 Edmonton — provisional real-sector corridor

## Work and source provenance
Read AGENTS.md, research/NEXT_RUN.md, relevant sections of automation/roadmap/research protocol, issue #3, recent commits, and the actual `deliverables/03_provinces_SOURCE_SEED.csv` plus `scripts/province_graph.py`, `scripts/alpha_engine.py`, `scripts/alpha_scenario.py` and the existing five-node tutorial. The previous two runs addressed the Umma and Otrar agricultural transfers; no new independent historical publication was inspected this run. No archaeological or Tolkien passage is cited as evidence for the four routes.

## Substantive objective 1: playable five-sector route test
Created `deliverables/alpha_gondor_morannon_provisional.json` and explanatory README. Real source seed IDs GO02, GO01, GO03, NE13, MO02 are used. Four connecting edges are GAMEPLAY_ASSUMPTION, not historical observations. NE13 is **Independent** in the seed; Evil ownership in the tutorial is a deliberate and documented override, not an accepted S.A.3429 political claim. The engine currently only supports Good and Evil, so this is a known limitation.

Expected replay: turn 1 GO01→GO03, turn 2 Good defeats Evil at NE13 (3+4 > 2+3) and Evil retreats MO02 with strength 1; turn 3 Good defeats Evil at MO02 (3+6 > 1+1), eliminating it; turn 4 Good holds enemy depot and wins. The numerical strengths and victory condition are GAMEPLAY_ASSUMPTION. No physical army size, troop attendance, siege attrition, or travel distance is inferred.

## Substantive objective 2: auditable route ledger and validator
Created `deliverables/03_routes_PROVISIONAL_GONDOR_MORANNON.csv` with from/to, mode, provenance, evidence grade and explicit PROVISIONAL status. Added `scripts/validate_provisional_route_scenario.py`, which compares scenario graph and ledger edges, checks reciprocity, duplication, source classification and (when provided) the archive seed ownership including NE13's override.

## Tests actually executed
Local Python `json.tool` parsed scenario JSON; `py_compile` passed for validator. A local Python CSV/JSON comparison passed for five nodes/four undirected edges, parity between route ledger and scenario, and explicit provisional classifications. Executed the locally authored validator against the locally authored scenario and ledger: PASS nodes=5, edges=4, archive_seed_checked=False. **Not executed:** full repository checkout, exact committed validator, optional seed-file branch, or full engine scenario replay. This distinction is essential; expected replay was reasoned from the fetched engine, not executed. GitHub writes returned four commit SHAs and can be checked at their canonical URLs.

## Historical effect and next task
No edits to Step3Q/Step4D; Good/Evil/Independent historical totals remain unchanged under all three presets. M3 and M4 progress but neither meets exit criteria. Next: run the committed validator with the real seed and run the scenario replay in an executable checkout, correct any failures; then replace provisional edges one at a time with explicitly cited Tolkien/map-supported route evidence and begin an Independent-control-capable scenario.
