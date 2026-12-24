EVS v81a - Reserve expeditions

In Campaign command, select a faction even if it has no field army. Harad (Near and Far) commands both related factions. Choose Mobilise reserves & march (selected automatically for a dormant faction), a maximum ordinary-foot batch per site, and any traversable destination. The forecast lists exact recruit quantities, required starting rations, available stock/production, real freight, relay construction and projected arrival. Existing selected armies may also march. The full forecast must succeed before the metadata-only authorisation can be committed. Paid campaign advances gather food, recruit actual lots, form the new army and assign its finite march; no unapproved reserves, rights, production or food are created. Existing opening data is unchanged. The current Harad opening has zero monthly market and initial food at all three home sites, and no permitted donor, so forecasts explicitly hold. This is an unresolved economic-model assumption, not a historical claim that Harad had no food. Use a lower recruitment batch if storage is insufficient. Delayed release, capacity, ordinary-foot eligibility and ration protection remain enforced. The duration is a bounded simulation, not an exhaustive global optimality guarantee.

EVS v80a - Forecasted movement and supply construction

1. In Campaign command, choose the army, faction or coalition, and leave March to exact location selected. Click any traversable map hex and choose Use inspected map hex, or enter its q,r coordinates directly. Named shortcuts are optional.
2. Select the formations and choose Forecast arrival and food. The forecast runs actual legal supply, construction, freight, marching and paid month orders on a disposable copy. It reports the date, physical depots, shipment counts and remaining carried rations. It never advances your committed save.
3. A successful forecast opens the commit tray. Commit only authorizes the plan; Advance campaign and confirm subsequent monthly previews to execute it. A completed finite march frees the formations for their next assignment. Concentrate (sustained supply) still requires an approved network. Attack forecasts stop at first actual hostile contact.
4. A held or bounded forecast does not authorize movement. Review the precise blocker and revise the scope or destination. A finite journey is not a promise to sustain the army indefinitely after its arrival. No new rights, food, construction crews or capacity are invented. The bounded planner is not an exhaustive search for all possible supply routes; forecast limit: 12 months, 48 previews or 10 seconds checked between previews.

EVS v79a - Interactive preview size

Use Orders per step beside the campaign controls. Standard (120 orders per pass) stays the default. Large (1,000 orders per pass) reduces the number of confirmations for many standing formations, but each calculation may take longer and the tab can remain busy. The advance button shows Calculating preview before the bounded calculation; the planner still runs on the main thread. Changing the setting affects only the next preview; it does not alter rules, food, movement, permission or the save format. If a partial batch holds the calendar, commit it and preview again. Always resolve actual hostile contact before another month can advance.

# EVS v78a - Player-facing campaign objectives (consolidation step 6)

Campaign command now has a simple, preview-first objective composer for an individual army, faction or planning coalition. A complete legal network survey is automatically scheduled under explicit referee authorization; no incomplete network, fictitious builder, new diplomatic rights, increased capacity or altered historical roster is accepted. The existing construction, freight, commissioning, buffer, staggered-departure and ration protection planner executes the objective. The month control can run up to three bounded planner passes per preview; it stops immediately at the first actual hostile contact, and commit opens the existing battle desk. A pre-existing unresolved contact also blocks automatic advance. Advanced manual controls are retained. Movement-only ETA is explicitly conditional, particularly when infrastructure remains unfinished. Existing save schema and replay remain compatible; automated objectives use optional validated command metadata. A final attack leg may enter an explicitly hostile destination only with physically carried remaining-month food, using the existing validated march order; it cannot assume an enemy supply berth.

This update does not constitute a new full-coalition deployment acceptance or a real-browser interactive playtest; those are steps 7–8. See QUICK_START.txt for the condensed workflow and the v78a run report for evidence.

# EVS v77a - Campaign engine efficiency (consolidation steps 3-5)

Same campaign rules, reference data and save format as v76a. Verified journal prefixes are privately retained within the current session; imported saves are still reconstructed and checked. Freight chains apply atomically with the original per-edge and per-leg conservation/permission checks. Calculation-scoped network indexes and route caches reduce repeated search, and are discarded or invalidated when the physical/access state changes. The engine does not raise food production, transport ratings or army counts. See the v77a run report and benchmark workflow; step 6 (player-loop simplification) is not included.

