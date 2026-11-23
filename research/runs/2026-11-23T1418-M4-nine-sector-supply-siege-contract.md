# 2026-11-23 14:18 Edmonton — M4 supply and siege executable contract

## Work completed
Added `scripts/test_nine_sector_supply_siege.py`, a standalone deterministic executable for the nine-sector manual scenario in `deliverables/05_scenario_B_nine_sector_MANUAL_PLAYTEST.md`. It exercises the **actual proposed nine-sector ID graph** (five core connections and three optional participation-only links), neutral passage without supply, a broken supply-treaty chain, two consecutive supply treaties, two-marker gate siege, interruption resetting siege progress, and conquest replacing supply treaties with owned territory.

## Explicit GAMEPLAY_ASSUMPTION rules under test
A province is supplied if and only if it is connected to the faction's depot by enabled edges through provinces either controlled by that faction or Independent provinces with an **explicit supply treaty** for that faction. Ordinary passage grants no supply and neither treaty implies political control or income. A besieger at NE13 adds one siege marker per uninterrupted supplied BESIEGE turn against Evil-controlled MO02; two markers make the gate eligible for transfer. The actual transfer must be implemented by the main engine, which this script does not modify. The test deliberately separates `siege_step`'s eligibility flag from ownership mutation.

## Verification actually performed
- Ran a local Python 3 file with equivalent rule code and assertions: **PASS**, including all nine nodes, branch-switch topology, disconnected and connected treaty chains, siege interruption and two-marker threshold.
- Fetched the newly committed GitHub file back and confirmed its content was retrievable, with 61 lines and the siege assertions present.
- The exact committed file was **not** executed in a repository checkout or CI. Main `alpha_scenario.py` does not yet accept these siege orders; this is a tested contract, not integrated campaign replay.
- No original Tolkien source was newly inspected, no historical route was promoted, and no accepted demographic/army figures were changed. Step3Q and Step4D remain untouched.

## Remaining issue and next concrete task
Integrate supply treaty state, explicit BESIEGE orders, siege progress, transfer and interruption into the JSON scenario engine **without** making peaceful passage annex territory. Then replay the nine-sector scenario with a deterministic Good conquest/siege branch and Evil interference branch; run the exact committed tests in GitHub Actions. Preserve all eight provisional route evidence grades. No milestone exit is claimed.
