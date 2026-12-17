# EVS v78a - consolidation step 7: coalition acceptance and performance

## Scope and reproducibility

No campaign engine, source data, logistics rates, UI controls or released ZIP changed in step 7. The released v75a, v77a and v78a offline packages and the archived turn-102/107 checkpoints were verified against their exact repository Git blob IDs before testing. The Node benchmark isolates the engine in a VM without network or host APIs. The source runner is `evs/benchmarks/benchmark_v78a_coalition.cjs` and the reproducible CI workflow is `.github/workflows/evs-v78a-coalition.yml`.

The opening is the *exact pre-arrival turn 102* stress checkpoint (SHA-256 `02e379b6f85d30e095391f3048a41be72e7265ede4221a9277cf08042a356d41`, 50,394 events); the same archived scenario (SHA-256 `54aaadee04c7e80b82b5406def7d0e6c839178603534a5cd3ee94e2dfe9e4287`) and one recorded explicit referee retask of a completed construction crew to its existing depot are applied in every run. This is the final v75a acceptance window, not a rerun of the preceding 59 paid months of construction/march from turn 43 or a live historical opening. The fixture begins with 147,191/150,423 participants in their assigned regions; 3,232 still need to arrive. The archived v75a turn-107 target is SHA-256 `aae8399377d775d3f77746f96895fbfb1e6e0e3a9d682ba1a7a1a80bc84f612f`.

## Acceptance

All 88 standing coalition groups, including actual construction crews, reach and remain within the assigned four theatre regions; all 96 world groups receive their actual monthly ration. The monthly world ration demand is 5,564,250 units (185,475/day), the existing production rating is 13,415,322/month and edge freight remains 100,000. There are 899 physical sites, four active networks, zero missing endpoints, zero contacts. Every paid month passes strategic/command/logistics validation, checks all complete cohort totals, compares exact physical roster lots and reconciles actual stock to production/consumption/discard. Physical ready personnel are counted independently from source cohort domains rather than equated to food demand.

| Region | Coalition | Ready personnel |
|---|---|---:|
| Ost-in-Edhil | Good | 47,426 |
| Ost-in-Edhil | Evil | 48,321 |
| Gundabad | Good | 15,238 |
| Gundabad | Evil | 39,438 |
| Total | | 150,423 |

Both v78a invocation styles - actual default 120-order/three-pass preview, and 1,000-order/three-pass matched benchmark - complete all five paid months (turns 102-106; resulting turn 107) with all 150,423 personnel arrived at every month-end and zero ration deficits. The default budget uses 13,526 physical orders and 119 planner passes across 42 previews (8, 8, 9, 9, 8 per month), while the matched budget uses the original 13,436 physical orders and 19 passes across nine player previews. Default budget changes the exact schedule and consequently realized depot production/stock; it preserves exact final group state and positions, roster lots/cohorts, rules, permissions, command and logistics plans. Final aggregate food is 49,558,629 instead of 49,559,421: exactly 792 lower realized production, identical consumption and discard; both ledgers reconcile. The matched 1,000-budget final state has all compared physical and planning hashes identical to the v75a archive, including depot stocks, group states and command/logistics metadata. The v78a journal intentionally records the browser month-order reason rather than the former stress-runner reason, so the complete serialized journal is not byte-identical to the historical archive; its own actual save replays byte-exactly.

## Local timing (same Windows machine, Node v24.24.0)

One run per configuration, timed end-to-end within each paid month, including validation and actual end-month. This comparison uses the identical starting checkpoint and same 1,000-order engine limit. The five-month v75a historical time was recorded in a separate older test environment, so it is **not** a controlled five-month speedup figure.

| Version / workflow | Turn 102 paid-month wall s | Five paid months wall s | Five-month physical orders | Planner passes / player previews |
|---|---:|---:|---:|---:|
| v75a legacy | 66.084 | not rerun locally | archived 13,436 | archived 19/19 |
| v77a legacy | 17.230 | 73.274 | 13,436 | 19/19 |
| v78a player (matched budget) | 16.704 | 71.545 | 13,436 | 19/9 |
| v78a player (default budget) | 24.693 | 105.954 | 13,526 | 119/42 |

The equal-budget first month in all three versions executes exactly 2,557 physical orders, pays all rations and ends at 49,794,778 stocked food. v75a and v77a first-month save SHA exactly match; the browser reason explains the v78a journal difference. v78a is 3.96x faster than v75a for this sampled month (74.7% less wall time). Five matched v78a months are 2.36% less wall time than v77a, but planner-only times (66.827 vs 65.749 s) are 1.64% slower; variation of a few percent from one paired sample is not a robust speedup claim. The 1,000-order budget has 8.56x fewer planner passes than the 120-order default only in terms of order limit, not measured work; measured passes are 119 vs 19 (6.26x) and previews 42 vs 9 (78.6% fewer). The larger bounded budget reduces wall time by ~32.5% on the local benchmark. It has not been selected as the application's default or evaluated for real-browser responsiveness.

## Save integrity and independent tests

The generated v78a five-month matched-budget turn-107 save (`7cf80a13a1389d23e4d992b71001a96b516dee2fb48c69d76eea6e393fbbb2df`) was authoritatively replayed from the journal and reserialized exactly on both cold (23.035s) and warm (1.067s) load. The archived input itself is unchanged. Standard regression CI 50178952071 passed all 51 scripts, zero failed, including canonical source bundle parity.

Independent first-month default-preview CI 50178952177 succeeded: all personnel arrived, 2,635 physical orders, 23 planner passes/eight previews, no deficits/contacts/missing endpoints, 32.413s end-to-end. That run was on a different runner than the local data and is not a paired performance measurement.

## Independent matched five-month CI (same runner)

[GitHub Actions run 50178952177](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/50178952177) completed both jobs successfully. All three releases ran from exactly the same archived checkpoint, with the same physical order budget and recorded retask on the same runner, in sequential steps.

| Version | Five paid months wall (s) | Planner (s) | Physical orders | Planner passes | Previews |
|---|---:|---:|---:|---:|---:|
| v75a | 744.275 | 732.373 | 13,436 | 19 | 19 |
| v77a | 151.337 | 139.861 | 13,436 | 19 | 19 |
| v78a | 149.919 | 142.455 | 13,436 | 19 | 9 |

v78a is **4.96x as fast as v75a** for this controlled replay (79.86% less end-to-end wall time). Versus v77a, v78a takes 0.94% less wall time, while planner-only time is 1.85% higher; treating the small engine timing difference as noise is appropriate. Both v75a and v77a reproduce the complete archived turn-107 save byte-for-byte; v78a matches all 17 reference state comparisons, differing only in journal reason, and independently reloads its own identical local save hash (cold 42.270s, warm 2.065s; exact: true). Both CI jobs succeeded, and the detailed machine-readable records are in `evs/benchmarks/v78a-coalition-matched-ci.json`.

## Remaining limitation / next step

The large coalition is a maximum-permission stress case with a recorded explicit crew retask, not proof of arbitrary diplomacy, mobilization of all inactive reserves, or battle outcomes. It verifies final arrival and five months of sustainment, not a replay from the earliest preparatory turn. The default preview budget's 42 approvals over five months is a significant user-facing friction point; a larger bounded budget or responsive batched UI may help, but step 8 actual interactive playtesting should evaluate it. Timings are single-run samples, not latency distributions or browser responsiveness; actual user interaction and real rendering remain untested. Step 8 and automation milestone 3 are not started. Formal M0-M6 maturity estimates unchanged.
