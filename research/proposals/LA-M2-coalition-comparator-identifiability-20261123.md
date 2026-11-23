# M2 coalition comparison: conditional references, not armies at Dagorlad (2026-11-23)

## Provenance and method

Directly read `deliverables/02_faction_armies_CONDITIONAL.csv` (39 faction-preset rows, 13 factions × 3 presets). Its `source_path` points to `archive/stages/step_00/outputs/39_Faction_D_Operational_Evidence_and_Comparators.csv`; independently opened that archived CSV and checked the header and initial records. The archived table distinguishes `field_muster_A2_reference`, `roman90_A2_not_deployment`, `roman365_A2_population_scaled_derived`, and `deployable_or_attending_troops` (UNKNOWN). The imported deliverable likewise leaves `troops_actually_at_Dagorlad` empty in every row.

For each preset p, alignment a and comparator c, calculate `T[p,a,c] = SUM(value[p,f,c] for factions f with alignment a)`. Summation is a **conditional accounting operation**, not an assertion that the factions can combine their entire forces, supply them simultaneously, or field them at a particular battle. No inter-faction coordination, transport, battle attendance, casualties or temporal mobilization factor has been inserted. The field-muster and Roman columns are **different comparison conventions**, not independent contingents to add together.

See `deliverables/02_coalition_comparison_CONDITIONAL_20261123.csv` for all nine alignment-preset rows with six decimal places. Display rounding below is for readability only.

| Preset | Alignment | Population reference | Field muster reference | Roman 90d comparator | Roman 365d comparator |
|---|---|---:|---:|---:|---:|
| Minimal | Good | 4,047,777 | 24,870 | 24,870 | 22,079 |
| Minimal | Evil | 1,257,553 | 13,943 | 8,785 | 6,859 |
| Minimal | Independent | 2,316,429 | 17,082 | 14,717 | 12,635 |
| Central | Good | 6,341,690 | 38,964 | 38,964 | 34,591 |
| Central | Evil | 2,371,104 | 29,095 | 17,041 | 12,933 |
| Central | Independent | 2,316,429 | 17,082 | 14,717 | 12,635 |
| Maximal | Good | 6,612,074 | 40,625 | 40,625 | 36,066 |
| Maximal | Evil | 3,218,374 | 40,548 | 23,310 | 17,555 |
| Maximal | Independent | 2,316,429 | 17,082 | 14,717 | 12,635 |

## Consequences and objections

* In the Maximal preset the field-muster references are almost equal (Good 40,625.030 versus Evil 40,547.906; Good/Evil ratio approximately 1.002). The *same preset* yields Good/Evil ratio approximately 1.743 under Roman 90d and 2.055 under Roman 365d. Thus an apparent balance of the two coalitions is **comparator-dependent**; none is a reconstructed battle ratio.
* Independent is a political category, not a third automatically united army. Its repeated values across presets reflect the current model's unchanged Independent entry; they do not prove that its territory or recruitment is historically invariant.
* The `field_muster_reference_NOT_DEPLOYED` values for Khand and Rhûn embed unresolved Step4A/Step4D institutional and land-use transfers. A summed coalition comparator inherits those objections. The Umma institutional-area ratio is not a total-cultivation measurement, so do not promote these sums to military observations.
* At S.A. 3429, 3434 (Dagorlad) and 3441 (end of siege), actual deployed numbers remain UNKNOWN. The archived `status3429`, `status3434`, `status3441` fields are qualitative; this table does not invent a numerical temporal distribution.
* The CSV's numerical decimal precision is inherited computational precision, **not historical confidence**. There is no evidence-supported point estimate for campaign attendance or combined logistics.

## Checks actually executed

In GitHub connector JavaScript, parsed the complete committed 39-row CSV and asserted: 39 records; 39 unique preset/faction pairs; exactly 13 records per preset; finite numerical values in all four summed columns; and all 39 Dagorlad deployment cells blank. All five assertions returned true. Calculated the nine sums directly from those rows, then created the derived CSV through GitHub's contents API. This is **not** a Python regression-suite execution, nor a full independent rederivation of the Step4D historical assumptions.

Separately checked GitHub Actions through the repository's Actions runs endpoint: `Alpha campaign regression` run [45278290150](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/45278290150) for commit `ed5d4c56` concluded **success**, as did research validation run [45278289844](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/45278289844). The alpha run's test job also reported success. This verifies CI execution of the committed workflow at that SHA; it does not prove integration of the nine-sector standalone model into the JSON engine.

## Next acceptance test

Build a 21-phase, 39-faction-preserving **conditional** phase ledger by joining the archived phase source without filling UNKNOWN troop attendance; add a reproducible join validation and cross-check totals against the frozen Step4D data. Then resume the 74-sector adjacency/source ledger and integrated BESIEGE scenario. Do not modify Step3Q or Step4D without review.
