# Last Alliance: ready-to-execute research and campaign work packages

This is the **short startup queue** for the hourly ChatGPT automation. It is a planning document, not an assertion that any work has been completed. Consult `AGENTS.md` and `docs/AUTOMATION_OPERATING_PLAN.md` for governing rules. Do not use this file to claim historical evidence without reopening sources.

## First ready work package — third-order sources (next run)
**Issue #1, S.A. 3429 Khand / Rhûn / Núrnen land-use problem.** The recent automated sessions concentrated on alpha code, so prioritize substantial evidence work before additional engine scaffolding.

- Inspect the original Robert McC. Adams/CDLI article underlying the Step4A4 Umma **127 km² recorded institutional lands / 2,000 km² province** ratio. Retrieve the paper itself where possible, identify its actual definitions, page/table and what it does **not** measure. Official source starting point: https://cdli.earth/articles/cdlj/2008-1 . Do not assume the figures describe all cultivated land. Cross-check against previous source documentation in the imported nested archive or `archive/stages/`.
- Find at least one *independently sourced* archaeological/historical comparison that measures BOTH cultivated/irrigated area and territorial denominator for an appropriate ancient/medieval analogue, distinguishing irrigation potential from actual cultivated hectares and year/region. Record source scope and limitations.
- Create a **substantive** `research/proposals/LA-R3-001-*.md` with the observed sources, comparative alternative hypotheses, exact equations and no arbitrary adopted land-use transfer. If evidence supports a numerical scenario, show explicit sensitivity for MO05, KH02, RH01, RH02 **as conditional, not accepted**.
- Test/check at least one numerical input against actual archived regional CSV and source units. Log what was truly executed. If access to relevant primary evidence is blocked, write why and move to issue #5 (fiscal/muster institutions) or the next work package instead of repeating the same failed search.
- After persisting a sourced result, **continue** into the next ready work package if time/tool budget permits.

## Second ready work package — mechanically verified game prototype
**Issues #3 and #4.** The alpha now has abstract Python strategy, scenario replay and configurable graph code, but it is not yet a 74-province playable Last Alliance scenario.

- Verify Python scripts *actually run* and regressions pass using an available execution environment; if execution unavailable, check GitHub Actions job statuses and honestly distinguish "configured" from "passed." Fix identified failures rather than creating another untested test file.
- Start a **route-evidence ledger** for the real 74 subregions with columns `from_id,to_id,mode,source_reference,evidence_grade,status,notes`. Only add sourced topology or explicitly marked provisional gameplay connections. Do not infer adjacency solely from route-hypothesis strings or use the fictional tutorial graph as historical geography.
- Implement an alpha scenario making use of one *sourced or explicitly provisional* connection and document what a playtester can actually do with it.

## Third ready work package — faction and campaign phase
**M2.** Integrate the already imported Step4D 39 faction and 21 phase records with source provenance. Deliver a field/coalition comparison that **explicitly distinguishes** unknown battle attendance from conditional mobilization, with a validation script or precise cross-check. Do not silently convert Roman-funded comparators into actual troops.

## Quality gates
- First new source observation(s), calculation or working campaign component **before** a lengthy report.
- One concrete artifact and its check; ideally then a second substantial artifact/analysis during the same run.
- No arbitrary numerical military or demography correction. Historical unknowns stay unknown; discretionary rules marked `GAMEPLAY_ASSUMPTION`.
- Leave concise links to actual commits and next specific task. Verify source links, do not invent source contents.
- Do **not** mark M0/M1/M3/M4 complete merely because files were added. Completion requires each roadmap's exit conditions.
- Do not add 24 PRs/day; reserve PRs for disputed changes to accepted historical numeric baselines.

## Running context as of the end of Nov 22, 2026
- Imported first-order 178 region-preset records across 74 sector IDs, 43/61/74 preset membership.
- Record cross-checks passed for initial province seed, but the original 74-region adjacency/terrain system is unresolved.
- Several abstract alpha tests and scenarios have been committed; GitHub Actions successful execution **not yet verified**.
- No new accepted historical army/population corrections since prior Step4D.
