# Four-province machine-readable tutorial — DRAFT

**Classification:** GAMEPLAY_ASSUMPTION. A/B/C/D are fictional test provinces; strengths, supply income, dice, and turn limit are game mechanics, **not** Second Age historical observations. No route or military estimate is implied.

Run from repository root:

```sh
python3 scripts/test_alpha_engine.py
python3 scripts/test_alpha_engine_edge_cases.py
python3 scripts/test_alpha_scenario.py
python3 scripts/alpha_scenario.py deliverables/alpha_tutorial_scenario.json
```

The JSON contains the exact graph, initial province owners, depot positions, army strengths, four ordered turns, deterministic dice and expected winner. The runner rejects unsupported geography and invalid starting ownership, then replays the game with `scripts/alpha_engine.py`. It verifies the declared winner and optional expected battle results.

## Why this is useful
- Scenarios can be archived and replayed without retyping orders into Python.
- Invalid orders and rolls are now transactional: they cannot leave income/recruitment half-applied.
- Regression tests cover attempted position-swaps, ties, elimination, and invalid scenario data.

## Important limitations
- The engine still hardcodes the A–D graph and two factions; it **cannot** ingest the real 74-province map.
- It supports one army per faction and no independent polities, diplomacy, sieges or real logistics.
- A JSON scenario may contain only fictional gameplay parameters; no historical province identity has been validated by this prototype.
- A replay uses explicitly supplied dice, not probability distributions; no balancing or historicity conclusions follow.
- The repository's frozen Step3Q/Step4D data and three political presets are untouched.

**Next development gate:** separate graph and rules from the engine's global `GRAPH`, introduce multiple armies and neutral territories, then consume only source-labelled or explicitly speculative adjacency from the M3 route dataset.
