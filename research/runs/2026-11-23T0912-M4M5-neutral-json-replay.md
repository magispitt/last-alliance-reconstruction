# 2026-11-23 M4/M5 — JSON neutral replay and regression hardening

## Scope and overlap
Read AGENTS.md and research/NEXT_RUN.md first, then the neutral engine, scenario runner, research protocol, issue #4 and latest relevant report. Existing head was 636a0bde. No competing edits were observed in the relevant files. No historical source observation was introduced: this was an explicitly GAMEPLAY_ASSUMPTION construction/testing cycle, following the earlier source-critical Umma/Otrar work.

## Delivered
1. Integrated NeutralPolicy and play_neutral_turn into scripts/alpha_scenario.py, accepting optional neutral_policy (garrisons and passage), per-turn neutral_actions and neutral_rolls. Replay can assert neutral_outcomes and complete province control per turn. Existing scenarios without neutral_policy retain the original engine path.
2. Added deliverables/alpha_neutral_passage_conquest.json: three-node fictional tutorial. Good moves from A through Independent N with a treaty, withdraws, then attacks its garrison. A strength-3 army with d6=3 beats garrison 2 plus fixed defense 3 (6 > 5). The neutral province yields no Good income during passage; income rises only on the turn *after* capture. Evil holds D. No winner is asserted in the three-turn excerpt.
3. Strengthened neutral_turn.py with an explicit rejection of incoming neutral attacks where an opposing army is already occupying the province. This is deliberately a rejection, not a claimed resolution of a three-party battle. Clarified the pre-existing control-restoration loop for peaceful passage.
4. Extended test_neutral_turn.py with occupied-neutral collision atomicity and delayed supply-income checks.
5. Extended the GitHub Actions alpha regression to run neutral policy and neutral-turn tests and replay the new JSON scenario.

## Actual checks
GitHub Actions alpha regression at commit 1d2d3169 completed SUCCESS: https://github.com/magispitt/last-alliance-reconstruction/actions/runs/45202882342 . This run includes the new scenario and neutral tests before the two final test additions. Research validation also SUCCESS: https://github.com/magispitt/last-alliance-reconstruction/actions/runs/45202882381 . The final expanded test commit 1ecb8d2b triggered a new workflow; its result was queued at report drafting, so do not infer final-test success without checking that run.

## Historical classification and limitations
All graph edges, garrison strengths, treaty grants, army strengths, dice and economic tokens are GAMEPLAY_ASSUMPTION. No Tolkien passage or new historical literature was examined in this run. No accepted demographic/army figures changed; frozen Step3Q/Step4D untouched. This does not resolve the source-based route ledger or actual neutral three-party combat. No claims of historical attendance or troop census.

## Next concrete work
Verify CI at 1ecb8d2b, then implement and test a well-specified simultaneous neutral entry/collision resolution (or document a turn-phase procedure that removes ambiguity). In parallel return to M1/M2 source evidence and the real 74-province route ledger, avoiding speculative topology.
