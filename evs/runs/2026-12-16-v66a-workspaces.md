# EVS v66a — map-centred workspaces (2026-12-16)

Owner-approved foundational usability restructure, following the v65a playtest. This is a presentation release, not a new strategic rules release.

## Navigation

- Persistent desktop map plus adjustable workspace panel. The panel can be expanded to occupy the main area or hidden to expose the map. On smaller viewports the panes stack rather than squeezing the forms.
- Map, Military, Diplomacy, Economy & logistics, Battles and Management are genuine workspace buttons, not scroll anchors. Each provides its relevant inspector, orders, negotiation, focused register, battle desk or complete records.
- The Military and Economy focused registers display existing army and settlement stocks, production, remaining movement/recruitment and other metrics in responsive cards. Card actions open the existing order form with the relevant target. The full Management register tables, filters, journal, battle records and checkpoints remain available.
- The map inspector exposes the same information with actionable numbers first; technical roster and hex provenance are in expandable sections. The selected map object remains visible in context while editing other kinds of orders.
- One shared preview tray persists outside all workspaces. Existing engine preview rules still apply: no implicit order execution, no implicit month advance, export only committed campaign, cancel or commit explicitly. The month preview opens the existing projected month report in Management.
- Existing strategic order, diplomacy, battle, import/export, and checkpoint functionality is retained. The Alerts view links to current conditions and diplomatic advisory reviews. All six existing map modes are available independently of workspace.

## Invariants

The generated engine modules, five reference data bundles, map model, strategic orders and battle desk are byte-identical to the v65a release source. The runtime display version changes to v66a but the canonical opening module and genesis geography remain v64a. No movement rule, terrain, controller, claims, edge restrictions, physical roster, save schema, or historical-evidence adjudication changed. No CI or main-branch changes. The release package rebuilds the existing file-only browser distribution.

## Acceptance scope

The developer's focused v65a form/roll tests and v66a workspace harness exercise the actual campaign engine through a mocked DOM/canvas, including the real opening, all workspace navigation, map and panel visibility, width control, contextual actions, army/settlement register cards, march preview, cross-workspace preview locking and commit/cancel, month preview, and JSON export/import. Source/package verification details are in the release verification JSON. No real browser rendering, responsive visual inspection at actual desktop sizes, independent native Node suite, or OS security acceptance is certified. The user’s personal desktop and browser were not accessed for this release. Actual referee playtesting is still required.

## Remaining polish

Reachability overlays, automatic route planning on destination clicks, map hover tooltips, customizable army names, full diplomacy probability/relationship views, deeper battle workflow design and campaign balancing are deferred. The first manual acceptance pass should exercise map selection and panel resizing, card actions, cross-workspace preview cancellation/commit, and month review, including narrower window sizes. Keep exported portable JSON backups when upgrading (browser-local checkpoints may be origin/folder-specific).