# EVS v76a — Consolidated campaign play controls

Preview-first right-click marching, optional quick orders with bounded Undo, clear access and supply status, explicit referee approval for changes to war and transit, automatically proposed source-priced tabletop rosters and printable sheets. Existing laws, terrain, rates, historical data and v75a campaign acceptance remain unchanged. Includes the report cache and privately trusted immutable roster journal entries; external frozen inputs are copied before reuse. The printable table scale is an explicit gameplay parameter, not a campaign loss conversion. See QUICK_START.txt.

# EVS v75a — Commissioned alternative departure stops

A rated legal network may be traversable via more than one physical depot. If the first candidate is already booked by other formations, search further commissioned stops before holding. Nominal throughput, actual available food and explicit movement rights are still checked. Tested on the actual coalition turn-92 checkpoint; formerly blocked field columns advanced through physically real alternates, and the paid month preserved all forces and zero ration deficits.

# EVS v74a — Immutable strategic journal performance

Copies and recursively freezes historical events before safe sharing, appending to a fresh array per strategic order. Input snapshots remain unchanged, conservation/validation and exact journal replay remain authoritative. The full-coalition turn-78 comparison produced identical 633-order paid saves. No historical numbers, movement, food or freight rules changed.

# EVS v73a — Deployment accounting and ration priority

Preserves nominal production/edge/storage constraints while avoiding double-counted already-rated stationary demand and crediting only physically carried surplus toward pending berth buffers. Current-month ration-critical lines get first claim; dispatch still requires an actual safe ration projection and physical movement stops. Scenario-specific crew return orders use the existing lawful construction/reinforcement mechanisms. This is a tested incremental release, not certification of the full coalition acceptance gate.

# EVS v68a — Automated logistics milestone 2

Campaign command now supports recurring freight and an opt-in supply-network planner. See QUICK_START.txt and the released scope/test report. The original freight, carrying capacity, local production, permissions, depot construction and journal remain authoritative. Forward relays are constructed only where a real participating army is present in its own clear hex; planned regional staging considers supply capacity but does not guarantee optimal network flow. The planner is greedy and bounded per preview, not an omniscient globally optimal allocator. Large-coalition sustained concentration remains an outstanding acceptance test; see the v68a report. Save/import retains both operation plans and logistics settings/policies.

# EVS v67a — Campaign command milestone 1

The **Campaign command** workspace records persistent operations, customizable planning coalitions (not alliances), bulk faction/region participant selection, named recovered-map objectives, staging radii, route/arrival estimates, and monthly execution through the existing strategic journal. Orders are previewed and committed, never silently applied. The existing manual order desk is retained. Local eligible depot loads are optional; intelligent freight, shared throughput scheduling, and multi-month advancement are later milestones. See QUICK_START.txt. Old v66a saves remain importable.

# EVS browser campaign interface — v66a

Steps 9–14 functional alpha implemented. v64a makes all 659 formerly unresolved land hexes playable using their recovered terrain candidates and existing undisputed territorial affiliations. v63b's 49 offshore water corrections and contiguous Harad borders are preserved. No prior playable terrain, territorial claims, site locations, movement costs, or the 41 independently blocked edges changed. Actual-browser acceptance is not yet certified.

## v66a map-centred workspaces

v66a changes presentation and navigation only. The engine modules, data, opening roster, movement and diplomatic rules, 41 blocked edges, and v64a genesis revision are unchanged. Import an exported v64a or v65a campaign JSON; there is no need to restart because of this release.

Each panel now has one home (the separate Map, Military and Economy & logistics workspaces were folded in; see [WHERE_THINGS_MOVED.md](WHERE_THINGS_MOVED.md)):

| Workspace | Default view | Other views |
|---|---|---|
| Campaign | Armies, with a box for whatever needs you now | Details, Supply, Intelligence; manual Orders with Advanced on |
| Diplomacy | Negotiation and agreement register | None |
| Battles | Battle desk | Battle records |
| Management (Advanced) | Full campaign records: armies, settlements, roster, recovery, journal and checkpoints | None |

