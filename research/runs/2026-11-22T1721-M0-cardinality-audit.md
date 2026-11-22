# M0 archive structural cardinality audit — 2026-11-22 17:21 America/Edmonton

Classification: REPOSITORY_AUDIT; issues #2 and #3; milestone M0 in progress. No historical numerical model change.

## Scope and method
Read AGENTS.md, README.md, docs/START_HERE.md, docs/DELIVERY_ROADMAP.md, docs/AUTOMATION_OPERATING_PLAN.md, docs/RESEARCH_PROTOCOL.md, research/milestones.json, research/queue.json, research/state.json, scripts/validate_research.py, prior 16:17 M0 run report, latest five commits, current issues and open PR search. Retrieved complete text of archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv and deliverables/03_provinces_SOURCE_SEED.csv through GitHub's authenticated file connector. No external historical studies inspected.

Performed a read-only structural audit by splitting CSV records on newlines and using the first two columns (preset,sector_id) for the archive; first column sector_id for the seed. This is valid for these fields only: **not a general RFC4180 CSV parser**. A future Python csv.DictReader validator must independently reproduce these checks and numeric comparisons.

## Results
- Archive: 178 data records, 101 header fields; Minimal 43, Central 61, Maximal 74.
- Distinct archive sector_id: 74; distinct (preset,sector_id): 178, hence no duplicate preset keys.
- Seed: 74 data records and 74 distinct sector_id values.
- Symmetric set difference of archive and seed sector IDs: empty.
- GitHub blob SHA archive: b8f3e37c29af5b5a2e866e17e4211686cef8ba11.
- GitHub blob SHA seed: e8572b11e3ead04b3b3681ee986635da9082370a.

These checks validate **identity coverage and cardinality only**, not 178 full record values, economic formulas, per-preset owner/alignment, historical provenance, nested ZIP completeness, or terrain/adjacency. In particular, Git blob SHAs are not SHA-256 archive checksums. The seed remains SOURCE_SEED_NOT_MAPPED.

## Interpretation
Every archived sector ID has a seed row, and no seed ID is foreign to the archive. The 178 source records are distributed 43/61/74 by preset; treating every preset as 74 active sectors would be wrong. A campaign map may retain 74 identities but must flag inactive sectors per preset. Do not infer missing economic values as zero, or infer routes from name adjacency.

## Model effects
No source-supported parameter revised. ΔGood = ΔEvil = ΔIndependent = 0 for Minimal, Central, Maximal. This is a structural identity test, not a troop estimate. Frozen Step3Q and Step4D unchanged.

## Validation and blockers
Read-only cardinality and ID-set tests PASSED on retrieved GitHub text. Existing python3 scripts/validate_research.py was inspected but **not executed** because the GitHub connector does not expose an executable checkout. Reassembled archive SHA-256, proper CSV parsing, complete 178-row numeric joins, and source-derived map geometry remain unverified. No claim that M0 exit criteria have been satisfied.

## Next bounded task
Add a standard-library scripts/validate_archive_provinces.py that checks full RFC4180 CSV parsing, unique keys, 43/61/74 membership, seed flags and all Central seed numeric values against matching source rows, then run it alongside scripts/validate_research.py and checkpoint reassembly in a checkout. Preserve originals unchanged.
