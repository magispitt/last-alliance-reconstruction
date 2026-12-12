# EVS browser engine — v56a

Step 9 engine port; not yet the full graphical game.

## Open without installation

Download the research-branch ZIP from GitHub, extract all files, and double-click `evs/browser/index.html`. Keep the JavaScript files beside it. No Node, Git, server, internet, or package installation at runtime. The preview can create the March S.A. 1693 campaign, preview/confirm/cancel a month and export/import JSON saves. Save before closing or replacing the session; no autosave in this preview. To check the actual browser, open `verify.html` beside it and run its disposable full integration check.

This preview is not the strategic map, tactical board or full GUI. Real browser launch/download behavior has not yet been verified by the developer; the packaged engine and existing game tests passed V8 browser-style execution. Full graphical gameplay is Steps 10–15. All geographic, logistical and historical caveats from v55b remain.

## Developer workflow

Canonical code is in ../lb and canonical references in ../reference. Never edit generated engine/data/verification .js files manually. When either changes, use:
```sh
node evs/browser/build_browser.cjs
node evs/browser/build_browser.cjs --check
node evs/browser/verify_browser.cjs --full
```
The parity script and actual-browser verification page are provided; not run on real Node/browser in this release environment. No npm dependencies or CI necessary. Browser UI calls EVS.open(), EVS.order(w, input), EVS.resume(textOrDocument), EVS.serialize(w). The order call returns a new authoritative workspace or throws; the UI must preview and explicitly commit. EVS.context() exposes the original modules and ledger/references for the next development phases; treat context as read-only. EVS.module("./module.cjs") provides access to existing battle/tactical APIs. Native data, save schemas and engine checks are unchanged; no second simulation or converted inventories.

For terminal players the old ../lb/PLAYER_GUIDE.md continues to apply. See [v56a release report](../runs/2026-12-12-v56a-browser-engine.md) for test evidence and limitations.
