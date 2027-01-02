# EVS v77a — consolidation steps 3–5 verification (2026-12-17)

Source commit: `91fc12af04060b25d66904aa6f90e6e94f38ff35`. Archive commit: `ffa93bb6d7df8df879d9f89d8c24cf7397ad3f83`.

## Result

- **49 regression scripts passed, zero failed**, including canonical browser bundle/source parity and 19 new focused checks. GitHub [regression run 50113829517](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/50113829517). Local 19 focused checks, 11 isolation checks and the five-paid-month single-army core logistics regression passed (not full-coalition reacceptance).
- [Benchmark run 50113829838](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/50113829838) passed. Same Node v22.23.5 runner, same source inputs, exact v76a offline ZIP versus v77a browser source. SHA-256 verified both pre-existing archived campaign saves. Turn 61: 12,702 strategic events (`e51de37996eebcba442f9ef67403a447a7390dab2e9412cb552c0a4eea066346`); turn 107: 63,835 events (`aae8399377d775d3f77746f96895fbfb1e6e0e3a9d682ba1a7a1a80bc84f612f`), all 150,423 standing coalition personnel concentrated per v75a acceptance.
- All compared hashes match: load serialization, complete resource transaction state, supply report, corridor survey, entire preview state, results, issues, projected risks and stop reason. No historical data files, production/capacity parameters, source estimates, or scenario roster changed; actual changes limited to technology and documentation.

## Measured phase timings (seconds)
| Test | v76a | v77a | Time change |
|---|---:|---:|---:|
| Cold load | 82.634 | 22.842 | -72.4% |
| Warm load | 81.806 | 1.534 | -98.1% |
| 20 resource transactions | 1.509 | 0.926 | -38.6% |
| 10 validated engine-owned states | 0.132 | 0.022 | -83.5% |
| 10 raw-state validations | 0.546 | 0.889 | 62.8% |
| Logistics report | 1.673 | 1.139 | -31.9% |
| Route survey | 0.085 | 0.080 | -6.6% |
| 12-order-budget preview (3 physical orders) | 0.889 | 0.918 | 3.2% |

Cold load improved 3.62×; repeat verified-prefix load improved 53.34×. Atomic 20-order reversible resource batch 1.63× and ten validations of engine-owned state 6.07× faster. Supply report 1.47× faster. Route survey modestly faster; short action-limited logistics preview not meaningfully faster (3.2% slower; three physical orders, not a whole month). Ten validations of the same raw externally supplied state were 62.8% slower. They deliberately cannot assume private immutable state or journal metadata, and the additional ID accounting has a cost. The measurements are one paired run per phase on shared CI hardware, not a statistical latency distribution. Source results in `evs/benchmarks/v77a-checkpoint-results.json`.

## Offline package

`evs/releases/EVS-v77a-offline.zip`: 26 entries, 2,828,902 bytes, CRC32 e797ab97, SHA-256 `9e4497c1a72779af6822c87a5a27993267e84d792bb9925d82b65c339fc83e2e`. Verified against the exact source package manifest, with the remote blob matching byte-for-byte (Git blob `0d810425fa82c0ca568350cc9ae3744b7b412a59`). Existing saves remain compatible. No actual interactive browser playtest in this pass.

## Limitations and next steps

Full cold reload remains linear in journal history. Verified prefix is an in-session private cache (maximum 64 million characters of verified state); it does not accept arbitrary external snapshots. Long full-coalition preview, full paid month and first-load turn-107 timing were not measured. The archive's existing v75a acceptance is preserved, not freshly recertified. The local long benchmark was interrupted by security review of an incidental telemetry connection; no permission to disclose local metadata was assumed, and isolated GitHub CI supplied the complete matched benchmark. This update did not redesign coordinated departure policy or create step-6 controls. Step 6 remains intentionally untouched, followed by step 7 full-coalition reacceptance and step 8 player playtest. No automation milestone 3 work.
