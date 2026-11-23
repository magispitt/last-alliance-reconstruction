# M4/M5 nine-sector contract correction and CI wiring — 2026-11-23 16:17 Edmonton

## Executed changes
1. Updated `.github/workflows/alpha-tests.yml` to execute the exact committed `nine_sector_replay_20261123.py`, `nine_sector_treaty_matrix_20261123.py`, and `test_nine_sector_supply_siege.py` in a GitHub Actions checkout. The workflow now triggers on `scripts/nine_sector_*.py` as well as existing test paths.
2. Found a real contradiction in the standalone supply contract: `siege_step` returned the previous marker count when NE13 became unsupplied, whereas the manual scenario and nine-sector replay require loss of supply to reset siege progress. Corrected to `return 0,False`.
3. Added two explicit regression assertions: losing all supply rights erases a marker, and losing the NE05 transit treaty while retaining NE13 supply rights erases a marker.

## Evidence and classification
The eight edges are PROVISIONAL_GAMEPLAY, not verified Tolkien map adjacency. Two-turn siege duration, supply-treaty rules and siege-marker reset are GAMEPLAY_ASSUMPTION. No Step3Q/Step4D baseline, land-use fraction, army number or historical deployment was changed.

## Verification boundary
Fetched and inspected the exact committed source and workflow text through GitHub. The update API returned commit SHAs for all three changes. GitHub combined-status endpoint for the last commit returned no statuses; the commit workflow-run endpoint returned no PR-triggered runs. **No claim that Actions passed or that the exact committed Python executed is justified at report time.** The workflow's push trigger should run on workflow changes, but execution and conclusion require a later check in GitHub Actions.

## Next concrete work
Check the Alpha campaign regression workflow conclusion and job logs for commit ed5d4c560222b0fe7d0da5f4a4c585bfe74a7751 (or later HEAD). If red, repair rather than adding another standalone test. Then integrate supply rights and a per-turn BESIEGE order into `alpha_scenario.py` / `neutral_turn.py` with explicit state snapshots and a nine-sector JSON replay. Keep route claims provisional and return to original-source audit of 74-sector adjacency.