The same strategic map stays in place when switching desktop workspaces. Search above the map, inspect a location, and use its March, Recruit, Form army or supply actions. The panel-width slider changes the map/panel split; **Expand panel** temporarily hides the map for large records or battle grids, and **Hide panel** gives the map full width. Selecting a workspace restores the two-pane layout. Smaller displays stack the map and panel.

A **single shared preview tray** appears underneath the workspaces for strategic orders, diplomacy, battles, and month advancement. Switching workspaces does not commit, cancel, or change a pending preview. Review its consequences, then commit or cancel in the tray; other editors remain locked while a preview is pending. Month advancement opens Management's projected month review. Export still exports the currently committed campaign, even while a preview is visible.

Movement, recruitment and food indicators in the inspector are display-only summaries of existing values. Expand the roster or source-evidence disclosures for the detailed technical records. Full Management tables remain available. The Alerts button opens the existing current-condition alerts and links to the advisory diplomatic reviews.

## v65a improvements retained

The campaign engine, archived geography, opening roster and v64a genesis revision are unchanged. Existing v64a campaign saves can continue; older saves keep their existing geography. This is a UI update, not a new military or diplomatic rule set.

- Select an owned army or settlement and use its contextual actions (March, Recruit, Form army, Split, Load food, Occupy, Send freight). All other strategic orders remain grouped in their order menu. A short explanation appears when the order changes.
- Failed routes now distinguish same hex, absent map hex, impassable destination, denied passage, hostile contact, blocked edge and genuine terrain disconnection. For indirect obstructions a possible connected land path is analyzed; this is a diagnostic, not a guarantee that one agreement will open the destination.
- The optional rose overlay shows land whose controller denies the selected marching army's entry; it does **not** show movement range, every possible blocked edge, or food constraints. Inspect a tinted hex to identify the controller. The existing diplomatic access rules remain authoritative.
- Recruit and other physical-lot selectors now use the existing source formation names, pool IDs, troop codes, and specialist roles, with search and domain filtering. Hidden selections remain selected. The recruitment running total is checked against remaining capacity. The capacity-limited bulk button selects shown lots only, up to the available capacity.
- A diplomatic roll immediately shows the canonical outcome, total and every modifier. Counteroffer and agreement fields are shown only when relevant. Refusals still require a referee rationale and must be committed. Terms are not executed until a validated preview is committed. Record diplomacy remains referee-controlled.
- Orders, battles and diplomacy use the v66a shared preview tray. No preview is automatically committed.

All 41 inherited blocked edges are separately reviewed in the [edge audit](../runs/2026-12-16-v65a-blocked-edge-audit.md). The evidence does not establish crossing prohibitions for specific edges, so no edge was removed on speculation.

## Open without installation

Download `evs/releases/EVS-v66a-offline.zip` from the research branch, extract it completely, and double-click the extracted `index.html`. Keep its CSS and JavaScript files beside it. The full repository ZIP is an alternative (launch `evs/browser/index.html`). No Node, Git, internet, server or package installation is needed at runtime. Click **New campaign** to create the March S.A. 1693 opening, (the expanded geography may take some time to initialize). v64a and v65a saves continue unchanged; only older saves that lack the restored geography need a fresh campaign to use it. Export before closing. Optional local autosave and named checkpoints are available in Campaign management; keep portable JSON backups.

- Terrain: restored v42 terrain classes, including the eastern and southern extensions, desert, rivers and geographic labels.
- Political: recovered territorial affiliations at opening, including disputed claims. Local military camps do not redefine the archived territorial borders. A yellow outline denotes actual control changed since opening. Diplomatic mode uses actual controllers.
- Diplomatic: actual allied/hostile/neutral status from the reference faction, plus unassigned and own territory. Friendly/unfriendly colours distinguish goodwill among politically neutral factions; actual war/alliance takes precedence.
- Military: army markers sized by ready personnel. Marker counts denote stacks.
- Economic: settlement squares sized by monthly production (abstract food units).
- Logistics: supply stock/capacity and recorded deficits, actual roads, blocked edges and recorded freight flow only.

