# EVS v79a - consolidation step 8: real-browser player acceptance

## Scope and release
Source commit 052847dceb9a8b77fc592be9b60297552b8f136c. The offline archive contains 27 entries (26 source resources plus manifest), 2,853,665 bytes, SHA-256 3aae53d9089081bafb41b57b72cddc956c859d94f2fd6047f5fe3b1a12e2b43e; Git blob f9452b20515c5c20da4b7dfbdd2092d0035aaa69. All 26 packaged source blobs were independently verified against the repository. No changes to historical inputs, map, physical campaign/tactical rules, resource rates, permissions, roster data, or save schema. No strategic faction AI or automation milestone 3 added.

The user's local file URL was blocked by the in-app browser security policy. Instead, this acceptance uses **isolated headless Chromium CI**, serving the extracted archive over a private localhost HTTP test server, with requests outside that server blocked. It drives actual visible UI controls and normal file import/export, not an injected engine workspace. Synthetic fixtures are generated offline via existing conserved engine APIs; the historical opening and archived mature coalition are existing campaign data. Desktop file:// behavior, other browsers, and personal enjoyment are not directly tested.

## Changes
- Correct visible EVS version.
- Preview size: Standard 120 orders/pass (unchanged default) or explicit Large 1,000. Three bounded passes remain; either choice preserves preview/commit/cancel and stops at actual contact.
- Partial-batch instructions explain that the month has not been paid and another preview is required.
- Show calculation status and disable controls before running the synchronous planner; this is acknowledgement, not a nonblocking worker.
- Explicit accessible labels for battle controls; collapse new-battle preparation form after reservation so the active desk is easier to reach.

## Actual browser results
**PASS:** Real Chromium smoke CI 50185625824 job 154769496795 (Chrome 159.0.8154.58) completed all 28 checks, zero uncaught exceptions. The game source is exactly the same as the packaged commit; only the harness confirmation handler changed. Earlier CI 50185131022 verified the 25 core checks and the matched-budget run, before the optional tabletop check encountered an omitted dialog handler in the harness. The final run also generated, retained and exported source-priced SBG and WotR rosters using actual visible controls. External tabletop gameplay remains outside the browser. The core checks include opening the historical 31-army, 72-settlement, 31,128-hex map; assigning an actual historical army its own objective; preserving exact troops and roster; creating a lawful synthetic network, constructing the depot, delivering real freight; two paid months with zero ration deficits; attack, contact interruption and battle desk handoff; actual Lost Battles reservation and 20 board zones, one player command then AI to terminal state (47 journaled tactical commands total); import/resume during battle; one-time settlement; byte-exact closure/new page/import re-export; explicit retreat and pause followed by another paid month (zero deficits and conserved food stock 783,000). Unreported committed physical fates remain explicitly unassessed (2,500 personnel in the disposable encounter); no casualties invented. Native battle is not a claim of full manual tactical play by a human.

## Mature campaign benchmark (real player UI, same Chromium runner, identical turn-102 fixture)
Recorded step-7 explicit crew retask used in both cases. Each configuration completed an actual paid month to turn 103, with 96 world army groups; all rations paid, rules/roster unchanged and food ledger reconciled.

| Preview size | Approvals | Total preview-to-render (s) | Longest single preview (s) | Physical orders | Final food stock |
|---|---:|---:|---:|---:|---:|
| 120 | 8 | 26.021 | 5.631 | 2,635 | 49,816,061 |
| 1000 | 2 | 12.623 | 9.322 | 2,557 | 49,794,778 |

Large reduces approvals by 75% and observed total preview time by 51.5%. These timings measure click-to-preview-render, not full human turn-taking, and are single paired runs. Different bounded order sequence changes realized production as previously documented in step 7; no missing food. This is a one-month UI benchmark, not a second five-month or 59-month deployment simulation. Separate step-7 full coalition acceptance remains authoritative. Cold and warm import times 16.875s and 1.134s respectively (not a budget effect). Other runners observed approximately 13–17s longest Large previews, so default stays Standard. A future cooperative/worker planner would be needed for continuous responsiveness during large forecasts.

Regression CI 50185131024: 51 scripts passed, 0 failed; canonical source bundle parity. No new physical-engine stress run needed because game-rule sources are unchanged.

## Short independent player playtest
Import EVS-v79a-step8-synthetic-playtest.json (disposable synthetic fixture, not the historical opening). In Referee mode, Campaign command: search hex 0,1, select Eregion - elves, Concentrate with radius 0, and Preview objective & supply plan. Leave the 200-person other formation available for depot building. Commit, inspect Economy & logistics > Supply network, then preview/commit two months. Watch the depot, actual freight, movement and food; export the save. For battle, re-import the untouched fixture; search 1,0, command Eregion - elves, Attack radius 0, preview and commit; advance/commit to trigger hostile contact. Reserve part of each army (e.g. 1,000 elves and 1,500 orcs) in LB, play a turn or select Both AI sides; assess fates explicitly, post only a finalized settlement, then choose a legal retreat/occupation. Pause the attack before retreat if you do not want it to reengage. For historical play, start New campaign and select a legal objective on the actual map; the fixture is not a historical deployment.

## Evidence
Screenshots and player-generated JSON exports are available from CI artifacts. Source test: evs/benchmarks/playtest_step8_browser.cjs. Development-only browser driver installed on CI; offline player has no added dependencies.

Step 8 accepted and complete, subject to the documented desktop and enjoyment limitations. Standard regression: [CI 50185131024](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/50185131024). Matched actual-browser budget: [CI 50185131022 / job 154767795375](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/50185131022/job/154767795375). Full passing browser smoke: [CI 50185625824 / job 154769496795](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/50185625824/job/154769496795). Machine-readable summary: evs/benchmarks/v79a-step8-browser-results.json. Formal M0-M6 unchanged. This finishes consolidation steps 1-8, not the entire wider project or automation milestone 3.
