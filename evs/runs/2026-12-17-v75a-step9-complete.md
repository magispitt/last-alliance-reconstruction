# EVS v75a — automation milestone 2, step 9 COMPLETE (2026-12-17)

**PASS:** All 150,423 physically standing Good and Evil personnel reached their designated battle regions, with their actual supply paid for five consecutive 30-day months (orders on turns 102–106, resulting turn 107). All 96 world groups passed the ration gate each month. No opposing contacts; no battle resolution or automation milestone 3 work.

## Stress-scenario scope

Maximum-permission, infrastructure-first coalition scenario (explicit access/construction/supply grants), not a live historical campaign and not total mobilization of inactive reserves. Assigned berths must be physically within the stated radii, not necessarily on the target hex itself. Radius differences preserve lawful staging and prevent premature contacts. The exact scenario lists 88 physical coalition groups, including 31 construction crews. Underlying physical roster lots independently confirm 150,423 ready personnel (not mounts, hardware or food-weighted substitutes).

| Region | Side | Target | Radius (hexes) | Arrived / required | Groups |
| --- | --- | --- | ---: | ---: | ---: |
| Ost-in-Edhil | Good | 76,19 | 2 | 47,426 / 47,426 | 27 |
| Ost-in-Edhil | Evil | 76,19 | 8 | 48,321 / 48,321 | 24 |
| Gundabad | Good | 98,-29 | 2 | 15,238 / 15,238 | 12 |
| Gundabad | Evil | 98,-29 | 5 | 39,438 / 39,438 | 25 |
| Total | Both | | | 150,423 / 150,423 | 88 |

Four operational networks activated; all required physical endpoints built; 899 actual sites. No change to canonical historical data, resource production, freight edge rating or force totals. World demand 185,475 units/day (5,564,250 per month); monthly total site production 13,415,322; base edge freight 100,000. Actual conserved food ledger at final save: 26,830,644 initial + 618,103,527 produced − 595,374,750 consumed − 0 discarded = 49,559,421 currently stocked, across sites and mobile groups. This aggregate does not imply arbitrarily movable supplies.

## Acceptance timeline

From turn 43 infrastructure baseline: 64 actual paid month-end events through turn 107. Turn 96 preserved 132,152 arrivals; turn 102 opening preserved 147,191. v75a fixes the alternate-departure selection to consider genuinely commissioned, admissible depots instead of stopping at a blocked primary berth. Focused test proved alternate existing stops for four western columns with no created resources or mutation of input. The final northern 3,132-person column marched under normal ration-buffered dispatch. A 100-person Rhûn construction crew finished its depot within radius 5, but its old project target was just outside. The isolated stress runner paused the old operation and issued a normal lawful reinforcement order to the already constructed depot (96,-24); no new permissions or injected supply. All remaining personnel arrived during turn 102.

| Actual end-month order | Full arrivals | World ration deficits | Contacts | Consecutive paid months |
| ---: | ---: | ---: | ---: | ---: |
| 102 | 150,423 | 0 | 0 | 1 |
| 103 | 150,423 | 0 | 0 | 2 |
| 104 | 150,423 | 0 | 0 | 3 |
| 105 | 150,423 | 0 | 0 | 4 |
| 106 | 150,423 | 0 | 0 | 5 |

Each paid month was a real engine end-month order, not a nominal survey, forecast, or copied outcome. Each pass validated the strategic roster and food conservation, command and logistics data, production and edge ratings; end-month checked every group's lastSupply deficit. The saved result rechecks physical roster locations, event counts, paid rows and conserved stock independently. All 5 actual months retained full theatre arrivals. The pass journal on turn 97 first reached the preview action limit, then resumed from that exact held preview; the earlier row is not itself a paid month. Final source is unchanged during the five-month test.

## Reproduce / artifacts

- Exact opening of final five-month test: `checkpoints/EVS-v75a-deployment-turn102-checkpoint.zip`. Extract both files; run from repo root:
  `node evs/browser/verify_v75a_step9_complete.cjs PATH/deploy80-paid-turn102-save.json PATH/deployment-scenario.json 12 PATH/result.json`.
- Exact paid final save: `checkpoints/EVS-v75a-deployment-turn107-complete.zip`; accompanying JSON manifests record SHA-256. Both also contain the exact scenario. Intermediate turn-96 checkpoint is preserved.
- `2026-12-17-v75a-step9-paid.jsonl` is the five actual paid-month assertions; `2026-12-17-v75a-step9-complete.jsonl` records preview results; `2026-12-17-v75a-step9-retask.jsonl` records the actual explicit crew order; `2026-12-17-v75a-step9-final-audit.json` records final independent check. Earlier v75a continuation rows separately archived.
- Offline release: `evs/releases/EVS-v75a-offline.zip`, 26 entries (CRC and source bytes verified), 2,793,209 bytes, SHA-256 `8bb471af2bce5ff440050cb707c481cfe35149632ee41207f57fccb4118776aa`. Source commit 2d016910fd1e48507635c84e4c10ec752377a28a. 23 core, 63 mocked UI, buffer/immutable-journal regressions and alternate-departure test passed. Extract and open index.html; verify.html offers offline diagnostics.

## Remaining limitation

This was a permissive coalition benchmark with explicit scenario operations, not proof every diplomacy/transport arrangement or every mobilized reserve is viable. It took 64 simulated months since the infrastructure baseline, not an optimized historical arrival timetable. The last five months used 13,436 normal orders (~331 seconds in this test environment), so efficiency remains a real next concern. This does not require changing production or edge ratings. Claude's separate branches are not merged in this acceptance run. Step 9 and automation milestone 2 finish here; no milestone 3 work. Formal project M0–M6 maturity estimates unchanged.
