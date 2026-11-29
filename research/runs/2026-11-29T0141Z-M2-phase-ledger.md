# 2026-11-29 01:41 UTC (2026-11-28 19:41 America/Regina) — M2 phase ledger (Package B)

**Run type:** interactive Claude migration test run (owner-requested), executed under the scheduled-run rules. Provider: Claude (Claude Code cloud session). Lease `2026-11-29T0141Z-LA-M2-PHASE-LEDGER` acquired in `research/state.json` by non-forced push (commit `71f20e8`).

**Workstream / milestone:** M2 campaign phases and factions — `research/NEXT_RUN.md` Ready package B.

## What was built
- `scripts/phase_ledger.py` — deterministic builder; `--check` mode fails if committed outputs are stale.
- `deliverables/02_phase_ledger_CONDITIONAL.csv` — 117 rows: 3 presets × 3 phases (S.A. 3429, 3434, 3434–3441) × 13 factions. Each row carries the verbatim archived qualitative status (`status3429/status3434/status3441`), a participation class derived only from that text, the three archived comparator columns copied verbatim, `deployed_troops = UNKNOWN`, and the source file plus SHA-256.
- `deliverables/02_phase_case_reconciliation_CONDITIONAL.csv` — the 21 archived Step4D phase cases recomputed from ledger members.
- `scripts/test_phase_ledger.py` — regression, added to `.github/workflows/alpha-tests.yml`.

## Source-key validation actually executed
Inputs: `archive/stages/step_00/outputs/39_Faction_D_Operational_Evidence_and_Comparators.csv` and `.../21_Phase_D_Cases_Three_Presets_NOT_DEPLOYMENTS.csv`, both SHA-256-matched to `archive/stages/step_00/SHA256_MANIFEST.txt` on every build.

- Join semantics were taken from the archived generator `archive/stages/step_00/scripts/build_round_d.py` (coalition lists lines 48–49, `CASES` list), not guessed: 3429 cases use Gondor only vs Mordor only or all Evil; 3434 cases use all Good vs all Evil with `roman90_A2_not_deployment`, the pastoral cases swapping only the Evil key to `KH_RH_{6,3,2}tent_institutional_test`; the `3434-3441` case uses `roman365_A2_population_scaled_derived` (archived generator year 3441).
- **Result: 21/21 Step4D cases reproduced exactly (maximum absolute difference 0).** Independent territories are in no coalition sum; field-muster values are never combined with Roman comparators.
- All 39 archived faction/preset rows preserved; comparator values and status texts are byte-identical to the archive.
- Negative checks: a tampered copy of the archived case file is rejected by the SHA-256 gate; with the gate bypassed, the wrong case total is detected by reconciliation.

## Finding: archive period inconsistency (recorded, not corrected)
The frozen Step4D row for Lórinand puts *"Dagorlad: Amdír and more than half his host perish"* in the `status3441` (siege) column, although Dagorlad is the 3434 battle. Greenwood's `status3441` (*"War: Oropher killed; two thirds of host lost over war"*) spans the whole war rather than the siege. Both are flagged in `archive_period_flag`; the frozen archive was not edited. A future phase-specific rule should read these as war-wide or 3434 information, not as siege attendance.

## Remaining unidentifiability
- Every faction's actual troops in each phase remain `UNKNOWN`. The ledger gives the qualitative attested presence and the institutional comparators only.
- `ATTESTED_ACTIVE` means the archived text names the polity or its leader acting in that phase. It does not mean full mobilization or any share of the comparator.
- Umbar, Harad, Khand and Rhûn are `NOT_ESTABLISHED` in all phases: Step4D found no per-polity attestation, so the "all Evil" cases stay political maximum-inclusion sensitivities.
- The three political presets change only the comparator values (via the archived A2 population denominators), not any status text; status was verified identical across presets.
- Choosing per-phase playable contingents still needs explicitly labelled `GAMEPLAY_ASSUMPTION` parameters, which this run did not choose.

## Tests actually executed (local checkout, Python 3.13)
`python3 scripts/validate_research.py` OK; `python3 scripts/test_phase_ledger.py` OK; all 15 `run:` steps of `.github/workflows/alpha-tests.yml` executed locally, 15/15 pass. GitHub Actions results for the pushed SHA are recorded below once observed.

## Next precise step
Per the research/construction rotation (recent runs were mostly construction), the next run should take Package D (third-order primary-source research). Package A (BESIEGE in the main engine) stays the next construction package; it can now use this ledger's phase membership for scenario setup.

## GitHub Actions results (observed)
- `781d157` (ledger commit): **Validate research files — success** (run 46212539402); **Alpha campaign regression — failure** (run 46212539416) at the new step only. Cause: CI uses Python 3.11, the session 3.13; builtin `sum()` on floats changed in Python 3.12 (compensated summation), so the recomputed totals' last digits differed and the `--check` staleness gate correctly failed. Reproduced locally with `python3.11`.
- Fix (same run): reconciliation sums use `math.fsum` (correctly rounded on every version). `test_phase_ledger.py` and `phase_ledger.py --check` pass under Python 3.11, 3.12 and 3.13 locally; the committed CSVs were unchanged by the fix. CI result for the fix commit is in that commit's checks and in the next run's preflight.
- Lesson recorded in `docs/SCHEDULER.md`: run tests under CI's Python version (3.11) before pushing.
