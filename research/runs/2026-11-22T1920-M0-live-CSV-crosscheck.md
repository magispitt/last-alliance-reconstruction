# M0 live GitHub CSV cross-check — 2026-11-22 19:20 America/Edmonton

## Scope and provenance
Read the eight mandatory entrypoint documents/registries (AGENTS.md, README.md, docs/START_HERE.md, docs/DELIVERY_ROADMAP.md, docs/AUTOMATION_OPERATING_PLAN.md, docs/RESEARCH_PROTOCOL.md, research/milestones.json, research/queue.json), research/state.json, scripts/validate_archive_provinces.py, scripts/validate_research.py, recent six commits, open issues #1–#4, open PR search (none), and issue #3 comments (none). Read both full GitHub text blobs directly, not copied excerpts:
- `archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv`, Git blob `b8f3e37c29af5b5a2e866e17e4211686cef8ba11` (645842 characters returned).
- `deliverables/03_provinces_SOURCE_SEED.csv`, Git blob `e8572b11e3ead04b3b3681ee986635da9082370a` (16496 characters returned).

## Executed checks
A JavaScript CSV parser in the connected tool runtime parsed quoted fields and escaped quotes. A read-only comparison of the actual fetched rows found:
- Source: 178 rows, 178 unique (preset, sector_id) keys; 43 Minimal, 61 Central, 74 Maximal.
- Seed: 74 rows, 74 unique sector IDs.
- All 74 seed records matched their Maximal record for subarea, owner, alignment and allocated area (absolute tolerance 1e-8).
- All seed preset membership flags matched presence/absence of the source preset-sector key.
- All Central-active seed numeric triples (cereal t/year, economic tGVE/year, residents) matched their source rows within absolute tolerance 1e-8; Central-inactive seed fields were empty.
- **Zero mismatches** in the compared fields.

This is a substantive *executed read-only connector-runtime cross-check*, not an execution of `python3 scripts/validate_archive_provinces.py`. The committed Python validator additionally checks provenance/status/unverified map blanks; those checks have **not** been run here. IEEE double precision was used in the connector-runtime numeric comparison, unlike the Python validator's Decimal; the CSV data remain authoritative. The check does not prove underlying historical premises.

## Limits / unresolved
The environment cannot execute the repository's Python files against a checked-out tree through GitHub connector alone. `python3 scripts/validate_research.py`, `python3 scripts/validate_archive_provinces.py` and `python3 scripts/reassemble_checkpoint.py --verify` remain unexecuted. No full nested ZIP binary integrity verification or independent Step4D numerical reconciliation was performed. `research/state.json` has an internally inconsistent note (full_archive_imported true while notes say not to claim full model imported); do not alter state without verifying 18-part manifest and reassembly. No new Tolkien/historical sources inspected. No historical numerical revision or troop deployment claim.

## Decision
M0 remains in progress; issue #3 gains a verified live CSV cross-check but not a proven province topology. Frozen Step3Q and Step4D untouched. Good/Evil/Independent effects under all three presets: zero, because this run only validates provenance links.

## Next single bounded task
Execute repository Python validators and binary checkpoint reassembly in a real checkout; record command output and verified manifest hashes. If no executable checkout is available next run, switch to M3 draft campaign construction with clearly labeled GAMEPLAY_ASSUMPTION movement links rather than repeating this check.
