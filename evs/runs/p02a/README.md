# P02A — approved economic inputs and allocation component

**Status: COMPLETE, scoped data/accounting component only.** Date: 2026-12-18. Previous roadmap checkpoint 0377e06fe540c86fdb4a5169c693f1e6e5d6f25b. The existing playable v81a opening, browser bundle, roster and saved campaign behavior are unchanged. P02B has not begun.

## Deliverables and provenance

- [Versioned engine input](../../reference/p02a_economic_input.json): schema EVS-economic-input-p02a-v1, 156,135 bytes, SHA-256 `024d1f6d3a61d742d06d968bc967a398dd4396725b6dfe0036b8667621b5c49f`. 220 disjoint source-group/economic-account/eligibility/recipient/reason credit categories, 42 eligible legacy home nodes and all 30 home military actors. Every included credit has a unique recipient node or an explicit unissued reason. All source, territorial, recruitment, economic and eligibility dimensions are retained as separately reconciled views; full actor and independent inventory references remain auditable, not additional fiscal credits.
- [Source-by-hex register](../p01r/reconciled/cohort-hex-register.csv.gz) remains the authoritative geographic source; do not duplicate it into a second runtime file. The importer verifies exact SHA-1 Git blobs for all eight source files, the decompressed CSV SHA-256, strict CSV schema/row widths, 26,659 reconciled rows, 26,189 source records, 29 source cohorts, 23,225 mapped hexes, unique source/recruitment pieces, explicit withheld reasons, and all P01 crosswalk/source/actor/site totals. The 470 fractional Harad recruitment pieces conserve the source, not additional population. For P02C/D, reopen the verified rows using the importer's `readSources` API to calculate new geographical assignments rather than editing aggregate credits or treating P01 legacy home catchments as final.
- [Import/generation script](../../scripts/build_p02a_economic_input.cjs), [pure engine accounting API](../../lb/economic_allocation_p02a.cjs), [verification](../../benchmarks/verify_p02a_economic_input.cjs), [all 30 individual faction allocations](faction-allocations.csv). No third-party dependencies.

The input is derived exclusively from the exact, already approved P01 files at source commit 750a88be3551a5b09380c3635d8028f01ef04da2. The approved constant value-per-resident revision applies to Harad and northern Orcs, not White Mountains recruitment-scope-only changes. Fixed-value sensitivity, v81 active counts and old production retained in actor reference as diagnostic fields only; neither independent conditional inventory nor the old cereal market adds any economic credits. Opening storage/mobilisation assumptions from P01 are superseded and are **not** imported as opening resource parameters.

## Allocation arithmetic and conservation

Fixed-point integer millionths of tGVE and of persons preserve the canonical CSV precision. Annual allocation is exactly floor(valueMicro × 450 / 17,000,000), equivalent to 2.25% of unified included value divided by 0.00085 tGVE/SP. Use BigInt for intermediate rational arithmetic; published integers remain safe JS numbers. Floor annual SP by eligible node, then floor by twelve 30-day months. Sum the node issues by owner; the economic account ceiling and recipient-faction totals are **audit views, not additional fiscal grants**. No pooled treasury, cereal veto, duplicate grant, newly supplied route, or diplomatic right.

| Scope | Revised population proxy | Annual tGVE |
|---|---:|---:|
| Included, assigned to eligible nodes | 48,836,355.336679 | 76,486,403.025440 |
| Included, currently unissued | 777,519.827817 | 1,356,331.811698 |
| Archive-withheld | 3,880,161.781404 | 4,955,329.574362 |
| Total mapped | 53,494,036.945900 | 82,798,064.411500 |

P01 stored row amounts rounded to six places; reaggregated raw-digit sums differ slightly from original full-precision aggregates. Import validation bounds each aggregate difference by half a millionth per underlying row (plus half a millionth for the comparison amount). No change to population/manpower policy. All original 30 faction monthly figures and all 42 node monthly figures match exactly.

| Measure | SP |
|---|---:|
| Annual assigned entitlement before per-node integer rounding (floor of aggregate) | 2,024,640,080 |
| Annual integer allocation summed across nodes | 2,024,640,061 |
| Monthly issue (all 30, not a common pool) | 168,719,984 |
| Monthly issue × 12 | 2,024,639,808 |
| Unissued whole annual SP due to monthly floors | 253 |
| Unissued fractional annual SP at node-level annual floors | 324,448,000 / 17,000,000 = 19.085176470588… |
| Included but unissued economic value, annual equivalent floor (not spendable) | 35,902,900 |
| Archive-withheld value, annual equivalent floor (diagnostic only) | 131,170,488 |

**One exact arithmetic correction:** home-27, Western Mordor, has 1,050,701.660000 tGVE; exact 450/17 SP/tGVE gives 27,812,691 annual SP. P01 floating-point floor yielded 27,812,690. Annual allocation +1 and unissued whole SP +1 versus P01; monthly 2,317,724 unchanged, so no extra SP issued in any month. Other 41 annual allocations unchanged. The P01 report/CSV is preserved as its original reproducible evidence.

`allocate(input)` is pure and rejects duplicate credit IDs or nodes/factions, unauthorised site-credit assignments, withheld credits, invalid numerics, scope inconsistencies and changed approved policy. `monthlyIssuePlan(input, monthIndex)` returns deterministic per-month, per-site IDs and quantities only (no stock mutation). Account/faction summaries are not payment events. At P02E these events must be persisted/applied exactly once in the authoritative journal and validated against the integrated home network; pure calls cannot themselves enforce persistence across saves. Pending domestic network placement and source-to-node redistribution, no monthly credits have actually been issued in the game.

## Verification

From repo root (Node v24.24.0 tested):

```sh
node evs/scripts/build_p02a_economic_input.cjs
node evs/benchmarks/verify_p02a_economic_input.cjs
node evs/benchmarks/verify_p02a_legacy_opening.cjs
```

Local run using the byte-identical P01 input folder and generated outputs: all source Git blobs matched repository tree; exact input and faction report independently regenerated byte-identically; all 30 faction and 42 site monthly credits matched; 12-month annual/whole/fractional conservation, unique issue IDs and negative mutation tests passed (duplicate credit/node/faction, changed policy, bad amount, withheld/unauthorised site, missing or changed credit, invalid month). Input file remains unchanged when generating issue manifests. P01 conditional/withheld records receive zero credit. The component is a calculation/manifest API, not a new independent simulator.

Existing v81a runtime, tactical/campaign/map data, strategic command and logistics source modules match the branch's browser source blobs; local baseline opening verified v81a, recurring old home production 13,415,322 (Harad three sites still zero), exact serialize/resume roundtrip and unchanged baseline after invoking new component. Serialized opening SHA-256 `0d0f16975993418914173d839386cd16f55eb662fdeae260f9654ef52882e999`. No browser file or offline package changed, no full milestone CI/release run.

## Next checkpoint

P02B only: prepare full ordinary roster/formation manifest including physical package compatibility, exact lineage, unit-size and current upkeep/carry requirements, separate delayed/conditional inventories. P02C/D will determine domestic locations, stocks/capacities and reassign site credits from the canonical source-by-hex rows as necessary; scope and ownership must remain conserved. P02E integrates the economic opening and persistent issuance, P02F verifies it. No domestic-route feasibility, actual fully mobilised formation creation or new construction is claimed by P02A.
