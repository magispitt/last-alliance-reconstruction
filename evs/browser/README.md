# EVS browser strategic and tactical interface — v60a

Steps 9–13 implemented at functional alpha; Steps 14–15 remain.

## Open without installation

Download the research-branch ZIP from GitHub, extract it completely, and double-click `evs/browser/index.html`. Keep its CSS and JavaScript files beside it. No Node, Git, internet, server or package installation is needed at runtime. Click **New campaign** to create the March S.A. 1693 opening, or import a previous v55b/v56a workspace/strategic save. Export before closing. No autosave yet.

- Terrain: source-screen terrain classes.
- Political: current territorial control (not verified historical borders); a yellow outline denotes control changed since opening.
- Diplomatic: actual allied/hostile/neutral status from the reference faction, plus unassigned and own territory. Friendly/unfriendly colours distinguish goodwill among politically neutral factions; actual war/alliance takes precedence.
- Military: army markers sized by ready personnel. Marker counts denote stacks.
- Economic: settlement squares sized by monthly production (abstract food units).
- Logistics: supply stock/capacity and recorded deficits, actual roads, blocked edges and recorded freight flow only.

Drag/pan and scroll/zoom; use plus/minus, Fit and Focus buttons or keyboard arrows and +/-/Home with canvas focused. Search by site name, army ID, faction or axial coordinates (e.g. Ost-in-Edhil, army-home-06, Mordor or 76,19). Clicking a marker or hex shows underlying campaign details; linked locations in the inspector can also be selected. Overview returns to world totals and faction list. Main anchors are labelled at broad zoom where space permits; labels are based on existing scenario home sites.

Select a controlled faction, or Referee for all factions. While controlling a faction the diplomatic reference follows that faction; in Referee choose any reference independently. Preview next month from Referee, examine projected alerts/details, then commit or cancel. Export always saves the committed workspace, not a preview. File import replays/validates before replacing the current workspace. The Strategic orders panel below the map exposes the existing strategic engine's order types. Select an army or site and click Use inspected location / army, then choose an order. For marching, select a destination hex on the map or enter its axial coordinates, calculate the route, choose affordable steps and preview. Gold highlights selected steps; dashed lines show the rest of the route. For recruitment and transfers choose explicit quantities of actual physical lots; for sensitive adjudications provide evidence. Inspect the preview summary and map before Commit preview or Cancel. Switch to Referee for joint orders. Battle creation and settlement are available in the Battle desk below diplomacy. The existing basic relation and permission actions remain available for explicit referee adjudication, including a declaration of war after refused access. Native terminal player remains available separately.

## Diplomacy and neutral nations

Switch to **Referee**, then open the Diplomacy and neutral nations panel below Strategic orders. Choose the proposer and recipient (or inspect a faction and use it as recipient). Read their provisional national interests and fears, actual political relationship, goodwill, and retained opening sites. The proposer and recipient are still separate playable factions.

Choose a proposal: trade, military passage, supply access, limited assistance, non-aggression, defensive pact, alliance, intervention against a named enemy, tribute, vassalage or truce. If the response is obvious, select a direct referee outcome and give the rationale. Otherwise roll two D6 (or enter physical dice), select up to three relevant modifiers, and preview. Goodwill (−2 to +2), proposal difficulty, circumstances and coercion contribute to the roll. Results: ≤2 outraged refusal; 3–5 refusal; 6–8 counteroffer; 9–11 agreement; ≥12 enthusiastic agreement. Coercion adds leverage but damages goodwill. Commit refusals as well as successes; another proposal of the same type to the same recipient requires an explicitly changed circumstance. The referee, not an automated AI, determines whether that change is material.

Write precise terms and select participation level (0 none through 5 full commitment). If accepting a counteroffer, record the limited terms and tick acceptance. An accepted passage or supply agreement sets the corresponding directional permission; an alliance changes political relationship to allied; intervention makes the recipient hostile to the named opponent without automatically allying it with the proposer; a truce/non-aggression ends bilateral hostility if the engine permits it. An agreement cannot bypass active battle/siege safeguards. Existing allied movement and supply rights are unchanged. Neutral supply access now allows manually ordered local load/unload and freight when the engine's ordinary route, ownership, capacity, siege and contact checks permit them (use Referee for joint transfers). Automatic monthly draws still require an allied depot. Trade, aid, tribute, defensive obligations, submission, limited participation and other terms are recorded commitments: carry them out through actual strategic orders and adjudication, not invented or automatically transferred stocks. A vassal or tributary is not an automatic transfer of control. Explicit incident decisions change goodwill; end/breach agreements to revoke corresponding rights, with a breach costing goodwill. A review date prompts review, not silent expiry. The journal and agreement register are saved and replayed with the campaign.

