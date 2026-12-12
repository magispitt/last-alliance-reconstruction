# EVS v56a — Step 9 browser-compatible engine (2026-12-12)

## Scope and decision

Owner requests an installation-free browser game, not a terminal. Browser roadmap: 9 engine port, 10 strategic map/interface, 11 strategic orders, 12 neutral diplomacy, 13 tactical and tabletop UI, 14 management/persistence UX, 15 integration/distribution. This release implements the Step 9 engine port and a deliberately minimal diagnostic browser shell. Do not call the shell the finished game. Actual Chrome/Edge/Firefox execution and independent native Node parity run remain unperformed in this environment; browser release verification must be closed before claiming the browser product is play-ready.

The previous v55b engine is retained verbatim: 18 runtime modules and eight existing reference files are embedded into static JS resources; two verification modules are separate. No source inventory, gameplay rule, geography, native tactical policy, terminal interface or old campaign save format changes. No new dependencies, CDN, HTTP fetch, filesystem, server or Node/Git are required at player runtime. Node is developer-only for deterministic regeneration/parity. A small classic-script module registry wraps existing CommonJS exports, caches modules and rejects non-local imports; require.main is null, so the existing guarded CLI entry points do not execute. The source files remain canonical. The bundled copies must be regenerated after changing them. No raw third-party books or v42 archive redistributed.

## Files and interface

- `evs/browser/index.html`: offline engine preview, new campaign, immutable next-month preview/confirm, cancel, explicit export and replay-validated import. Not a strategic map or full order UI.
- `runtime.js`: EVS.open(), EVS.resume(document), EVS.serialize(workspace), EVS.order(workspace,input), EVS.context() and EVS.module() for future frontends; EVS.runVerification() when verification.js is loaded.
- `engine-campaign.js`, `engine-tactical.js`, `data-ledger.js`, `data-geography.js`, `data-prices.js`: generated artifacts, loaded as local classic scripts (also compatible with static hosting).
- `build_browser.cjs`: deterministic generator; --check refuses stale outputs.
- `verify_browser.cjs`: independent native Node vs browser bundle in node:vm comparison; --full compares the full v55b integration result. Provided, not executed here.
- `verify.html`: actual-browser diagnostic runner; provided, not executed here.

## Executed verification

The committed candidate artifacts were read back from GitHub. All 20 module bodies (18 runtime + 2 diagnostics) and 8 reference inputs reproduced their generated resource contents exactly. Executed the exact bundle in an isolated V8 JavaScript environment with an explicit browser-style global and no Node require/process/Buffer/filesystem injected. 131 assertions passed across four runs:

| Suite | Checks |
| --- | ---: |
| Opening, immutable month preview, invalid actions, strategic and workspace save replay | 7 |
| Actual-opening nine-month, source-priced SBG/WotR, LB AI, conservation, capture and replay | 38 |
| Delayed relief through April 1700 | 4 |
| Existing adapted tactical source/AI/manual rules and exact journals (test-only CLI harness injected) | 73 |
| Existing combined WotR-to-LB player workspace / partial human tactical replay (test-only menu harness injected) | 9 |

Additionally compared six normalized result blocks against v55b_verification.json: opening, original route, all nine month records, all three battle outcomes, final food/control and delayed relief; every comparison matched. SBG/WotR used 1,213 price-reference rows; previous v55b record used manual recipes, and the comparable outcomes still match exactly. Opening: 20,679 hexes, 72 sites, 31 groups, 1,211 cohorts, 1,865 lots, 135 orders, 185,475 ready personnel and 26,830,644 initial abstract food. LB seeded native game: 35 actions, side 1 field loser. Long stationary branch: 85 months, 1,000 existing relief personnel supplied after March 1700; no inferred historical deployment. Workspace export at opening is about 10 MB. Same provisional geography/mobilisation/logistics limits as v55b.

The V8 checks establish browser-style runtime portability and deterministic continuity, not a real DOM, browser filesystem/download, browser performance or independent Node execution test. The separate runtime and UI are intentionally minimal; no real browser was available with the repository bytes (container network/transfer failed). No CI, no main/frozen baseline changes or live orders. Next: Step 10 strategic interface; close actual browser smoke and native parity before release. See [verification record](../reference/v56a_browser_verification.json) and [browser README](../browser/README.md).
