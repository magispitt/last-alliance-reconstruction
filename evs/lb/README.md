# Lost Battles research implementation
Sabin-first EVS prototype, **not a complete or historically validated implementation**.
- `native_core.cjs`: rules primitives and restricted five-lane sandbox.
- `native_board.cjs`: movement and activation validation, general helpers.
- `native_game.cjs`: manual free-manoeuvre board with generalship and state rollback (scythed chariots unsupported).
- `historical_fixtures.cjs`: source-map transcriptions of Marathon, Delium and Nemea, start turn 2.
- `historical_pilot.cjs`: greedy diagnostic full-board policy, no postcombat advance; not historical tactics.
- `campaign_outcome.cjs`: possession/withdrawals/general losses, exact counter membership, explicit uncalibrated casualty rates. Never updates campaign state.
- `benchmark.cjs`, `manual_tests.cjs`, `verify_v47f.cjs`: reproducible checks and diagnostics.
```sh
node evs/lb/benchmark.cjs 200
node evs/lb/manual_tests.cjs
node evs/lb/verify_v47f.cjs 12
```
Latest [v47f checkpoint](../runs/2026-12-11-v47f-lb-generals-historical-campaign.md), [verification](../reference/v47f_lb_verification.json), [scale eligibility](../reference/v47f_lb_scale_eligibility.json). Earlier [v47e checkpoint](../runs/2026-12-11-v47e-lb-native-engine.md).
No fantasy changes enabled. VP is diagnostic, not campaign adjudication. Do not use sandbox outcomes or uncalibrated casualty rates to update EVS inventories.
