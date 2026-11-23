# M4 deterministic campaign engine and four-turn scenario — 2026-11-22 21:19 America/Edmonton

Classification: GAMEPLAY_ASSUMPTION / PLAYABLE_ALPHA_PROTOTYPE. Related issue #4; parallel M4 draft. M0 not closed.

## Actual artifacts
1. `scripts/alpha_engine.py`: importable Python engine for a fictional four-node graph, one army per side, deterministic dice, depot supply connectivity, turn-start income, HOLD/MOVE/RECRUIT, collision/edge-crossing combat, retreat/elimination, territorial control, depot streak and turn-eight province-count victory.
2. `scripts/test_alpha_engine.py`: deterministic assertions for battle, supply, income, legal adjacency, recruitment, victory and stopping completed games.
3. `deliverables/05_scenario_A_corridor_ALPHA_DRAFT.md`: four-turn worked tutorial with exact orders, rolls, incomes, SP, control and victory. Documents six remaining rule gaps and next gates.

## Checks executed and limitations
A local Python prototype with matching game logic was run using `python test_alpha_engine.py` and passed the deterministic regression suite. `python -m py_compile alpha_engine.py test_alpha_engine.py` passed. A four-turn trace was executed through turn three; the local prototype was then corrected to support turns after one faction's army is eliminated, and the regression suite was rerun successfully. **The exact files subsequently committed through GitHub's contents interface have not been checked out and executed against GitHub HEAD**. Therefore do not claim CI PASS. The old `scripts/test_alpha_rules.py` and M0 validators were not run this iteration.

## Source and provenance
Read AGENTS.md, docs/AUTOMATION_OPERATING_PLAN.md (including deep-work policy), docs/DELIVERY_ROADMAP.md, research/milestones.json, research/state.json, research/queue.json, latest three research reports (20:18, 19:20, 18:13), issue #4, current commits, `deliverables/04_campaign_rules_ALPHA_DRAFT.md`, `scripts/test_alpha_rules.py`, and initial records of `deliverables/03_provinces_SOURCE_SEED.csv`. No new Tolkien or external historical source was inspected; no geographic adjacency asserted.

## Historical impact
No historical numeric input changed; Step3Q and Step4D untouched. All Good/Evil/Independent historical effects under Minimal/Central/Maximal remain zero. SP, abstract income and 4-node map are game test conventions only. They are not troop numbers, harvest quantities or attested Second Age routes.

## Known shortcomings
The engine covers one army per side, not full campaign; no siege, multiple-army orders, phase-specific faction rosters, political negotiation, historical map or actual army supply. An invalid order after income has been credited can mutate state before raising an error; fix transactional validation next. The narrative alpha rules have more mechanics than this engine.

## Next bounded objective
Implement transactional validation and exhaustive adversarial regression tests for all order/collision/retreat cases, then add a scenario serialization format to allow map and army fixtures to be loaded without changing engine code. Independently continue sourced province-edge research.
