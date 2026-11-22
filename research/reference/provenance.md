# Provenance of reference tables

The CSVs in this directory are **rounded, abbreviated reference extracts**, not the complete research archive or a replacement for the calculation model.

Extracted 2026-11-22 from the attached, self-contained `Last_Alliance_Step4D_Round_D_Operational_Integration_CUMULATIVE.zip`, specifically:
- `Last_Alliance_Round_D_Operational_Integration/outputs/39_Faction_D_Operational_Evidence_and_Comparators.csv`, Central preset, 13 faction categories;
- `Last_Alliance_Round_D_Operational_Integration/outputs/21_Phase_D_Cases_Three_Presets_NOT_DEPLOYMENTS.csv`, Central preset, 7 cases.

The original source CSVs contain additional precision, Minimal/Maximal presets, status flags, and source references. The complete historical archive is now present under `checkpoints/parts/`, and the full Step3Q region data and Step4D faction/phase data are also available under `archive/stages/`. For full model revisions, use those original data files rather than the rounded convenience extracts. These reference tables are preserved as *rounded* copies with differences under 0.001 expected in the indicated quantities. See `docs/IMPORT_FULL_CHECKPOINT.md`.

Neither table reports actual army attendance. In particular:
- 38,963.772953 Good / 17,041.133179 Evil is an institutional **90-day funding comparator** for Central Dagorlad.
- "One soldier per 2/3/6 tents" is an alternative Central Asian historical organization, not a documented Second Age military system.
- 34,591.036051 Good / 12,933.292792 Evil is an illustrative annual military establishment, not continuously besieging personnel.
- 0.85 kg/day soldier grain is demand for comparison only; physical available surplus is unknown.

**Import status 2026-11-22:** archival ZIP imported (18 binary parts, checksummed manifest) and source-level Step3Q / Step3L / Step4D tables available as normal GitHub files. Reassemble using `python3 scripts/reassemble_checkpoint.py --verify` if earlier historic steps are required.
