# 2026-11-23 — nine-sector deterministic supply/siege and treaty sensitivity

## Scope
Issues #3/#4; M3/M4/M5. This is an explicitly **GAMEPLAY_ASSUMPTION** experiment, not a historical adjacency, historical siege duration, army size, or Tolkien deployment claim. Frozen Step3Q/Step4D unchanged.

## Deliverables
- `scripts/nine_sector_replay_20261123.py`: nine-sector route topology, independent political control, diplomatic passage, separate neutral supply rights, supply graph search, two consecutive supplied siege turns, defender interruption and deterministic successful/failed siege examples.
- `scripts/nine_sector_treaty_matrix_20261123.py`: exhaustive two neutral supply-treaty flags × three optional-route flags = 32 combinations.

## Mechanics
- Undirected edges: IM01–NE03, NE03–NE05, NE05–NE13, NE13–MO02, MO02–MO01, KD02–NE03, GW01–NE05, LO01–NE05. The final three are optional. **All eight remain provisional gameplay edges**, not verified geography.
- Good supply source: IM01. Supply may cross Good-controlled nodes or an Independent node with explicit supply rights; diplomatic passage alone never supplies. A neutral supply destination also requires its own supply right. Enemy-controlled destination may be reached for an attack only when the intervening supply chain is valid.
- A Good force stages at NE13. Supplied BESIEGE orders against Evil MO02 accumulate progress; two consecutive turns transfer control. No supply or defender interruption resets progress to zero. The model deliberately abstracts away battles, garrison strength, and multi-army collisions.
- Control is not transferred by movement under a passage treaty. An Evil province cannot be entered with MOVE; this standalone model only captures MO02 by the declared siege procedure.

## Checks actually executed
Local Python execution of the standalone implementation passed: topology 8 edges/9 nodes, illegal moves rejected, neutral control preserved, disconnected supply treaty rejected, two-turn successful siege, loss-of-supply interruption, and explicit defender interruption resetting progress.
A second local Python program enumerated 32 treaty/optional-route combinations. After correcting a discovered bug that previously exempted the destination neutral province from supply authorization, all 32 assertions passed: 8 supplied combinations (both treaties granted) and 24 unsupplied combinations. This finding is specific to the proposed graph and rule, not an historical assertion.

**Verification limitation:** These executions were against local source-equivalent files before GitHub upload. The exact GitHub-committed files and repository CI were not executed in this session. The two scripts are standalone and are not wired into the existing JSON campaign engine.

## Historical evidence
No new original historical or Tolkien source was inspected in this session. Previous Adams/Rost institutional-land findings are not converted to a 6.35% cultivated-land assumption. No new numerical historical adjustment is proposed.

## Next
Run both exact scripts in a GitHub Actions repository checkout and compare the 32-case matrix. Then integrate the supply graph and BESIEGE order into the existing JSON runner, preserving the distinction between movement permission, supply permission, political control and enemy occupation. Separately source-check the eight provisional edges against original Tolkien text/map; do not elevate them without evidence.
