# EVS v0.47e — native Lost Battles implementation checkpoint (2026-12-11)
Research branch only. Continue Sabin-first approach; no alterations to established military populations, no fantasy effects adopted, no main/live/frozen changes. The aim is an executable rules substrate, not a claim that the published game has been completely implemented or historically validated.
## Source
Owner-supplied Lost Battles.pdf, 345 scanned pages. Visually re-inspected Appendix 1, printed pp227–246 (PDF 274–293), including §§1–12, and scenario listings pp95,101,114. Source mechanics paraphrased in code. No external source or points balancing substituted for Sabin. 
## Deliverables and reproduction
- `evs/lb/native_core.cjs`: rule primitives for FV, class/subtype, attack limit weights, attack thresholds/modifiers, all-out and screen handling, command accounting, morale and victory; executable fixed-facing, five-lane sandbox. 
- `evs/lb/native_board.cjs`: independent action-path validator for deployment, orientation, movement, terrain, stacking, group costs, and general rally/exemption helpers.
- `evs/lb/native_game.cjs`: manual 5x4 board state with deployment/movement, command acquisition and expenditure, attack/lead state, hits, morale cascades, advance, victory and turn sequence. Explicitly rejects generals and scythed chariots pending integration. Not a complete native implementation.
- `evs/lb/benchmark.cjs`: seeded regression suite and fixed-lane sandbox comparison runner.
- `evs/lb/manual_tests.cjs`: scripted board action tests.
- `evs/reference/v47e_lb_native_core_results.json`: regenerated results, source blob IDs and test records. Supersedes the initial sandbox results from edcc7194d054bac5f152f86ecde091adab8be4a4 after lead reselection/hoplite/initial termination fixes.
Run from repository root (Node.js, CommonJS, no external dependencies):
```sh
node evs/lb/benchmark.cjs 200 > /tmp/lb_benchmark.json
node evs/lb/manual_tests.cjs
```
Tests executed against the exact repository source using a JavaScript runtime; not via a local Node checkout or GitHub Actions. No CI manually invoked, no CI pass claim. 51 benchmark checks + 14 manual checks passed; per-run unit-count/command/turn invariants also checked. 
## Historical input validation
| Scenario | First army units / FV | Second army units / FV | Printed page |
|---|---:|---:|---:|
| Marathon | 20 / 63 | 23 / 59 | 95 |
| Delium | 20 / 65 | 17 / 54 | 101 |
| Nemea | 19 / 57 | 18 / 63 | 114 |
FV includes historical generals here. These are transcribed roster counts and arithmetic crosschecks only, not verified historical maps, commands, deployment or outcomes. The sandbox deliberately omits generals; historical synthetic tests use the same troop counts without their general FV.
## Restricted sandbox experiments
Four eligible EVS hypothetical full-establishment pairings and three historical rosters; 200 seeded runs per player order and policy = 5,600 runs. Both sides use same policy. Normal = no elective all-out / no purchased bonuses; aggressive = all-out where eligible / buy bonuses while able. Hoplite compulsory all-out still applies. Fixed forward facing, round-robin lane placement, simple AI group order, no actual historical deployment, no terrain/general effects in sandbox. Third field number = neither side collapsed by turn 10; VP third = tie. Counts pooled over two orders (400 per column); always in listed faction order.
| Hypothetical pairing | Normal field first/second/neither | Aggressive field first/second/neither | Normal VP first/second/tie |
|---|---:|---:|---:|
| Lindon vs Rhûn | 31 / 72 / 297 | 13 / 15 / 372 | 54 / 344 / 2 |
| Khazad-dûm vs Northern mountain Orcs | 397 / 0 / 3 | 395 / 0 / 5 | 0 / 400 / 0 |
| Greenwood vs Mordor | 325 / 2 / 73 | 245 / 1 / 154 | 111 / 283 / 6 |
| Númenórean relief (1700) vs Dorwinion | 4 / 241 / 155 | 2 / 77 / 321 | 31 / 368 / 1 |
| Iron Hills vs Iron Hills Orcs | Excluded: below native initial break threshold | — | — |
Native break at fewer than three weighted combat units excludes Iron Hills vs Iron Hills Orcs at current scale. Do not treat automatic termination as a meaningful simulated battle. Use WotR for that small force or a justified smaller scale variant.
Sandbox field collapse and LB victory points are different measures; inferior-side handicap (twice initial FV gap) can reward the weaker force even when it loses the field. Order and tactical policy materially alter outcomes. These runs are diagnostic of code/policy, not predictions of Middle-earth history or evidence that faction qualities need tuning. 
## Known limitations and next stage
The manual action prototype can play basic manually selected actions without generals; an initial attempt at integrated generals was not retained because the integration test did not pass. General rally/exemption functions are separately tested, but commander and leader placement, activation/attack exemptions, rallies, loss-triggered morale and brilliant reversal must be integrated and retested. Historical scenario maps/terrain/guard assignments, faithful first-turn deployment, surprise/dust order and other scenario-specific conditions, general choice, hoplite/phalangite paired supports, scythed chariots, lead/advance corner cases, detailed validation of overlapping terrain and special attack costs, and atomic rollback for invalid multi-action requests remain incomplete. Current API is not transactional; do not reuse a state after an exception without restoring a snapshot. Do not call any output a full LB simulation. Fixed-lane AI is deliberately distinct from manual engine; no full-board AI yet. 
Next: implement generals into the state machine and use targeted scripted tests including rally/death/loss, exemptions, brilliant reversal; build source-verified historical maps, implement scenario conditions and play a historical scripted refight, then run broader automated historical tests. Only then test fantasy mechanics and connect exact campaign casualties. No alterations to v47a or v47d data.