Drag/pan and scroll/zoom; use plus/minus, Fit and Focus buttons or keyboard arrows and +/-/Home with canvas focused. Search by site name, army ID, faction or axial coordinates (e.g. Ost-in-Edhil, army-home-06, Mordor or 76,19). Clicking a marker or hex shows underlying campaign details; linked locations in the inspector can also be selected. Overview returns to world totals and faction list. Major territorial regions and geographic anchors are labelled at broad zoom; minor features appear as you zoom in.

Select a controlled faction, or Referee for all factions. While controlling a faction relations are shown from that faction's side; in Referee they follow **Speaking for** on the Diplomacy tab. Continue (Referee) carries out the orders under way until something needs a decision; Undo takes the whole run back. Under Advanced it can be limited to one month or previewed first. Export always saves the committed workspace, not a preview. File import replays/validates before replacing the current workspace. The **Orders** view in each workspace exposes the existing strategic engine's order types. Select an army or site and click Use inspected location / army, then choose an order. For marching, select a destination hex on the map or enter its axial coordinates, calculate the route, choose affordable steps and preview. Gold highlights selected steps; dashed lines show the rest of the route. For recruitment and transfers choose explicit quantities of actual physical lots; for sensitive adjudications provide evidence. Inspect the preview summary and map before Confirm or Cancel. Switch to Referee for joint orders. Battle creation and settlement are available in the **Battles** workspace. The existing basic relation and permission actions remain available for explicit referee adjudication, including a declaration of war after refused access. Native terminal player remains available separately.

## Diplomacy and neutral nations

Switch to **Referee**, then open the **Diplomacy** workspace. Choose the proposer and recipient (or inspect a faction and use it as recipient). Read their provisional national interests and fears, actual political relationship, goodwill, and retained opening sites. The proposer and recipient are still separate playable factions.

Choose a proposal: passage, supplies, peace, alliance or join a war (v82e; only those that would change something between the two factions are offered). Older saves with trade, assistance, non-aggression, defensive pact, tribute or vassalage agreements still load, and list them as records. You can decide the answer yourself. Otherwise roll two D6 (or enter physical dice), select up to three relevant modifiers, and preview. Goodwill (−2 to +2), proposal difficulty, circumstances and coercion contribute to the roll. Results: ≤2 outraged refusal; 3–5 refusal; 6–8 counteroffer; 9–11 agreement; ≥12 enthusiastic agreement. Coercion adds leverage but damages goodwill. Commit refusals as well as successes; another proposal of the same type to the same recipient requires an explicitly changed circumstance. The referee, not an automated AI, determines whether that change is material.

Write precise terms and select participation level (0 none through 5 full commitment). If accepting a counteroffer, record the limited terms and tick acceptance. An accepted passage or supply agreement sets the corresponding directional permission; an alliance changes political relationship to allied; intervention makes the recipient hostile to the named opponent without automatically allying it with the proposer; a truce/non-aggression ends bilateral hostility if the engine permits it. An agreement cannot bypass active battle/siege safeguards. Existing allied movement and supply rights are unchanged. Neutral supply access now allows manually ordered local load/unload and freight when the engine's ordinary route, ownership, capacity, siege and contact checks permit them (use Referee for joint transfers). Automatic monthly draws still require an allied depot. Trade, aid, tribute, defensive obligations, submission, limited participation and other terms are recorded commitments: carry them out through actual strategic orders and adjudication, not invented or automatically transferred stocks. A vassal or tributary is not an automatic transfer of control. Explicit incident decisions change goodwill; end/breach agreements to revoke corresponding rights, with a breach costing goodwill. A review date prompts review, not silent expiry. The journal and agreement register are saved and replayed with the campaign.

