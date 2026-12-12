# Lost Battles research implementation
This is a Sabin-first prototype for EVS, **not a full implementation**. 
- `native_core.cjs`: reusable mechanics and restricted five-lane sandbox.
- `native_board.cjs`: movement/activation validation and standalone general helpers.
- `native_game.cjs`: manual free-manoeuvre board (generals/scythed chariots rejected).
- `benchmark.cjs`: regression checks, isolated combat comparison, seeded policy tests.
- `manual_tests.cjs`: manual action tests.
See [checkpoint](../runs/2026-12-11-v47e-lb-native-engine.md) for limitations and [results](../reference/v47e_lb_native_core_results.json) for evidence.
```sh
node evs/lb/benchmark.cjs 200
node evs/lb/manual_tests.cjs
```
Native historical roster checks are not historical outcome validation. Do not use the sandbox to predict campaign casualties. No fantasy changes are enabled.