Review alerts flag neutral borders, shortages, sieges, changed site control, settled battles, delayed release, conflicting agreements, defence obligations and annual reviews. These are optional decision prompts, not compulsory monthly rolls or simulated autonomous decisions. Use the shared preview/commit/cancel controls, or the local diplomatic preview buttons. Good can favour voluntary protection, trade and fair treatment; Evil can choose bargains, coercion or war. No alignment forces a particular outcome. Objectives and personality text are discretionary scenario guidance, not canonical assertions. The strategic map and faction inspector continue to display actual relationships separately from goodwill.

Source terrain and borders are provisional (v42 archive unavailable), not certified Second Age cartography. Unresolved terrain is shown as such. Rivers and other missing geographic features are not inferred. Supply/economic values are engine scenario abstractions, not monetary amounts. No raw third-party materials added.

## Developer workflow

The engine code and data are canonical under ../lb and ../reference. Rebuild only generated engine/data resources after changing those sources:
```sh
node evs/browser/build_browser.cjs
node evs/browser/build_browser.cjs --check
node evs/browser/verify_browser.cjs --full
node evs/browser/verify_map.cjs
node evs/lb/diplomacy_tests.cjs
```
The model/view code is maintained directly (map_model.js, map_view.js, strategic_ui.js, strategic.css). The map model reads the authoritative workspace; it creates presentation indices, never its own simulation. The canvas uses a flat-top axial coordinate projection, viewport culling, batched fills and animation-frame scheduling. The map harness uses a browser-shaped DOM/canvas stub and real opening/save data. It is not a graphics benchmark. The test fixture's synthetic changed-control copy is not a valid live order.

For an actual browser verification, open verify.html for the engine suite, and check index.html: launch, six mode switches, fit, drag, zoom, find Eregion/Mordor/76,19, select site and army, change faction/referee, cancel and commit a month preview, export, reopen and import. Check at desktop and narrow viewport, no network, no JS errors, and reasonable pan/zoom performance. Optional developer-only `browser_smoke.py` uses an installed Python Playwright/Chromium environment to automate part of that test; it is not required for playing.

v59a diplomacy core, model, event and strategic form tests passed in V8, but actual browser rendering, file I/O, performance and native Node parity remain unverified in the development environment; no browser access to full repo bytes. See [v59a report](../runs/2026-12-12-v59a-neutral-diplomacy.md), [v58a report](../runs/2026-12-12-v58a-strategic-orders.md), [v57a report](../runs/2026-12-12-v57a-strategic-map.md) and [v56a report](../runs/2026-12-12-v56a-browser-engine.md).

## Battle desk (v60a)

Use **Referee**. March into a hostile contact, then open **Battle desk → Prepare battle at a hostile contact**. Select hex (or use the inspected map hex), the system, both armies and exact quantities of ready physical lots. For mounted troops or special packages supply actual muster evidence. For ordinary LB, choose scale and rounding; optionally generate a placement form and set native zones/facing before previewing the reservation. Advanced JSON package and source request fields expose the existing special/adapted LB and multi-army schemas, with a local component assignment helper. The shared strategic preview is immutable until **Commit preview**.

Choose the reserved battle and scope. For SBG/WotR select a source profile and enter the exact physical members and item count, add validated lines to the plan, preview totals, then keep the roster. Manual/unpriced recipes require explicit evidence. Export the roster and fight externally. Return to the battle desk to record field possession, removal counts and explicit physical fates (including residuals); unreported members remain unassessed. WotR company prices are base-only, not certified legal army values.

For LB the board has 20 zones. Choose human/AI controllers, seed or physical combat dice. Prepare begin, toggle eligible counters or reserve unit selections, add activation actions, preview and execute. Resolve pending attacks, move commanders and finish turns; advanced native options can be edited in the command JSON. Hint suggests a command without executing it. AI batch runs until a human turn or terminal battle, with human decision prompts where necessary. Use valid JSON when prompted (quoted IDs; cancel aborts a command; yes/no prompts use OK/Cancel). Every successful command/batch retains its replayable transcript in the committed workspace. Export and import the normal campaign save to resume. The AI setting and seed are interface choices; actual decisions/dice are retained in the transcript.

After a terminal LB battle, explicitly assess members or opt into a documented provisional estimate. Record all secondary scopes and reserves, finalize, select local custody destinations for captured assets where known, and preview/post settlement once. Retreat, occupation and recovery remain separate strategic orders. Unassessed is not dead or ready. Export before closing; uncommitted form edits are not persistent. A draft can be cancelled before settlement. Do not use cancellation to reverse an adjudicated live outcome.

Developer: `node evs/browser/verify_battles.cjs` verifies the three-system browser-shaped contact workflow. The v60a test is synthetic geography using actual source stocks; no actual browser acceptance claim. See [v60a report](../runs/2026-12-15-v60a-browser-battles.md).