Review alerts flag neutral borders, shortages, sieges, changed site control, settled battles, delayed release, conflicting agreements, defence obligations and annual reviews. These are optional decision prompts, not compulsory monthly rolls or simulated autonomous decisions. Use the shared preview/commit/cancel tray. Good can favour voluntary protection, trade and fair treatment; Evil can choose bargains, coercion or war. No alignment forces a particular outcome. Objectives and personality text are discretionary scenario guidance, not canonical assertions. The strategic map and faction inspector continue to display actual relationships separately from goodwill.

The original v42 geography is restored from the archived campaign. The 31,128-cell lattice, territorial claims and archived river lines are retained. There are now 26,053 passable land cells; the 659 formerly unresolved land cells have provisional terrain and opening control based on the existing undisputed claim. All 41 previously blocked adjacent-land edges remain in force pending a separate audit. Disputed ownership is visibly marked. Geography and source evidence remain provisional, not certified Second Age cartography. The approved R130 Harad division, later playable military factions and source locations are reconciled without inventing finer borders. Rivers are displayed, not a new movement-cost simulation; desert movement cost (4 MP) is provisional. Supply/economic values are engine scenario abstractions, not monetary amounts. No raw third-party materials added.

## Developer workflow

The engine code and data are canonical under ../lb and ../reference. Rebuild only generated engine/data resources after changing those sources:
```sh
node evs/browser/build_browser.cjs
node evs/browser/build_browser.cjs --check
node evs/browser/verify_browser.cjs --full
node evs/browser/verify_map.cjs
node evs/browser/verify_v64a.cjs --opening
node evs/browser/verify_v65a.cjs
node evs/browser/verify_v66a.cjs
node evs/lb/diplomacy_tests.cjs
```
The model/view code is maintained directly (map_model.js, map_view.js, strategic_ui.js, strategic.css). The map model reads the authoritative workspace; it creates presentation indices, never its own simulation. The canvas uses a flat-top axial coordinate projection, viewport culling, batched fills and animation-frame scheduling. The map harness uses a browser-shaped DOM/canvas stub and real opening/save data. It is not a graphics benchmark. The test fixture's synthetic changed-control copy is not a valid live order.

For an actual browser verification, open verify.html for the engine suite, and check index.html: launch, six mode switches, fit, drag, zoom, find Eregion/Mordor/76,19, select site and army, change faction/referee, cancel and commit a month preview, export, reopen and import. Check at desktop and narrow viewport, no network, no JS errors, and reasonable pan/zoom performance. Optional developer-only `browser_smoke.py` uses an installed Python Playwright/Chromium environment to automate part of that test; it is not required for playing.

v64a retains v62b’s static module architecture, with explicit build-time static module linking instead of a runtime CommonJS-style loader. Microsoft Defender detected runtime.js in v62a; the revised architecture is simpler to audit, but Microsoft malware classification and actual Windows acceptance are still unverified. Keep security protection enabled; do not restore or allow a quarantined download. Native Node and browser-shaped checks are not actual Windows browser rendering, security acceptance or performance benchmarks. See [v59a report](../runs/2026-12-12-v59a-neutral-diplomacy.md), [v58a report](../runs/2026-12-12-v58a-strategic-orders.md), [v57a report](../runs/2026-12-12-v57a-strategic-map.md) and [v56a report](../runs/2026-12-12-v56a-browser-engine.md).

## Battle desk (v60a; three-step guide v82f)

Since v82f the desk opens on three steps: who is fighting, which game, what happened (`battle_guide.js`). It reserves every ready soldier present, builds the table roster, records totals entered by the referee, settles once and moves the losing side back. The controls described below are unchanged and sit under **More options**. `report_text.js` writes the short reports in the tray; the engine's own text is behind **Full log**.

Use **Referee**. March into a hostile contact, then open **Battle desk → Prepare battle at a hostile contact**. Select hex (or use the inspected map hex), the system, both armies and exact quantities of ready physical lots. For mounted troops or special packages supply actual muster evidence. For ordinary LB, choose scale and rounding; optionally generate a placement form and set native zones/facing before previewing the reservation. Advanced JSON package and source request fields expose the existing special/adapted LB and multi-army schemas, with a local component assignment helper. The shared strategic preview is immutable until **Confirm**.

