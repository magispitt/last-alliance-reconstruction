# 2026-11-23 06:14 MST — Independent political control alpha run

## Workstream
M4/M5, issue #4. Read AGENTS.md, research/NEXT_RUN.md, relevant research protocol and roadmap sections, engine/scenario/graph code, latest commit history, and issue #4. Latest previous run was the defensive-recruitment branch. No concurrent later commit was visible before this run.

## Actual changes
1. `scripts/alpha_scenario.py`: permit `Independent` as **political control only**; Good/Evil remain the two military/order sides. This removes the runner's forced Evil/Good classification of neutral territory.
2. `deliverables/alpha_independent_political_scenario.json`: fictional five-node deterministic scenario with contested neutral C, unoccupied neutral X, and depot-victory replay.
3. `scripts/test_independent_political_control.py`: replay assertions, invalid-owner rejection, no free neutral income, and separate unoccupied neutral capture with income beginning next turn.
4. `.github/workflows/alpha-tests.yml`: add the new regression and replay to CI.
5. `deliverables/alpha_independent_political_README.md`: playable setup, four-turn expected trace and explicit design/historical limitations.

## Executed verification
Independently fetched the newly committed scenario JSON from GitHub and executed a JavaScript reimplementation of engine turn transitions in the connected tool runtime. Checks PASSED: four-turn winner Good, C changes to Good after contested turn 1, X stays Independent through all four turns, initial incomes 2/1, second-turn incomes 3/1, depot streak two by turn 4. Independently computed token trajectory Good 2,5,8,12; Evil 1,2,3,3. This is **not** an execution of the committed Python test suite or GitHub Actions; do not claim those passed. Python regression and CI are committed, awaiting execution verification.

## Evidence integrity
No new Tolkien or historical primary sources inspected in this run; no new numerical historical claim. All nodes, strengths, orders, combat dice, token rates and occupation mechanics are GAMEPLAY_ASSUMPTION. Independent political control does **not** imply neutral army absence in history; this prototype has no neutral-force mechanics. Step3Q and Step4D untouched. No change to Good/Evil/Independent Minimal/Central/Maximal historical estimates.

## Next
Run the exact GitHub Actions workflow or repository checkout tests and fix any failures; then implement neutral garrison/passage choices separately from political control. Continue M3 route source validation and M1/M2 source-backed research in subsequent work.
