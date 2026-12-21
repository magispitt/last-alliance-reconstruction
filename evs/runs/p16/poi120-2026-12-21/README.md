# Whole-faction concentration screen (120 POI) and single-army screen (162 lines), 2026-12-21

Engine after "shared depot stock" (owner approval 2026-12-21): planner claims on train-fed depot stock,
and under train haulage armies draw through chains of depots (legs of at most freightRange hexes) with the
train loss charged on the whole route.

- `node m2rt.cjs poi haul FROM TO out.jsonl`: each of ChatGPT's 120 controlled-POI concentrations (poi120.json) marches the
  whole faction to the target and back; pass = both legs with zero ration deficit. Result `poi120-haulage.jsonl`:
  **113 / 120 pass** (78 before this change, 77 before haulage).
- `node fva.cjs single haul FROM TO out.jsonl`: forecast vs committed run on the 162 single-army lines. Result
  `paired162-haulage.jsonl`: 141 arrive, 20 blocked (passage decisions and ration holds), 1 month limit; every forecast
  equals the committed run.

Remaining 7 POI failures: Lindon to 12,23 / 12,36 / 15,31 / 17,41 and Hostile Mountain Men to 91,38 hit the 12-month
limit (held, not starving); Lindon to 22,35 is 4,847 SP short on the return; Native Eriador Men to 57,17 is short on
the first return month. Long concentrations are slow: Mordor's whole army takes 7-8 months out and up to 16 back.