Choose the reserved battle and scope. For SBG/WotR select a source profile and enter the exact physical members and item count, add validated lines to the plan, preview totals, then keep the roster. Manual/unpriced recipes require explicit evidence. Export the roster and fight externally. Return to the battle desk to record field possession, removal counts and explicit physical fates (including residuals); unreported members remain unassessed. WotR company prices are base-only, not certified legal army values.

**Playing Lost Battles whole.** "Play it on the board" (`browser/lb_board.js`) opens the game full screen, against the computer or with both sides by hand, on the same rules core (`lb/native_*.cjs`) as everything else. `lb/battle_scenario.cjs` sets the scene from the campaign: hill, pass, wood, marsh, river, stream, shore and camps from the hex and its settlement; surprise from who knew of whom; fatigue when more than half a side's men are hungry; the side standing its ground defends and the other moves first. The same hex and month always give the same ground. These placements, the generals' grades, and heroes, trolls, beasts, mûmakil and engines as counters or attack bonuses are adaptations and gameplay parameters, not rules from the book and not sourced history. Named heroes who command are generals (two a side at most; peoples without named heroes have none); other heroes help one unit. A general killed on the board is dead in the campaign, except Sauron, who is only scattered. Weather starts dry and can be changed. Battering rams and specialists attached to other units take no part. `boardScale` in `campaign_play.js` picks how many men a counter stands for; a very uneven battle takes the largest scale that leaves the smaller side six counters, or three when the larger side would otherwise have more than 48.

The full battle desk also has the older manual board. For LB the board has 20 zones. Choose human/AI controllers, seed or physical combat dice. Prepare begin, toggle eligible counters or reserve unit selections, add activation actions, preview and execute. Resolve pending attacks, move commanders and finish turns; advanced native options can be edited in the command JSON. Hint suggests a command without executing it. AI batch runs until a human turn or terminal battle, with human decision prompts where necessary. Use valid JSON when prompted (quoted IDs; cancel aborts a command; yes/no prompts use OK/Cancel). Every successful command/batch retains its replayable transcript in the committed workspace. Export and import the normal campaign save to resume. The AI setting and seed are interface choices; actual decisions/dice are retained in the transcript.

Scattered (regrouping) and wounded troops, and wounded animals, return by themselves at a month's end: scattered after one full month, wounded after two, counting only months in which their army or garrison was fed. The month of the battle does not count, because the journal records battles by month. These times are gameplay parameters chosen for play, not sourced history. Management, Recovery & custody changes them or leaves recovery to manual orders. Each recovery is an ordinary journalled `schedule` order made and applied within the same month's end. Missing and damaged assets still need an explicit order.

Prisoners go home at the end of the first month in which their realm is no longer at war with whoever holds them (`homecoming` in `campaign_play.js`, journalled as one `repatriate` order). They come back scattered to their nearest safe settlement, preferring one with a month of food for them, and join an army of theirs standing there. A realm with no settlement gets them back at its nearest army; with neither, they stay prisoners until it has one. When a battle left custody open, they wait for peace with every realm on the other side. Horses, beasts and equipment are not returned. This is a gameplay rule, not sourced history.

An army caught by an enemy with nobody fit to fight falls back, but half of its people and animals are taken prisoner first, never more people than the enemy has fit soldiers there (order `overrun`, given by `settleEncounter`). The half is drawn from two cases of 1809; the limit is a gameplay choice. Sources: `runs/caught-unfit/README.md`.

After a terminal LB battle, explicitly assess members or opt into a documented provisional estimate. Record all secondary scopes and reserves, finalize, select local custody destinations for captured assets where known, and preview/post settlement once. Retreat, occupation and recovery remain separate strategic orders. Unassessed is not dead or ready. Export before closing; uncommitted form edits are not persistent. A draft can be cancelled before settlement. Do not use cancellation to reverse an adjudicated live outcome.

Developer: `node evs/browser/verify_battles.cjs` verifies the three-system browser-shaped contact workflow. The v60a test is synthetic geography using actual source stocks; no actual browser acceptance claim. See [v60a report](../runs/2026-12-15-v60a-browser-battles.md).

