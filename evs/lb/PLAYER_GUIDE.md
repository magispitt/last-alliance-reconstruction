# Playing the EVS campaign — v55b

This is a shared-screen/manual campaign player, not a strategy AI. You can operate both sides yourself or share the keyboard with a friend. The EVS scenario starts in March S.A. 1693 using the conserved roster and provisional geography/mobilisation/supply. The separate demo is artificial. See the [release report](../runs/2026-12-12-v55b-evs-opening-alpha.md) for assumptions and verification limits.

## Launch

From a local checkout of the research branch:
```sh
git switch research/evs-v43-composition
git pull
node evs/lb/play_campaign.cjs --evs
```
Requires Node.js 18+; no npm install. Use numbers shown in menus. Enter accepts a displayed default, n/p changes page, /text filters a list, ! cancels. Errors leave authoritative state unchanged. Read the preview and confirm before committing orders.

For a reproducible pristine strategic opening save, run `node evs/lb/evs_opening_v55a.cjs EVS-1693-opening.json`; alternatively save the player workspace from the menu. Inspect the opening overview, faction map and regional armies before committing moves. Most assets are inactive regional reserves; recruit and muster explicitly, plan freight and supply. Delayed Númenórean relief becomes recruitable in March S.A. 1700 and requires sponsor supplies.

## Your first march (optional artificial tutorial)
Run `node evs/lb/play_campaign.cjs --demo` for this example only.
1. Overview: find elves at 0,0 and orcs at 3,0.
2. Switch faction to Lindon or remain Referee. Map: select a center hex and radius. Each hex shows terrain, faction control code, coordinate, settlement (S) and army (A).
3. Issue order → march → elves → destination 3,0. Review route cost and affordable prefix; choose how many hexes to march. Confirm. The army stops at the defended fort.
4. Return to Referee for joint actions. A hostile contact must be resolved or disengaged before month end unless a siege is active.

## Managing armies
Use Inspect roster for exact lots and profile/quality/role, status, source identity and location. Issue order provides formation, local reserve recruitment, split/merge, transfer, depot, loading and unloading, freight, march/retreat, occupy, siege, capture, custody, recovery, and month advancement. Select only existing lots. Recruit from inactive local stocks, then transfer to a co-located army. Mounts/crew are distinct assets. Food and capacity are conserved; march preview gives cost, and end-month preview gives each group's supply outcome. All historical readiness and logistics defaults are provisional, see v53a report.

## Fight a tabletop battle
Switch to Referee, Prepare battle → Guided battle, choose contact hex, two armies and SBG or WotR. Choose quantities of actual ready ordinary/specialist lots; for special packages choose principal, existing matching crew/companions and explicit evidence. Confirm current paired mounts/crew when required. No new models appear. Reserve actual assets.
Battle desk → Pack tabletop roster: select scope, principal component, source profile, model/company count and exact physical members. Add mounts or crew where required. Finish with remaining components as residuals. Confirm the roster. Points are retained reference values; check tabletop legality yourself. Export roster if desired. Fight the tabletop game manually.
Record tabletop outcome: choose field possession and status, removal counts, then assess each physical member. Removals alone are not deaths. Unreported personnel/creatures/hardware remain unassessed and unavailable. Assess reserves, adjudicate any secondary scopes, finalize and post settlement. Specify actual local custody for prisoners/captured hardware, or unknown. Posting returns the fates to the original armies exactly once. Retreat, capture and occupation are separate strategic orders.

## Fight Lost Battles
Guided LB requires enough people for the minimum native formation weight at chosen scale M. Choose ordinary lots, M and rounding. Default counters start undeployed; manual placement is optional. If too small, use SBG/WotR. Complex LB specials, generals, terrain or secondary handoffs use advanced request editor/import. Do not invent a new counter just to make a force eligible.
Battle desk → Play/resume LB: choose human/AI control for either side or both; choose a dice seed. Guided tactical menu shows board, commands and status. Begin turn, activate units, choose mode/actions, resolve pending attack and answer combat prompts, finish. Hint is optional, not executed. Auto runs AI actions until a human decision/turn; both AIs can resolve an entire game. Return to campaign to retain unfinished transcript. Resume with chosen control/seed; all past actual dice/decisions replay. After terminal battle, Record LB outcome, choose manual only or explicitly approve a provisional casualty estimate. Special assets, mounts and residuals require explicit assessment. Finalize and post as for tabletop.

## Advanced request editor
Prepare battle → Advanced structured request editor. Select system/hex/id. Nested menus edit fields/lists, add templates, select local stock identity, counter/general target, ordinary membership IDs, faction or assignment ID; compound embedded-link keys can be assembled from assignment/stock selections. For LB fill reservation commitments and scale, Generate ordinary LB counters, then edit configuration and explicit specialRequest/options according to v50a/v51a source schemas. Templates are starters, not assumed legal allocations. The existing engine validates request and the next screen maps components to actual local groups and requires current package muster. Advanced request file import remains supported. Existing battle_cli, tactical_cli and strategic_cli are retained for expert workflows. See their tests and prior reports for schemas.

## Save and resume
Save → a new filename, e.g. campaign-001.json. A workspace includes current strategic campaign, selected faction and active battle drafts (including source-packed rosters, adjudication and LB transcripts). Resume later:
```sh
node evs/lb/play_campaign.cjs --resume campaign-001.json
```
Load also works inside the menu; replay verifies consistency. Use a fresh save filename each time. Journal shows prior orders. No automatic saves or network multiplayer; for shared play, use one authoritative save. Do not manually edit the save.
