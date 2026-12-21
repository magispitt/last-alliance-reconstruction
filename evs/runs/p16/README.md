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
10 pass, 2 genuine blockers, 1 partial, 0 fail.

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
Both marches now stop at once as a strategic decision when military passage is missing (they used to
wait out the 12-month limit). With a test grant of transit and supply:

- **Umbar.** The route and the target belong to the Native peoples of future Umbar. Near Harad reaches
  101,80 (Far Harad 113,84) in month 1, fed by the natives' own depot. That depot is then drawn down by
  its own garrison, the army eats its carried food, and month 2 is short (241,080 / 396,570 SP).
  Harad's own depots are out of train range.
- **Minas Tirith location.** 36 hexes, 30 of them in Native Men of the Southern Westlands land. The two
  formations (18,000) hold at 116,57, the last hex their own depots' trains reach. No forward relay can be
  provisioned: a new relay fills only by freight, capped at 100,000 SP per edge per month (the provisional,
  unsourced Dec 12 rule), against roughly 540,000 SP a month for 18,000 people.

Both are physical outcomes of the current rules, not engine faults. The binding rule is the flat freight
cap between depots, which predates the approved supply-train model.