## Campaign management (v61a)

**War overview (`war_report.js`):** the campaign overview (Details with nothing selected) opens with one card for each war that has seen fighting. A war is every realm joined by hostile relations, split into two sides; if three realms each fight the other two, everyone stands alone. Soldiers lost are personnel killed, captured, missing or disabled since their realm went to war, under arms excludes people not called up and forces not yet released, and land is the change in settlement yield at the opening's figures. It reads the state and journal only and is not a score.

**Chronicle (`chronicle.js`):** the "Read the chronicle" button under the wars tells the campaign month by month, with Print and Save (a web page file) inside it. It uses only what the save records: wars, peace and alliances, the first march into an enemy's or ally's land, battles with the losses recorded that day, sieges, surrenders, captured settlements and prisoners coming home. A crowded month tells its weightiest events and counts the rest; a month with none of these is left out. It gives no motives, and passages, supplies and ordinary marches are not told.

**Endings (`ending.js`, owner 2026-12-23):** there are no goals or scores. At a month's end the game notices that the war between Sauron and the west has run its course: he is driven out (after fighting in Eriador, no army, town or marching order of his there for 24 months, or 60 while he has more soldiers under arms than he has lost), he prevails (Lindon and Eregion without a town for 6 months, Lindon's held by his side) or there is peace with every western people still in the fight for 6 months. Continue stops, and a sheet sets this war beside canon year by year, with battles, towns and heroes lost. Each ending is shown once, whichever side is played; play goes on, Undo takes it back, and Campaign > Details keeps a button to read it again. All of it is read from the journal, so older saves work; the save records only which endings were shown (`command.endings`). The month counts are gameplay parameters.

The **Management** workspace contains eight full registers. Overview shows the committed campaign, current decisions, food accounting and most recent upkeep deficits. During a month preview it also shows projected domain-specific readiness/status changes and food balances; those are **uncommitted** until you confirm. Army and settlement registers have map-inspection links and shortcuts to existing march/recruit forms. Factions displays current readiness, opening sites retained, and provisional referee objectives, not an automatic victory system. Filter and page the Roster by owner, physical domain, status and text. Recovery & custody shows original owners, current custodians, recovery plans and exact-lot shortcuts to existing orders. Battles retains original settled fates and links to unfinished battles; Journal shows the actual strategic order log. Filtered physical lots, battle records, original settlements and the journal are exportable JSON reports (not substitutes for a complete save).

**Autosave and local checkpoints (v82g):** the campaign saves itself in this browser (IndexedDB, which works for a page opened from a file in Chromium) half a second after each committed change, in one slot (`autosave.js`). Previews are never saved. The start screen offers the saved campaign back. Starting, importing or restoring another campaign, or opening a second tab, keeps the campaign that was in the slot as `previous campaign`. If the browser refuses storage, the header says so and Export save remains. Named checkpoints are extra copies: enter a name, save, list, restore or delete. Restore validates the whole campaign before replacing anything. Portable JSON export is still the backup, because clearing browser data deletes local copies.

Developer: `node evs/browser/verify_management.cjs` exercises the UI against an asynchronous IndexedDB protocol double, not actual browser persistence. See [v61a report](../runs/2026-12-15-v61a-campaign-management.md). The real-browser storage and full offline acceptance checks belong to Step 15.

## Release acceptance (v66a)
The portable ZIP contains only the player HTML, CSS, JavaScript bundles, guides and diagnostics. Its manifest records the exact input commit, resource sizes and CRC32 values. Reproduce from a checkout using `node evs/browser/package_release.cjs EVS-v66a-offline.zip <full-source-commit>`. For the exact shipped bytes, check out the source commit recorded in the ZIP manifest first.

