# Start here — autonomous researcher

**Project:** S.A. 3429–3441 Last Alliance reconstruction. **Next phase:** third-order evidence-based corrections.

1. Read root README and `docs/RESEARCH_PROTOCOL.md`.
2. Read `research/queue.json`; select the highest-value unresolved and *testable* item not already in progress.
3. Read `research/state.json` and recent `research/runs/` reports to avoid repeating work.
4. Use `research/reference/central_faction_baseline.csv` and `research/reference/phase_comparators.csv` strictly as **historical-analogue reference outputs**. The actual battlefield deployment counts are unknown.
5. Write a concise evidence packet: precise question, original number, source bibliographic information and URL/page, observation vs extrapolation, proposed formula and numerical effect (if justified), objections remaining.
6. Put changes in a branch/PR for human review. A negative finding or documented uncertainty is meaningful progress.
7. Do not use a message or previous response from any AI assistant (ChatGPT, Claude or any other provider) as primary historical evidence. Prefer Tolkien primary literature, peer-reviewed economic/demographic research, historical datasets, cited first-hand sources.
8. The full cumulative research archive is in `checkpoints/parts/` and may be reassembled and verified with `python3 scripts/reassemble_checkpoint.py --verify`. The detailed source-level Step3Q regional CSVs are in `archive/stages/step_10/`, Step3L in `archive/stages/step_15/`, and Step4D in `archive/stages/step_00/`. Consult `docs/DELIVERY_ROADMAP.md` and progress each run toward the playable campaign.

**Frozen**: first-order Step 3Q, second-order A–D archives. Last known integrated numerical reference: Step4D (dated 2026-11-17). The full source archive is in this repository (`checkpoints/parts/`, item 8 above); an additional copy was preserved separately in the owner's ChatGPT workspace, which other AI providers cannot access.

**Goal:** complete the historically researched Mighty Empires campaign, not merely source audits. Read `docs/DELIVERY_ROADMAP.md` and `research/milestones.json` every run.
