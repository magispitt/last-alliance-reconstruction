# M4 alpha: atomic turns and machine-readable scenario replay — 2026-11-22 22:15 America/Edmonton

Classification: GAMEPLAY_ASSUMPTION / REPRODUCIBILITY_INFRASTRUCTURE. Related issue #4. M0 remains open; M4 is a parallel prototype, not a completed playable Middle-earth campaign.

## Work package and outcomes
1. **Atomic order execution:** updated `scripts/alpha_engine.py` to deep-copy state, resolve and validate the whole turn on the copy, and copy results back only after success. This addresses the previously observed bug where the first side could gain income/recruit before an invalid second order or missing dice raised `ValueError`. Also rejects booleans and non-integer d6 values.
2. **Executable scenario format:** new `scripts/alpha_scenario.py` and `deliverables/alpha_tutorial_scenario.json` specify initial control, depots, armies, graph, four turns, rolls and winner. The runner validates input, replays all four turns and checks the result. New `deliverables/alpha_tutorial_README.md` gives exact reproduction commands and limits.
3. **Regression coverage:** new `scripts/test_alpha_engine_edge_cases.py` and `scripts/test_alpha_scenario.py` exercise six rejected atomic turns, crossing armies, tied combat, post-elimination continuation, valid four-turn replay, and five malformed scenarios.

## Tests actually executed
A local Python 3 **mirror of the committed source text**, including original `test_alpha_engine.py`, ran:
- `python scripts/test_alpha_engine.py` — PASS.
- `python scripts/test_alpha_engine_edge_cases.py` — PASS (six invalid turns, swap, tie, elimination).
- `python scripts/test_alpha_scenario.py` — PASS (four-turn replay and five rejected inputs).
- `python -m py_compile scripts/*.py` — PASS.

The five new/modified repository files were fetched again through GitHub after writing to verify their presence. **The repository was not cloned into the local environment and exact GitHub checkout/CI execution has not been confirmed.** No full checkpoint integrity or M0 validation run was performed.

## Source provenance and historical effects
Inspected AGENTS.md, README.md, docs/START_HERE.md, docs/DELIVERY_ROADMAP.md, docs/AUTOMATION_OPERATING_PLAN.md (including deep-work requirement), docs/RESEARCH_PROTOCOL.md, research/milestones.json, research/state.json, research/queue.json, recent M0/M4 run reports, scripts/alpha_engine.py and scripts/test_alpha_engine.py, issue #4, and recent commits/PR search. No external Tolkien or historical study was examined. A–D are fictitious tutorial locations. No source-supported geographical adjacency, recruitment rate or troop number is claimed. Frozen Step3Q and Step4D untouched. Good/Evil/Independent historical model deltas: **zero under Minimal, Central and Maximal**.

## Known gaps and next bounded task
M4 acceptance still requires multiple armies, sieges, neutral/Independent political control, real 74-province source-labelled adjacency, a S.A.3429 starting scenario, and WotR/SBG integration. M0 still requires actual source/archive integrity execution. **Next:** parameterize the engine graph and province ownership with explicit uncertain route classifications, then test one real-source-linked, non-fictional route subgraph without asserting unverified adjacencies. Do not repeat the 178/74 cardinality audit as the whole next run.