Developer acceptance commands (from source checkout):
```sh
node evs/browser/build_browser.cjs --check
node evs/browser/verify_browser.cjs --full
node evs/browser/verify_map.cjs
node evs/browser/verify_v64a.cjs --opening
node evs/browser/verify_v65a.cjs
node evs/browser/verify_v66a.cjs
node evs/browser/verify_battles.cjs
node evs/browser/verify_management.cjs
python evs/browser/browser_smoke.py
```
The last command requires an installed Playwright/Chromium environment and is developer-only. It checks actual offline browser behavior, not historical accuracy. Also manually review visual readability and map navigation at desktop/narrow widths, real checkpoint persistence if available, and portable save import/export. No live campaign is modified by diagnostics. See the release report for executed evidence and what remains unverified.


## v69a — logistics automation (incremental)
Explicit foreign construction rights require supply and transit; sites remain host-owned and create no food. Logistics can survey regional capacity networks, approve real builder assignments, and activate recurring freight after all physical relays exist. Leave eligible construction detachments unassigned before surveying. The global ration hold covers all armies and garrisons by default. Full-coalition concentration remains unverified; see the v69a run report.


## v70a — Infrastructure-first deployment
When automated logistics is enabled, fixed-region Assembly, Defence and regional Attack operations hold before marching until an approved operation-specific network is physically built, its fixed freight policies have demonstrated full monthly deliveries, sources/shared edges remain legally viable, and assigned whole-army staging berths have real food buffers. Exact hostile assaults, withdrawals, mobile reinforcement, construction projects, manual orders and auto-load-disabled operations are not gated. Logistics settings permit the referee to explicitly disable the new gate (older saves without the field default to protected mode when logistics is enabled). Legacy unlinked supply networks remain valid but do not clear an operation. Survey and approve a complete operation network; reserve real builders. A commissioning pass may be committed separately. Cancel / resurvey if membership changes or permissions/capacity fail. Only existing commissioned endpoints are eligible for forward marching; unsupported groups hold. Actual recurring freight and food conservation remain authoritative. Full coalition arrival is still a separate acceptance test.

The survey also plans monthly legal marching stops from each actual army base, in addition to freight relay endpoints. Deployment readiness verifies a complete chain of reachable physical depots (terrain/roads and a full month's movement); forward stops must have physically carried or pre-positioned rations for the month and the following month. No provisional production is counted as food carried on that leg.


## v71a — logistics coordination
Four settings are on by default when logistics is enabled: authorized builder recovery, monthly departure waves, minimum ration allocation and automatic corridor repair. Repair reorders and redistributes incomplete stops among the same approved project batch (legacy unlinked projects within one owner), never unrelated armies. Wave reservations are recorded after actual depot arrival and count shared physical stop capacity for the current month. The all-force forecast funds immediate garrison and army ration deficits before discretionary recurring freight; equal-priority competing donors receive proportional first-pass shares and unused capacity is retried. Automatic replanning preserves assigned army berths, uses only existing rights and previously approved builder parties, trials a complete new survey before replacing the old authorization, and re-commissions deliveries. It does not override a manually paused/removed policy; incomplete or unchanged alternatives are held and explained. No food/transport rules altered. These conservative heuristics do not promise a globally optimal distribution or full coalition arrival.


## v72a — shared corridor deployment stress improvements
When a nearest-first staging survey conflicts with existing approved freight reservations, the planner tries alternative legal whole-army berths inside the same objective radius and checks the exact demands again against existing production and edge capacities. Commissioning requires actual cumulative freight equal to each line’s monthly target, rated recurring capacity and real staging buffers; cumulative proof is not a claim of simultaneous sustained delivery. Current rations can use approved fixed routes before opportunistic freight. Surveyed but uncommissioned armies remain provisioned for actual upkeep without filling discretionary travel stock every month. Construction parties use already-carried food when sufficient. Unchanged internally frozen map, roster and permission validation can be reused; changed or imported data is validated. Full coalition sustainment is an outstanding acceptance gate, not certified by a survey.

A full receiving depot can block a demonstration shipment; physical ration buffers plus verified rated legal lanes allow supported formations to depart, with the remaining unproved lines explicitly listed in readiness. Unsupplied formations are held individually. Construction advances must lie within legal freight range of the preceding depot even when the builder carries food, and can detour around supply-ineligible territory. Full campaign acceptance still requires actual sustained feeding after all forces arrive.
