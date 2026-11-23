# 2026-11-23 — neutral garrison / passage alpha

Milestones: M4 and M5; issue #4. This run implemented a separate, deterministic draft subsystem rather than altering the accepted numeric model.

## Repo files inspected
`AGENTS.md`, `research/NEXT_RUN.md`, `scripts/alpha_engine.py`, `scripts/alpha_scenario.py`, `scripts/province_graph.py`, `scripts/test_alpha_engine.py`, `docs/RESEARCH_PROTOCOL.md`, `docs/DELIVERY_ROADMAP.md`, issue #4. Recent commits inspected to avoid overlapping writes. Some guessed prior run-report paths were unavailable; no claim of reading those files.

## Deliverables
- `scripts/neutral_policy.py`: pure garrison encounter, treaty grant/revoke, passage validation, strict integer dice validation.
- `scripts/test_neutral_policy.py`: four unittest cases covering neutral ownership, treaty permissions/revocation, ties, victories, zero garrison, and invalid inputs.
- `scripts/neutral_walkthrough.py`: reproducible passage → repelled attack → capture example.
- `deliverables/neutral_diplomacy_alpha.md`: playable procedure, probability sensitivity and explicit integration limitations.

## Execution evidence
Ran `python3 -m unittest -v test_neutral_policy` in a local working directory containing exact source text prepared for commit: four tests passed. Ran `python3 -m py_compile neutral_policy.py test_neutral_policy.py` and `python3 -m py_compile neutral_walkthrough.py`: passed. Ran `python3 neutral_walkthrough.py`: PASS leaves NE13 Independent; attack 3+2 versus 2+3 repelled; attack 3+3 versus 2+3 captures NE13. **The committed GitHub checkout was not executed**, and no CI pass is claimed.

## Evidence classification
Every numerical game rule is GAMEPLAY_ASSUMPTION. No new original historical source was consulted in this run; no actual neutral garrison or treaty in S.A. 3429 is asserted. Step3Q and Step4D are untouched. Good/Evil/Independent historical estimates for all territorial presets unchanged.

## Next objective
Integrate neutral policy into atomic `alpha_engine.py` turns with movement/political control separated, collision rules and treaty cleanup on conquest. Execute full repository Python regressions from a checked-out tree; then resume source-linked 74-province topology and conditional faction army work.
