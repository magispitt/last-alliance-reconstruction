# EVS v58a — Step 11 strategic gameplay (2026-12-12)

Owner requests Step 11 of the installation-free browser roadmap. Implement graphical strategic orders against the existing v55b/v56a engine; do not add a second simulation. No canonical engine, source roster, rules, geography or save schema changes.

## Delivered

- March: choose a real army and target by map or coordinates, calculate engine route, show full and affordable prefix, choose number of hexes, show actual march/halt and consumption. Explicit transport evidence for hardware. No automatic change before commit.
- Recruitment and organization: local reserve activation, form, emergency garrison, split, merge, transfer and disband; physical lot selectors with exact quantities and capacity/stock inputs.
- Logistics: local loading/unloading, freight with existing path/range restrictions, forward depots and explicitly evidenced external draft animals.
- Warfare: retreat, occupy, siege, lift siege, surrender and capture, explicit status/captive adjudication and recovery/cancel plans.
- Basic diplomacy: existing hostile/neutral/allied relationships and separate transit/supply permissions, explicit evidence. Step 12 adds the richer rules and faction motivations.
- Cancel active battle reservation; battle creation, tactical play and posting results remain Step 13. Initial placement/seal forms available only during setup; existing month preview/commit retained.

The editor supports 26 live order types (including cancel-battle), two setup-only types and separate end-month. Uses existing EVS.order/C.order/S.apply exclusively, with owned choices and engine authorization, no direct writes to roster or map. A full candidate workspace is built before commit; preview summary includes exact lot quantities, relevant changes and contacts. Cancel discards candidate; export during preview exports the committed workspace. Invalid orders display validation errors. No automatic casualty or population assumptions. Form defaults, colour and UI labels are discretionary presentation choices.

## Verification

Read candidate files from GitHub and ran the updated existing map harness in V8 with actual engine/data and browser-shaped DOM/Canvas stubs. 91 assertions passed: 42 prior map and save tests plus 49 new order checks. All 26 live forms rendered with fields or informative empty state. Nine distinct orders executed with genuine engine validation and journal commits: recruit (10 local existing personnel), form (10 into a new army), march (one permitted adjacent hex), basic relation, split, merge, load, unload, permission. Checked preview export preserves previous authoritative save, cancellation preserves relation, invalid route refuses preview and faction control excludes foreign armies. First recruit fixture selected a one-person lot and was correctly rejected; adjusted test to select a lot with at least ten. Other live forms and setup-only forms not individually committed in tests. 3,512 stub fill calls are code-path evidence, not measured browser rendering performance. No native Node/browser parity or full older rules rerun. Real browser launch, DOM/visual review, pointer/download and performance remain outstanding; actual browser bytes unavailable in environment. No real-world or live campaign orders, no CI, no main/frozen changes. Next Step 12 richer neutral diplomacy and Step 13 tactical GUI.

## Files

`evs/browser/strategic_orders.js` order forms, route planning, previews; `strategic_ui.js` shared immutable preview lifecycle; `map_view.js` route overlay; `index.html`, `strategic.css` controls; `verify_map.cjs` extended harness. Browser launch unchanged: extract branch ZIP, open index.html. See [browser guide](../browser/README.md) and [evidence](../reference/v58a_orders_verification.json).
