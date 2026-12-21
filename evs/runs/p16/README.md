# P16 acceptance runner

`node evs/runs/p16/run.cjs` runs the 13 ROADMAP §4 scenarios on the actual P02F v2 opening with the
owner-approved supply trains on (100 km, 10% per 100 km). It writes `results.json` and `report.md` here.
`--quick` skips the M3/M4 gate scripts (about 50 s instead of 85 s).

- Logistics scenarios run in this script: each forecast is followed by the same orders committed month by
  month, and the two must agree.
- Encounter and battle-loop scenarios reuse `runs/m3-m4-gate/m3.cjs`, `m4.cjs` and `m4-extra.cjs` (same
  engine, same opening) and map their checks to the scenario rows.
- Passage grants used below are labelled scenario assumptions (`P16 runner: test passage grant, not
  historical`), recorded as ordinary permission orders. No snapshot is edited.

## Result (2026-12-21, train haulage on)
12 pass, 1 partial, 0 fail. Whole-faction screen: see poi120-2026-12-21/README.md (113/120).

| Scenario | Result |
|---|---|
| Full ordinary readiness | PASS: 144 formations, 30 factions, 1,166,228 personnel; month 1 with no deficit. |
| Two Mordor formations to Mt Doom (133,14) | PASS: forecast = actual, 4 months, 2 depots built. |
| Near and Far Harad to Umbar (104,85) | PASS with a test passage grant: both arrive in 2 months, forecast = actual. Without passage the march stops at once as a decision. |
| 18,000 Haradrim toward the Minas Tirith location (119,26) | PASS with a test passage grant: arrives in month 13, 7 relays built, forecast = actual. Counts 18,000 people (personnel only; ChatGPT gate fix), re-measured 2026-12-21. |
| Specialist Dwarven economy | PASS: Khazad-dûm issues its full unified-output budget (353,036 SP/month); army fed. |
| Cancel/modify, save/reopen | PASS: committed bytes unchanged by forecast or pause; same orders give identical bytes. |
| Encounter and battle-loop scenarios (6) | PASS through the M3/M4 gate checks. |
| Performance and offline | PARTIAL: node timings recorded; the offline browser run is CI workflow `evs-step8-browser`. |

## How a long expedition moves (train haulage)
Owner decision 2026-12-21: depot freight uses train haulage (about 1.93% of the cargo per hex, no flat
100,000 SP per edge per month cap); `--cap` keeps the old rule for comparison.

- The army marches to a berth within carried food, builds a relay there (sized to a month for the owner's
  formations within train range, after train loss), and is fed by trains from relays it has supply rights to.
- The logistics service keeps the relays in train range stocked by freight; each leg of a freight chain
  forwards what actually arrived.
- The planner then moves on to the farthest hex the relays' trains can feed, so the expedition leapfrogs
  about 5 hexes per relay. The 18,000 take about 2 months per relay over 36 hexes.

Single-army march screen (162 lines, trains and haulage on): 136 arrive, 25 blocked (20 need military
passage), 1 month limit; every forecast matches the committed run.
