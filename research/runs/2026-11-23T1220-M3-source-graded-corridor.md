# 2026-11-23 12:20 Edmonton — M3 route-source audit and conditional corridor

Issue: #3 (route provenance); related #4 (playable scenario).

Read AGENTS.md, NEXT_RUN, roadmap, research protocol, issue #3, and the existing provisional corridor run note. Retrieved actual province seed. Investigated four online Tolkien reference articles, including their bibliographic pointers; did **not** inspect the original Tolkien book/map directly. Sources and explicit limitations are in `research/proposals/LA-R3-ROUTE-001-3434-corridor-source-grades.md`.

Produced eight candidate routes spanning nine source-sector IDs in `deliverables/03_routes_LAST_ALLIANCE_SOURCE_CANDIDATES.csv`. Every edge is PROVISIONAL_GAMEPLAY; A/B/C grades distinguish topographic relation, broad march corridor and participation-only evidence. None implies measured marching distance, 74-province adjacency, or accepted political control.

Executed JavaScript verification in connector runtime against fetched seed CSV: 8/8 unordered edges unique, 16/16 endpoint references valid, 9 distinct sector IDs. Did not execute committed Python campaign regressions or nine-node scenario; do not infer that alpha can replay this graph yet.

Commits:
- `d0e0082fa5365592da00805acdcc148a04694f3a` candidate CSV
- `a38f8474cf1bf053c7ace5137dec51b08020c846` source-grading proposal

Frozen Step3Q/Step4D untouched. M3 advanced but not completed. Next: inspect original Tolkien map/passage and check 74-sector boundaries; in parallel produce a runnable nine-node conditional scenario with explicit neutral passage and gateway siege checks.
