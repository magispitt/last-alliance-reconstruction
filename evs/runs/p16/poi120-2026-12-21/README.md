# Whole-faction concentration screen (120 POI) and single-army screen (162 lines), 2026-12-21

Engine after "shared depot stock" (owner approval 2026-12-21): planner claims on train-fed depot stock,
and under train haulage armies draw through chains of depots (legs of at most freightRange hexes) with the
train loss charged on the whole route.

- `node m2rt.cjs poi haul FROM TO out.jsonl`: each of ChatGPT's 120 controlled-POI concentrations (poi120.json) marches the
  whole faction to the target and back; pass = both legs with zero ration deficit. The return sends every formation home
  at once (one march per home hex). Result `poi120-haulage.jsonl`: **120 / 120 pass** (113 after PR 47, 78 before it,
  77 before haulage). Mordor concentrations take 3-8 months out and 4-9 back.
- `node fva.cjs single haul FROM TO out.jsonl`: forecast vs committed run on the 162 single-army lines. Result
  `paired162-haulage.jsonl`: 142 arrive, 20 blocked (passage decisions), 0 month limits; every forecast equals the
  committed run.

Re-gate fixes (ChatGPT 2795f55, PR 48): the month-end forecast uses the engine's exact provision issue (saved military
SP included) and founds relays whose construction finishes that month; a supply-train hop that already reaches a fed
hex within carried food is no longer overridden by the older relay-berth hold (cause of the five 12-month holds); the
runner's return leg no longer sends home hexes one after another, which left waiting formations eating the train food
the marching ones needed.
