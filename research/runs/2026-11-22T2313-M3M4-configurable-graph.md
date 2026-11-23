# M3/M4 configurable strategic graph and provenance — 2026-11-22 23:13 America/Edmonton

Classification: GAMEPLAY_IMPLEMENTATION / REPRODUCIBILITY_INFRASTRUCTURE. Related issues #3 and #4. No historical model adjustment.

## What changed
1. Added `scripts/province_graph.py` with explicit graph validation: nonempty string IDs, no duplicate neighbours, no self loops, no missing vertices, reciprocal edges. A route-provenance checker requires one classification for every undirected edge; source references required for SOURCE_OBSERVATION.
2. Refactored `scripts/alpha_engine.py` so supply BFS, income, moves and retreat adjacency use the scenario's `State.graph` rather than the hardcoded four-node graph. Existing tutorial default remains unchanged.
3. Refactored `scripts/alpha_scenario.py` to accept non-tutorial graphs with complete per-edge provenance, reject malformed graphs and invalid depot locations.
4. Added `deliverables/alpha_five_node_provenance_scenario.json`: five-node fictional test graph (A-B-C-D, B-X), four-turn replay, Good wins by holding D for two turns. All edges GAMEPLAY_ASSUMPTION. This tests a graph larger than the previous four-province limitation; **not** a proposed Middle-earth route.
5. Added `scripts/test_province_graph.py`: deterministic five-node replay, initial supply income Good=3/Evil=2, atomic invalid move, five malformed graph examples, incomplete provenance and three invalid scenario variants.
6. Added `.github/workflows/alpha-tests.yml`: Python 3.11 regression job on relevant pushes/PRs, 10-minute job timeout; runs compilation, old engine/scenario tests and new graph tests/replays.

## Inputs and provenance
Inspected AGENTS.md, README.md, docs/START_HERE.md, docs/RESEARCH_PROTOCOL.md, docs/AUTOMATION_OPERATING_PLAN.md, docs/DELIVERY_ROADMAP.md, research/milestones.json, research/state.json, research/queue.json, scripts/alpha_engine.py, scripts/alpha_scenario.py, scripts/test_alpha_engine.py, scripts/test_alpha_scenario.py, deliverables/alpha_tutorial_scenario.json, 74-province SOURCE_SEED CSV sample, recent commits and issue/PR searches. Previous run notes were identified through recent commit history; not all complete report texts were read.

## Validation status
The GitHub contents connector returned successful commit SHAs for each file. Graph and scenario design were checked against the inspected existing engine and replay interfaces. **No actual Python process or GitHub Actions result was available in this run.** The committed regression workflow must execute before asserting tests pass. The exact new code is therefore UNVERIFIED_EXECUTION, not a passing test. No source study was consulted.

## Limitations
The engine remains one army per side, Good vs Evil only, with abstract supply and combat. Provenance tags are metadata, not independently verified Tolkien cartography. No 74-province Middle-earth adjacency has been established. The source seed's adjacency fields remain blank. M0 remains in progress; M3/M4 are parallel drafts.

## Historical effect
Step3Q and Step4D are untouched. Historical Good/Evil/Independent totals under Minimal/Central/Maximal are unchanged (delta zero). All new combat/turn assumptions remain GAMEPLAY_ASSUMPTION.

## Next bounded objective
Run the new GitHub Actions alpha suite and fix any failures. Then create a 74-province identity-complete scenario/route ledger in which unknown edges are **not** silently playable; add only separately sourced edges, and supply a small Tolkien-geography case study with exact primary-source provenance.
