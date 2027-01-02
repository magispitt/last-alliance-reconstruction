# P16 acceptance gate — 2026-12-21

Audited merged PR #45 head `e77da4a807ccc63a0f84cd087fea4a2889d1dcfb` (includes #43–45). **M2 BLOCKED; P16 §4 BLOCKED.** One independent invocation:
```sh
NODE_OPTIONS="--require=$(pwd)/evs/runs/p16/gate/transaction-audit.cjs" node evs/runs/p16/run.cjs
```
The observer wraps public transaction entry points in memory, never changes inputs/outputs, and counts both forecast and actual transactions in the four requested rows. All six initial runner rows passed; their printed statuses and detail prefixes match committed Claude results (console limits detail to 300 characters). Execution then stopped at `run.cjs:77`: EXDEV renaming m3-results.json to /tmp/p16-m3.json across mounts. Thus no completed new results.json or full 13-row comparison; do not mistake copied committed results for new results. No rerun. Set TMPDIR to a directory on the repo filesystem for the next run (or copy/unlink instead of rename). Full suite not rerun; Claude reports 71/71, offline browser CI on merged push was still running when checked. Restored previous outputs and removed only generated scratch gate output.

| Actual logistics row | Months | Relays | Freight gross loss SP | Monthly train loss SP | Final total train loss SP | Audit |
|---|---:|---:|---:|---:|---:|---|
| Mordor to Doom | 6 | 4 | 194880 | 111445 | 306325 | PASS |
| Near / Far Harad to Umbar (separate runs) | 2 / 2 | 0 / 0 | 0 | 1425 / 2083 | 1425 / 2083 | PASS |
| Harad expedition to Minas Tirith location | 13 | 7 | 3924374 | 425173 | 4349547 | transactions PASS, personnel count FAIL |
| Dwarven economy | 1 | 0 | 0 | 0 | 0 | PASS; 353036 SP issued at home-18 |

Observed 1185 successful orders including 814 freight legs across forecast and actual paths; exact sequential stock transfers, gross source availability, net delivery, losses in both food.consumed and trains.consumedByTrainsSP, ration consumption, converted economic issue, paid relay construction, no relay production, replay and global conservation: zero audit errors. Mordor 31 freight orders and Harad 376 in forecast, matching actual arrival. All final states no ration-deficit formations. The three transit/supply/construction grants are journalled as P16 scenario assumptions, explicitly not historical; no passage grant for Mordor/Dwarves. Unchanged denied passage stops immediately. Independently tested two-depot Lindon recall+march under haulage: both arrive, forecast = actual 1 month, replay/conservation pass.

**Defects/reproductions (from evs/):**
- `node runs/p16/gate/haulage-boundaries.cjs`: first check fails, second passes. `lb/strategic_campaign.cjs:167` transfers only net quantity with gross debit after validation, so a successful atomic batch can overdraw an intermediate donor. Disposable 249999 SP at d0, send 250000 gross d0→d1, then 100 gross d1→d0; batch succeeds and replays (d0 final 98) despite temporary -1 SP. Single shipment correctly fails final validation. Enforce available gross stock before each leg, preserve net capacity check and exact loss accounting. Positive sequential above-old-cap shipment and loss sums pass.
- `node runs/p16/gate/harad-headcount.cjs`: fails at 17949 personnel vs 18000. `run.cjs:52` adds all lots: 9949 personnel + 51 creatures in p02b-home-11-004 and 8000 foot in split. Select 51 more compatible ordinary personnel from conserved source lots, count personnel domain only, repeat forecast and execution; do not claim a timing for the corrected expedition until measured.

The 162-line screen (136 arrive, 25 blocked, 1 limit) is Claude's reported evidence, not rerun; outstanding controlled-POI full-roster concurrent march-and-return coverage from ROADMAP §4 is not certified by this narrow run. No economic or gameplay changes, engine/UI edits, or new owner decisions. Do not advance to P17 on this evidence.
