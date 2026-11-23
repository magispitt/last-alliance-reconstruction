# 2026-11-23 13:17 Edmonton — M3/M4 candidate route QA and manual nine-sector trial

Read AGENTS.md, research/NEXT_RUN.md, last two substantive run notes, existing candidate route CSV, scenario engine, and roadmap. Recent M1 source audits already established that Umma's 6.35% is institutional-record coverage rather than total cultivated area; no new source-level correction was available in this bounded run. Rotated to the M3/M4 work package rather than repeating the Umma objection.

## Durable work
- Added `scripts/validate_candidate_routes.py` to reject unknown sector endpoints, undirected duplicate edges, self-loops, unsupported evidence grades, missing provenance, and falsely promoted route status. It also calculates candidate network connectivity and coverage against the supplied seed. It does not assert geographic correctness.
- Added `deliverables/05_scenario_B_nine_sector_MANUAL_PLAYTEST.md`: an eight-turn manual scenario, route-evidence switches, neutral passage versus supply distinction, gateway siege restriction, two alternative decision branches, and an eight-turn player record sheet. Every numerical setting is GAMEPLAY_ASSUMPTION. It is **not** an executed engine replay.

## Actual verification
- Executed Python 3 validator against a locally constructed **nine-sector fixture** mirroring the eight candidate edge IDs; output: 8 candidate edges, 9 covered fixture sectors, connected=True, grades A=1 B=4 C=3. Python bytecode compilation succeeded. This is not a test against the exact fetched archive CSV.
- Independently fetched both actual repository CSVs through GitHub connector and checked endpoint IDs and undirected duplicates in connector JavaScript: 8/8 unique edges; 0 unknown endpoints against the 74 unique seed IDs. This connector check used simple comma splitting and therefore **did not reliably parse quoted bibliographic fields or verify grade counts**. The committed Python validator uses proper csv.DictReader to avoid that defect.
- Exact committed Python script was **not** executed in a full repository checkout; CI was not checked. No new original Tolkien passage or map was inspected.

## Historical scope and next
No Step3Q or Step4D edits; no historical troop numbers, adjacency, or route distances adopted. M3/M4 advanced but neither exit test is complete. Next: execute committed validator against the exact repository CSVs via GitHub Actions or checkout; verify the printed Tolkien map and passages; implement and replay a deterministic nine-node JSON scenario with the supply/gateway constraints, or identify and resolve the current engine incompatibility before claiming replay success.
