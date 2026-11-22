# M0 provenance scope audit — 2026-11-22 16:17 America/Edmonton

Issue: #2 (archive import); related #3 (province mapping). Classification: REPOSITORY_AUDIT, no historical numerical adjustment.

## Question and files actually inspected
Can the currently imported province seed be treated as a sourced *map*, and does the archived 178-row model support that interpretation?

Inspected: AGENTS.md, README.md, docs/START_HERE.md, docs/DELIVERY_ROADMAP.md, docs/AUTOMATION_OPERATING_PLAN.md, docs/RESEARCH_PROTOCOL.md, research/milestones.json, research/queue.json, research/state.json, checkpoints/README.md, scripts/validate_research.py, deliverables/03_provinces_SOURCE_SEED.csv (initial records), archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv (header and initial records), six recent commit records, current issue list and PR search.

## Findings
1. The archived integrated CSV exposes preset, sector_id, subarea, owner, alignment, allocated_km2, step3K_grain_t, step3L_value_tGVE, estimated_residents and several explicit UNCONFIRMED route-hypothesis fields. For example Central AR01 records area 14028.908 km2, cereal 81999.08 t/year, value 380509.22819636884 tGVE/year, estimated residents 338575.81851743907. The province seed repeats these numbers. This is **internal provenance consistency for this inspected record**, NOT independent validation of its historical transfer.
2. The seed explicitly leaves adjacent_sector_ids_UNVERIFIED, terrain_UNVERIFIED and pass_or_sea_routes_UNVERIFIED blank. Therefore it is a province identity/ownership/economic seed, NOT a traversable 74-province campaign map. No adjacency, terrain or distance may be promoted from these blank columns.
3. Archived route hypotheses (e.g. AR01 'Arnor to Imladris; passes to Anduin') are explicitly tagged UNCONFIRMED and cannot be automatically converted to edges or known transit times.
4. checkpoints/README.md describes 18 binary archive parts, but this run did not retrieve all part bytes or run SHA-256 verification. The archive-completeness claim remains **reported by repository metadata**, not independently reverified in this run. research/state.json also contains a stale contradictory note saying not to claim full import, despite full_archive_imported=true. Treat the flag as a repository claim pending executable verification.
5. scripts/validate_research.py validates 13 Central faction records, seven phase comparators, queue and registry; it does not validate the archive checksum, 178-row cardinality, 74 unique sector IDs or province mapping. It must not be cited as proving M0's full exit criteria.

## Effect and equations
No accepted historical inputs changed. ΔGood=0, ΔEvil=0, ΔIndependent=0 in Minimal, Central and Maximal; frozen Step3Q/Step4D unchanged. No deployment estimate inferred.

For later validation, required structural invariants are:
- unique(sector_id across all preset rows) = 74;
- row count = 178 (as named in archived source filename, independently check);
- every seed (preset,sector_id) resolves to exactly one archive record where in_preset=1;
- archive SHA256 = checkpoints/MANIFEST.json declared SHA256 after reassembly;
- mapped route endpoints belong to 74 known IDs; every claimed historical route carries source evidence.

## Validation status and limitation
Manual header and AR01 cross-check passed. **python3 scripts/validate_research.py NOT EXECUTED**: GitHub connector reads repository files but does not provide an executable checkout; no full archive was downloaded in this run. M0 remains in_progress. No source passage outside the repository was examined.

## Best next bounded task
Implement and execute an M0 structural validator against the complete archived CSV and province seed (178 rows, 74 unique IDs, preset join, numeric equivalence), then run existing validate_research.py and archive reassembly SHA check in a real checkout. Do not begin asserting geographical adjacencies until a published map has been inspected.

## Concurrency
research/state.json active_run was null; current PR search returned none. Append-only report only, no baseline modifications.
