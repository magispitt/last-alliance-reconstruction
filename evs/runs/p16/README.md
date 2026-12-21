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

## Result (2026-12-21)
10 pass, 2 blockers, 1 partial, 0 fail (with train haulage on).

| Scenario | Result |
|---|---|
| Full ordinary readiness | PASS: 144 formations, 30 factions, 1,166,228 personnel; month 1 with no deficit. |
| Two Mordor formations to Mt Doom (133,14) | PASS: forecast = actual, 6 months, 4 depots built, 14 freight orders. |
| Near and Far Harad to Umbar (104,85) | BLOCKER (see below). |
| 18,000 Haradrim toward the Minas Tirith location (119,26) | BLOCKER (see below). |
| Specialist Dwarven economy | PASS: Khazad-dûm issues its full unified-output budget (353,036 SP/month); army fed. |
| Cancel/modify, save/reopen | PASS: committed bytes unchanged by forecast or pause; same orders give identical bytes. |
| Encounter and battle-loop scenarios (6) | PASS through the M3/M4 gate checks. |
| Performance and offline | PARTIAL: node timings recorded; the offline browser run is CI workflow `evs-step8-browser`. |

## The two blockers
Both marches stop at once as a strategic decision when military passage is missing. The runner then
uses a labelled test grant of transit, supply and construction rights.

Owner decision 2026-12-21: depot freight now uses train haulage (about 1.93% of the cargo per hex, no
flat 100,000 SP per edge per month cap). The runner uses it by default; `--cap` keeps the old cap.

- **Minas Tirith location (18,000).** With haulage, the two formations reach 117,52 and 118,52, build
  relays sized to a month's food, and are kept fed there by monthly freight. They do not move on: the
  planner will not leave a train-fed relay for the next berth when the next berth is beyond its own
  depots' train range and carried food. This is the next engine fix (leapfrogging relays).
- **Umbar.** Near Harad builds one relay and is then held the same way; Far Harad starves in month 2 at
  113,84 because the natives' depot it hopped to is drawn down by its own garrison.
