# EVS v77a — efficiency consolidation steps 3–5 (2026-12-17)

Scope: optimize without changing historical estimates, resource conservation, food production, freight ratings, permission rules, movement, roster counts, or planner priorities. Step 6 not started.

## Implemented
- Private trusted journal identity/immutability indexes, cached map/roster checks, and exact last-verified replay prefix keyed by unchanged ledger, references, genesis and event history. Cold replay still verifies every event; a cached snapshot is serialized privately and never shares caller-owned mutable state. Compare reconstructed state to the entire imported snapshot. Consecutive resource-only replay events can be applied in bounded batches.
- Atomic freight/load/unload transactions preserve individual order IDs, order, actor authorization and reasons. Each leg validates exact route, occupancy, siege, access, range, storage, stock and shared throughput; full campaign validation before and after a batch. Failure leaves the original workspace unchanged.
- Scoped supply planner indexes, nominal and utilized freight-route caches with bounded entries, precise access/terrain/occupation/siege invalidation, nearby-depot enumeration in original order, current-turn policy accounting, and berth reservation indexes. No additional production or capacity; no changed departure policy.
- v76a UI and battle handoff remain unchanged. Canonical browser engine updated from the same source.

## Verification
Local focused v77a regression: 19 assertions passed (atomic equivalence/rollback, duplicate IDs, authorization, route invalidation, external shallow-frozen map, exact replay, verified prefix/suffix, altered snapshot/journal rejection, repeated reports). Existing v76a isolation regression: 11 checks passed. Independent npm test and matched-checkpoint benchmark configured in GitHub Actions. The local long-run benchmark status call was blocked by execution safety review due to incidental telemetry; this was not authorized. Published benchmark runs exclusively on already archived repository inputs and uses Node 22. Results to be recorded separately after completion, not assumed.

Benchmark source: `evs/benchmarks/benchmark_v77a.cjs`; archived v76a ZIP is baseline and two identical saves are used by both versions (turn 61 and 107). SHA-256 verification precedes comparison. It times cold/warm load, full validation, reversible transactions, report and corridor survey, and a fixed 12-order logistics preview; exact hashes of the states and planner decisions must match. This is a bounded profile, not full-coalition five-month reacceptance.

Remaining limitations: first cold import still linear in journal length; scoped caches intentionally not serialized; overall deployment depends on actual orders, constraints and food. No new coordinated scheduling algorithm or player-facing simplification. Full step 7 acceptance and step 8 playtesting remain outstanding.
