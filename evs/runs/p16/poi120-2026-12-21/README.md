# Whole-faction concentration screen (120 POI) and single-army screen (162 lines), 2026-12-21

Engine after "shared depot stock" (owner approval 2026-12-21): planner claims on train-fed depot stock,
and under train haulage armies draw through chains of depots (legs of at most freightRange hexes) with the
train loss charged on the whole route.

Supply trains refill carried food (owner 2026-12-21, "fill up the reserve if it depletes"): engine order
`train-load` draws from depots in train range, nearest first, with the same haulage loss as the monthly ration draw;
logistics refills an army off a depot up to its reserve, shrinking the refill if it would leave owed month-end rations
short. Short of the destination a train hop now needs depots in range that cover the month on their own, so armies do
not march into dead ends on carried food. Owner 2026-12-21: factions may build depots in their own territory.

- `node m2rt.cjs poi haul FROM TO out.jsonl`: each of ChatGPT's 120 controlled-POI concentrations (poi120.json) marches the
  whole faction to the target and back (return: every formation at once); pass = both legs with zero ration deficit.
  Result `poi120-haulage.jsonl`: **120 / 120 pass**; `built` lists depots constructed: 69 in 66 cases, all in the
  faction's own territory. Mordor takes 3-5 months out and 3-5 back.
- Same with construction off (ChatGPT's `gate/opening-network-only.cjs`): `poi120-no-construction.jsonl`, **117 / 120**.
  The three failures (Lindon to 15,31 and 36,23, Native Eriador Men to 85,-13) are whole-army concentrations that need
  a depot on the spot; with own-territory construction they pass.
- `node fva.cjs single haul FROM TO out.jsonl`: forecast vs committed run on the 162 single-army lines. Result
  `paired162-haulage.jsonl`: 142 arrive, 20 blocked (passage decisions); every forecast equals the committed run.
- P16 runner: 12 pass, 1 partial; the 18,000 Haradrim reach the Minas Tirith location in 6 months (was 13).
