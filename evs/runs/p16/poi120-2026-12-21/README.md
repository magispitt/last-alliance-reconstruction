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

P02F v3 opening (owner decision 2026-12-21, free starting depots): P02F v2 plus 69 empty depots at the own-territory
hexes where the screens above had to build (`reference/p02f_depots_v3.json`, capacity only, no food or economy). Run
with `EVS_OPENING=p02f-v3`:
- `poi120-v3-haulage.jsonl`: **120 / 120 pass, 0 depots built**. Mordor 3-5 months out and back.
- `poi120-v3-no-construction.jsonl` (ChatGPT's `gate/opening-network-only.cjs`): **120 / 120**.
- `paired162-v3-haulage.jsonl`: 142 arrive, 20 blocked (passage decisions); every forecast equals the committed run.

P16 §4 offline user test: `runs/p16/offline_browser.cjs` packages the release, extracts it, opens `index.html` from disk
in Chromium with every non-file request aborted, starts P02F v3 with supply trains, forecasts and runs a Mordor march
to Mount Doom through the page's controls, then exports, reopens and re-imports the save byte for byte (7/7; result in
`runs/p16/offline-browser/`). The P16 runner now runs it: 13 / 13 pass.

## P02F v4 (2026-12-22)
The owner asked for fewer supply hubs ("as few as necessary") and for border disputes settled at the midline.
- `poi120-v4-no-construction.jsonl`: run with `EVS_OPENING=p02f-v4` through `gate/opening-network-only.cjs` (construction off): **120 / 120**.
- Depots: v3's 69 free depots cut to 1 (Native Eriador Men at 85,-13). With no free depots, 119/120 pass; only the Eriador march 31,35 → 85,-13 runs short of rations.
- Borders: all 478 unowned disputed hexes now belong to one of their two claimants.

## P02F v5 (2026-12-23)
P02B packed whole role lots (captains, banner bearers, musicians) round-robin across each faction's armies, so 23,336 officers
opened in an army holding none of their own troops (for example 114 Dunlending horse captains and their horses in an army
with no Dunlending riders). P02F v5 = v4 with those officers re-apportioned to the armies holding their troops, paired mounts
following riders, and full armies passing the same number of their own soldiers to an army with room (slot cap 10,000).
17 officers remain whose kind has no troops in any army. Totals, garrisons, depots, borders and accounts are unchanged.
- `poi120-v5-no-construction.jsonl` (`EVS_OPENING=p02f-v5`, construction off): **120 / 120**.
