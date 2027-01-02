# EVS v76a — Claude consolidation and campaign controls (2026-12-17)

Objective: direct historically plausible armies to strategic objectives, have the engine handle movement and logistics, fight resulting contacts at LB/WotR/SBG, and record outcomes in the persistent campaign.

## Consolidated changes
- Integrate overlapping Claude branches 40732bfbe63b57cb0e4505d323300f96eac0c5b1 and aad2536343f506b1f17f0ad6de5c2d6c7d1be3f3 onto verified v75a acceptance commit d54d9c156ea8274d34038aba0bb64203ac9fa555. Preserve accepted historical data and v75a deployment/sustainment checkpoints.
- Right-click march, click-to-route, remaining movement, faction-sorted choices, quick order option and 30-step in-session Undo. Preview-first is default; wrong/stale route cannot activate a march. Undo does not let another faction undo an unrelated faction's order.
- Supply and battle markers, shortage alerts, geography display-name repairs and draw optimization. Shared depot stock is labelled as shared, projected rations use the actual eligibility rules, and failed forecasts are unknown, not green. Neutral supply-only rights allow explicit load, not automatic allied local draw.
- Explicit referee preview/commit for playtest transit or declaring war, including in quick mode; no inferred transport evidence. Hostile contact opens battle workspace after commit. Cancel leaves committed save unchanged.
- Automatic source-priced roster suggestions, role validation and residuals, printable scaled tabletop roster. No conversion of scaled tabletop losses into campaign losses is implied.
- Report-scoped graph/index reuse, CLI/browser source parity, private trusted immutable roster journal entries. External entries, even frozen arrays/shallow-frozen events, are copied and recursively frozen before sharing. Strategic changed rosters are private outputs. Original caller is not frozen or aliased.
- One-command tests and GitHub Actions workflow; exclude the argument-requiring Step 9 tool from default test discovery and retain separate reproducible acceptance instructions.

## Verification
Static JS parse; regenerated canonical engine bundles byte-equal. Mocked DOM/Canvas: 44 marching/control/Undo assertions (including right-click cancellation/default preview), 37 battle assertions (actual source-priced SBG/WotR proposals and settlement), 63 command/logistics UI assertions. Eleven focused journal isolation, actual month advancement, resource validation and exact save replay assertions. All completed locally in the available isolated JS execution context; this is not a real browser interaction or a rerun of the full 150,423-person deployment. Full npm test on GitHub is configured for independent regression verification; CI status may be pending. No accepted historical data, resource production, movement or freight capacities changed; no automation milestone 3.

## Remaining consolidation/efficiency roadmap
1. Claude feature consolidation & UI safeguards — complete.
2. Journal fix, regression suite, one-command CI — implemented; full CI subject to GitHub run result.
3. Profile and optimize checkpoint loading, safely validate journal prefixes.
4. Batched atomic resource transactions, affected-edge capacity checks and complete reconciliation.
5. Supply-network route caching and coordinated departure schedules.
6. Simplify player-facing automatic concentration, stop at contacts, show blockers/ETA.
7. Repeat full-coalition acceptance including 5 actual paid months; compare timings, arrivals, stock and complete roster conservation against v75a.
8. Player playtest and refreshed offline release. Then review automation milestone 3.
The subsequent design/engineering items are not implemented in v76a. User's desired primary loop takes priority over feature expansion.
