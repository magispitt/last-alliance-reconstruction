# EVS Campaign Alpha v0.6 — 8 December 2026

Private local tabletop campaign prototype. Python 3.10+ standard library. The maps, scenario data and names may involve third-party rights; do not redistribute without checking permissions. This is not a verified historical Second Age scenario. It contains 31,128 hexes, 80 ordinary army groups from 29 factions and 493,559 models; seven conditional/delayed groups remain in the catalogue but outside the opening state. The default opening has all ordinary forces inactive; 16 groups have unresolved crew/food-rate issues that block mobilisation.

## Launch the local workbench

Extract this ZIP. In a terminal in that directory, run:

    python campaign_console.py --state trial_connected_state.json

Open http://127.0.0.1:8765 in your browser. On Windows use `py` instead of `python` if necessary. The server listens only on your own computer. Do not deploy it publicly. Select an army, queue mobilisation and standing march orders, click a destination hex, build depots, preview and resolve turns. Load opening supply policies once before the first turn. You can edit the JSON order queue to access other engine functions. The application does not simulate tabletop battles. If a contact pauses play, enter the externally determined outcome. Download the save before closing the program; session changes are in memory only. Reopen a saved state using `--state PATH_TO_SAVE.json`. The original map viewer remains available for inspection without the Python server.

The strict opening is `full_opening/opening_state.json`; the optional connected opening is `trial_connected_state.json`. The latter adds 71 *hypothetical* river fords between existing controlled land cells, drawn from the existing map review paths. No new mountain passes or diplomatic permissions. No claim of ford feasibility in Tolkien's world. Friendly transit is not the same as physical connectivity. Only 13 columns have friendly transit to Gundabad; one to Rivendell (the local neutral). These are March opening-state counts, not supply feasibility. No economic or military historical ledger is altered.

## Reproduce the four-turn expedition test

    python expedition_smoke.py

The trial Northmen column mobilises and marches 180 nominal miles to Gundabad. Two preparation months establish two 100,000-SP depots, purchase and dispatch provisions; one mobilisation month and one march month. The 3,480 models consume 208,800 SP; 346,600 SP is purchased in the test; expenditure of 551,095 SP includes construction, provisioning and freight, excludes inherited opening infrastructure/stocks, and is not a whole-army deployment estimate. Final depot stock and no losses are verified. `expedition_report.json` contains the turn-by-turn records and `expedition_after.json` the state. There is no enemy contact in this test.

## Additional implemented actions

- `found_depot`: `faction`, `depot`, `hex_id`, `modules`, optional `source`. New controlled land site; 15,000 SP per module, initially zero capacity, completes at end of turn. If a source depot is designated, legal supply route and <=30-day construction freight travel required; charge separate freight on cost. Local construction materials remain an abstraction; no construction cargo/throughput scheduling yet. No free provisions or market.
- `occupy`: `army`, `hex_id`, `reason`. Explicit referee action during orders, for an active army actually present at hostile unfortified land with no hostile active defenders. Original owner retained, hostile depot stock transfers intact and captured market closes; inactive military models remain recorded. No automatic tax transfer, new military manpower, siege victory or surrender. Captured site projects do not continue automatically.

## Tests and limits

Run `python campaign.py selftest`, `python campaign_tools.py selftest`, `python scenario_loader.py selftest`, `python campaign_session.py selftest`, `python map_referee.py --selftest`, `python depot_found_test.py`, `python occupation_test.py`, `python expedition_smoke.py`.

All passed locally. The local HTTP workbench endpoints were tested against the complete opening: 31,128 map cells, 80 groups, forecast leaves state untouched, actual muster advances month, stale revision rejected, saved ledger reconciled. Chromium navigation to localhost was blocked by environment policy, so visual/browser interaction is not end-to-end verified. Browser JavaScript is new and may need debugging. No public server or authentication system intended. The referee sees all factions. No integrated fog of war, full fortress capture, post-battle retreat, automatic tax reassignment, full expedition feasibility or historical scenario acceptance yet. Northern expedition is a test of software under trial inputs, not an adopted historical route or proof of sustained full-coalition campaign.

Original v0.5 package contains the board preprocessing and full-scale tests. This update retains runnable state, catalogue, map and review files, and the engine. For original map provenance and terrain/registration limits see the earlier package.
