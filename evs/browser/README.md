# EVS browser strategic interface — v58a

Steps 9–11 implemented; this is not yet the full graphical campaign.

## Open without installation

Download the research-branch ZIP from GitHub, extract it completely, and double-click `evs/browser/index.html`. Keep its CSS and JavaScript files beside it. No Node, Git, internet, server or package installation is needed at runtime. Click **New campaign** to create the March S.A. 1693 opening, or import a previous v55b/v56a workspace/strategic save. Export before closing. No autosave yet.

- Terrain: source-screen terrain classes.
- Political: current territorial control (not verified historical borders); a yellow outline denotes control changed since opening.
- Diplomatic: actual allied/hostile/neutral status from the reference faction, plus unassigned and own territory.
- Military: army markers sized by ready personnel. Marker counts denote stacks.
- Economic: settlement squares sized by monthly production (abstract food units).
- Logistics: supply stock/capacity and recorded deficits, actual roads, blocked edges and recorded freight flow only.

Drag/pan and scroll/zoom; use plus/minus, Fit and Focus buttons or keyboard arrows and +/-/Home with canvas focused. Search by site name, army ID, faction or axial coordinates (e.g. Ost-in-Edhil, army-home-06, Mordor or 76,19). Clicking a marker or hex shows underlying campaign details; linked locations in the inspector can also be selected. Overview returns to world totals and faction list. Main anchors are labelled at broad zoom where space permits; labels are based on existing scenario home sites.

Select a controlled faction, or Referee for all factions. While controlling a faction the diplomatic reference follows that faction; in Referee choose any reference independently. Preview next month from Referee, examine projected alerts/details, then commit or cancel. Export always saves the committed workspace, not a preview. File import replays/validates before replacing the current workspace. The Strategic orders panel below the map exposes the existing strategic engine's order types. Select an army or site and click Use inspected location / army, then choose an order. For marching, select a destination hex on the map or enter its axial coordinates, calculate the route, choose affordable steps and preview. Gold highlights selected steps; dashed lines show the rest of the route. For recruitment and transfers choose explicit quantities of actual physical lots; for sensitive adjudications provide evidence. Inspect the preview summary and map before Commit preview or Cancel. Switch to Referee for joint orders. Battle creation/settlement and the richer neutral diplomacy rules remain Steps 12–13. The existing basic relation and permission actions work now. Native terminal player remains available separately.

Source terrain and borders are provisional (v42 archive unavailable), not certified Second Age cartography. Unresolved terrain is shown as such. Rivers and other missing geographic features are not inferred. Supply/economic values are engine scenario abstractions, not monetary amounts. No raw third-party materials added.

## Developer workflow

The engine code and data are canonical under ../lb and ../reference. Rebuild only generated engine/data resources after changing those sources:
```sh
node evs/browser/build_browser.cjs
node evs/browser/build_browser.cjs --check
node evs/browser/verify_browser.cjs --full
node evs/browser/verify_map.cjs
```
The model/view code is maintained directly (map_model.js, map_view.js, strategic_ui.js, strategic.css). The map model reads the authoritative workspace; it creates presentation indices, never its own simulation. The canvas uses a flat-top axial coordinate projection, viewport culling, batched fills and animation-frame scheduling. The map harness uses a browser-shaped DOM/canvas stub and real opening/save data. It is not a graphics benchmark. The test fixture's synthetic changed-control copy is not a valid live order.

For an actual browser verification, open verify.html for the engine suite, and check index.html: launch, six mode switches, fit, drag, zoom, find Eregion/Mordor/76,19, select site and army, change faction/referee, cancel and commit a month preview, export, reopen and import. Check at desktop and narrow viewport, no network, no JS errors, and reasonable pan/zoom performance. Optional developer-only `browser_smoke.py` uses an installed Python Playwright/Chromium environment to automate part of that test; it is not required for playing.

v58a model, event and strategic form tests passed in V8, but actual browser rendering, file I/O, performance and native Node parity remain unverified in the development environment; no browser access to full repo bytes. See [v58a report](../runs/2026-12-12-v58a-strategic-orders.md), [v57a report](../runs/2026-12-12-v57a-strategic-map.md) and [v56a report](../runs/2026-12-12-v56a-browser-engine.md).
