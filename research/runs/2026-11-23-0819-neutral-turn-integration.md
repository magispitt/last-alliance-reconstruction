# 2026-11-23 08:19 Edmonton — neutral-turn integration (draft)

## Scope / provenance
Milestones M4/M5, issue #4. All mechanics and numbers below are GAMEPLAY_ASSUMPTION. No Tolkien or historical source newly inspected. Frozen Step3Q/Step4D not modified; Good/Evil/Independent historical estimates unchanged.

## Implemented
- `scripts/neutral_turn.py`: atomic adapter from the existing two-side `alpha_engine.play_turn` to `neutral_policy.enter_neutral`. Explicit PASS/ATTACK for Independent entry, repelled neutral attack holds origin, successful attack annexes and clears garrison/treaty, passage and subsequent HOLD do not annex. Neutral territories do not generate income. Two armies entering the same neutral province in the same turn are rejected rather than silently sequenced.
- `scripts/test_neutral_turn.py`: four regression cases for passage/continuing HOLD, attack d6 tie and success, atomic rejection and simultaneous-entry rejection.
- `scripts/neutral_campaign_example.py`: reproducible three-turn A–N–D tutorial: Good passes through N, returns to A, then conquers N on d6=3. Political control N = Independent, Independent, Good; Good income = 1,1,1; Good treasury = 1,2,3. All strengths/defenses illustrative.

## Execution / limitations
Local Python 3 ran `python -m unittest -v test_neutral_turn`: 4/4 passed after correcting a discovered bug in which HOLD on an Independent province accidentally annexed it. Ran `python neutral_campaign_example.py` and checked three-turn assertions; passed. Ran `python -m py_compile neutral_turn.py test_neutral_turn.py`; passed.

**Important limitation:** the local test harness used hand-reconstructed copies of the existing GitHub `alpha_engine.py` and `neutral_policy.py`, not a full repository checkout. The committed integration and tests have not been executed by GitHub Actions or against a fresh exact checkout. This is an integration draft, not a certified campaign release.

Known further issues: treaty revocation while an army is stationed in Independent territory currently rejects the next turn unless the army leaves under a still-valid grant; opposing-army collision in Independent territory and a neutral province simultaneously contested by both factions need an explicit adjudication procedure. Existing scenario JSON replay does not yet expose the new adapter. The adapter must be tested against exact repository code and added to CI before M4/M5 exit criteria.

## Next objective
Run exact checkout regressions and integrate neutral actions/policy into `alpha_scenario.py` JSON replay with an executable three-turn scenario, then design simultaneous neutral conflict resolution. Resume M1 source audit after this code-heavy iteration; do not infer historical troop strengths from gameplay tokens.
