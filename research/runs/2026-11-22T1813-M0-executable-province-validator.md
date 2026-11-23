# M0 executable province-source validator — 2026-11-22 18:13 America/Edmonton

Classification: REPRODUCIBILITY_INFRASTRUCTURE; milestone M0, issues #2 and #3. Historical numerical changes: NONE.

## Objective and exact inputs
Implemented a standard-library RFC4180 CSV parser-based validator for `archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv` and `deliverables/03_provinces_SOURCE_SEED.csv`. Inspected AGENTS.md, README.md, docs/START_HERE.md, docs/DELIVERY_ROADMAP.md, docs/AUTOMATION_OPERATING_PLAN.md, docs/RESEARCH_PROTOCOL.md, research/milestones.json, research/queue.json, research/state.json, scripts/validate_research.py, previous 17:21 run report, source CSV header and sample records, province seed, issue #1–4 summaries, recent commit search and PR search. No historical external sources were examined; no new historical input was adopted.

## Reproducible check
New `scripts/validate_archive_provinces.py` uses csv.DictReader(strict=True), Decimal comparisons (absolute tolerance 1e-8), duplicate key rejection, 178 source rows and preset membership 43/61/74, 74 seed IDs and complete maximal membership. For each sector it compares maximal subarea, owner, alignment and area; compares each of the three Central values (annual cereal t, economic proxy tGVE/year, estimated residents) to its exact source column for 61 Central-active sectors; requires blank values for 13 Central-inactive sectors; checks explicit unverified map fields stay empty and provenance path matches. This is a structural/data integrity test, not historical evidence.

Expected exact numeric check: abs(seed_value - archive_value) <= 0.00000001. No numerical change to Good/Evil/Independent in Minimal/Central/Maximal. Source Step3Q/Step4D untouched.

## Execution and limits
GitHub create_file returned commit 61ed286375d8776e143dec9baaca2b05ce1289b9 for the validator. The connected GitHub interface has no checkout execution endpoint; **neither the new script nor python3 scripts/validate_research.py nor checkpoint reassembly was executed**. Therefore no PASS assertion is claimed and M0 remains in progress. The earlier read-only cardinality audit is not a substitute for executing this script. In particular, `research/state.json` says the 18-part archive is imported, but this run did not reassemble or verify its SHA-256.

## Next bounded task
Execute `python3 scripts/validate_archive_provinces.py && python3 scripts/validate_research.py && python3 scripts/reassemble_checkpoint.py --verify` in an authenticated repository checkout; investigate any exact mismatches without changing frozen source tables. Then advance M0 only if all exit criteria pass. Subsequent campaign cycle should start a DRAFT strategic turn sequence instead of continuing repeated provenance-only audits.
