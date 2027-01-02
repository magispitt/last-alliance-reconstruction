# EVS v57a — Step 10 strategic map and interface (2026-12-12)

## Scope

Owner requests Step 10 of the 15-step browser roadmap. Implement the map/inspection layer over the v56a engine; do not introduce another simulation. Step 9 remains implemented with isolated V8 verification, not actual browser verification. This release changes the browser UI only, not source inventories, tactical rules, strategic rules, or save schema.

## Delivered

The existing offline index.html now has a responsive strategic workspace, campaign date and faction/referee selector, six map modes, Canvas hex map, map controls, legend, search/inspection and alerts. All actual 20,679 hexes are indexed in their existing axial coordinates (flat-top layout); map culls off-screen cells and batches fill paths, with requestAnimationFrame redraw. Zoom about cursor, drag, keyboard pan, zoom buttons, fit, selected-location focus, clickable markers/cells, linked inspection and search. Broad-view geographic labels are anchored to actual home sites; overlapping broad labels are suppressed.

| Mode | Data |
|---|---|
| Terrain | existing nine terrain classes, including unresolved |
| Political | current control; highlight ownership changed since opening |
| Diplomatic | actual bilateral relationship and chosen reference faction |
| Military | ready personnel scaled markers, source faction, stacked armies |
| Economic | abstract site production and stock, fort and recruitment details |
| Logistics | stock/capacity, actual shortages, existing roads, blocked edges and recorded freight flows |

Inspector shows map coordinate/terrain/control/opening control/evidence, adjacent hexes, nearby sites and armies, actual ready and aboard personnel/creatures/hardware, movement and demand, precise physical lots, site stock/production/recruitment/fort, faction totals, relationships and explicit permissions. Alerts link to contact, active siege, deficits and release dates. Existing month preview/cancel/commit and replay-validated import/export retained; preview never replaces committed save. Faction selection changes workspace actor via existing API; month advance is referee-only. The graphical order, diplomatic and battle workflows belong to later steps. No autosave or cloud storage.

Geography uses the v55b provisional terrain and control; v42 map/archive is still unavailable. No invented rivers, extra settlements, control polygons or historical boundaries. Site and army marker sizes, colors, labels, alert selection and layout are discretionary display choices, not changes to the source or engine.

## Executed verification

Read candidate files back from GitHub and executed them in V8 using the actual v56a engine and reference bundles. The map model and browser-shaped DOM/canvas event harness passed 42 assertions, including exhaustive axial roundtrip and center hit-test on all 20,679 hexes; 72 sites, 31 armies, 59 faction/independent-region IDs; 185,475 ready personnel; all 31 army daily demands equal engine calculation; existing alliances and explicit permission; changed-control overlay on a disposable presentation fixture; search; all six mode switch and legend actions; exact opening army 2337 ready personnel; faction/referee controls; preview/cancel/commit, committed-only export and validated import; invalid import retaining the current workspace; canvas click/focus and navigation. 1,296 mocked fill calls confirm renderer code paths executed, not pixel appearance or frame performance. April save was 10,104,329 JSON characters.

An early harness run caught a missing scope qualifier on map scale; fixed and verified. A test-only HTML ID regex initially skipped h2; fixed. No actual live campaign altered.

## Limitations and next gate

Real browser launch, responsive visual layout, actual Canvas drawing, pointer/device behavior, browser download/import and performance have not been independently run with full repository bytes. Container has Chromium but cannot resolve GitHub; connector V8 can execute the exact repo files but is not a real DOM. The included optional browser smoke script is supplied for actual verification later (not executed here). Native Node parity and entire previous regression also not rerun. The graphical strategic interface is implemented, with browser acceptance outstanding; do not claim the game is ready to play. Step 11: expose existing validated strategic orders graphically. No CI, main/frozen baseline or live order changes.

See [evidence](../reference/v57a_map_verification.json), [browser README](../browser/README.md), and prior [Step 9 report](2026-12-12-v56a-browser-engine.md).
