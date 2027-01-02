# M3 / M4 independent re-gate — 2026-12-20 (PR #38)

**Audited merged research head:** `3a6c7bca186b4fc29114f75ab3f5c4bff6bfa6bd` (PR #38, parent gate `45ffda5`). **M3 BLOCKED; M4 BLOCKED.** PR #38 repaired the original observed scenarios, but the requested stronger tests found remaining issues. No engine, UI, opening, policy, price table, or ROADMAP change; this directory is append-only evidence. WotR remains first edition per the owner's 2026-12-19 choice (ROADMAP P14). M2 is outside this audit.

## Commands and measured counts

Run from `evs/`. Full suite completed first; the original probes were then run unchanged. The corrected copy changes only the null-unsafe B4 assertion message and relocates its imports before running the original 18 checks; its independent additional checks are recorded separately.

| Command / evidence | PASS | FAIL | NOT TESTED |
|---|---:|---:|---:|
| `EVS_TEST_JOBS=4 node run_tests.cjs` ([log](full-suite.log)) | 70 | 0 | — |
| `node runs/m3-m4-gate/m3.cjs` ([results](original-m3-results.json)) | 15 | 0 | 0 |
| `node runs/m3-m4-gate/m4.cjs` ([results](original-m4-results.json)) | 17 | 1 | 0 |
| `node runs/m3-m4-gate/m4-extra.cjs` ([results](original-m4-extra-results.json)) | 3 | 0 | 0 |
| `node runs/m3-m4-gate/regate-2026-12-20-pr38/m4-corrected.cjs`, original cases ([results](m4-results.json)) | 18 | 0 | 0 |
| `node runs/m3-m4-gate/regate-2026-12-20-pr38/m3-adversarial.cjs` ([results](m3-adversarial-results.json)) | 9 | 6 | 0 |
| Corrected M4 script, independent additional cases ([results](m4-adversarial-results.json)) | 9 | 4 | 0 |
| `node runs/m3-m4-gate/regate-2026-12-20-pr38/b6-guided.cjs` ([results](b6-guided-results.json)) | 2 | 0 | 0 |
| `node runs/m3-m4-gate/regate-2026-12-20-pr38/battle-edge.cjs` ([results](battle-edge-results.json)) | 0 | 2 | 0 |

Unchanged M4 failed only because its diagnostic unconditionally read `b.request.manifest` when `b.request === null` — a correct engine hold. The amended diagnostic reads `b.request?.manifest?.components ?? []`. This is a test bug, not a campaign failure; all 18 original M4 checks pass after correcting it. Original logs/results are preserved; full suite skips its separately configured stress tools as listed in the log.

Counting each original check once (corrected M4), plus all new probes, and assigning the three cross-gate R6 checks to M3: **M3 25 PASS / 8 FAIL; M4 31 PASS / 4 FAIL** (56 pass, 12 failed assertions, 0 not tested across the two gates, not counting full suite again). R6 affects battle reservations as well. Multiple failures may share one root cause; these are counts of checks, not counts of unique bugs. Nothing here uses a new gameplay setting. The tests use the train-enabled P02F v2 opening or small, explicitly journalled source-ledger diagnostic fixtures and replay the successful transitions.

## M3: individual fix verdicts

| Fix | Result | Independent evidence |
|---|---|---|
| R1 journal integrity | **FAIL** | Changed die, total, gain, level, calendar order, report level and deletion of a report-producing roll all refused. Three further tampers accepted (below). |
| R2 age on shared cursor | **PASS** | Day 8 report age 0; at cursor 10 checked all 11 reports against cursor minus report day, all nonnegative; byte-identical replay. |
| R3 split watch | **PASS for tested cases** | Original in-place split earned no extra roll. Tiny open-terrain child moved from 1,0 to 2,0, returned on day 5, merged before 7-day refresh; exactly 2 rolls, 48 personnel conserved, replay. Merge **calendar** bug treated separately under R4. |
| R4 shared elapsed clock | **FAIL** | P02F v2 three previously idle/slow Eregion formations: clocks 11, 11, 15 for departures on days 8, 8, 13 respectively, costs 3, 3, 2; two further explicit calendar freezes 13 and 18, reconstructed timeline matches, no month payment until end; clocks then cleared, conservation/replay pass. Merge loses clock. |
| R5 earlier sighting/contact tie | **FAIL** | Original day-8-before-day-16 contact test passes; same-day natural tie and late contact clock fail. |
| R6 recorded ruling | **FAIL** | Ambush + WotR override drives brief after replay. Natural pitched contact overridden to meeting engagement correctly holds with both sides restricted. Two ambiguous rearguard overrides do not hold. |

### M3 defects for Claude (minimal reproductions)

1. **R1: incomplete journal/report validation** — `lb/reconnaissance.cjs:36–54`, runtime import calls `R.validate`. In `m3-adversarial.cjs`, start `P.run(west(),{maxMonths:1})`, serialize untouched workspace and alter only recon:
   - Delete day-0 unsuccessful Central Anduin frontier Men / `p02b-home-25-001` die (roll 1, gain 0). Import accepts missing row.
   - Eregion's real day-8 report on `p02b-home-05-001` estimates around `68,29` within six hexes of `74,23`. Replace `where` with `{hex:"133,14"}` and size with `"forged"`, leaving abs/level intact. Import accepts forged actionable intel.
   - Delete that report entirely, leaving its successful journal row. Import accepts. This can erase awareness and change later first-sighting stops.
   The current checks only validate existing reports against the latest successful roll's abs/level, do not prove completeness, do not bind location/size to roll history, and skip report-level checks at the 5,000-row retention threshold. Preserve old saves explicitly; for new journal history, validate complete checked-day/episode coverage and report identity/content against authoritative replayed history (or journalled report facts + verified checkpoints), including bounded retention and migration. Do not recalculate old reports based on today's roster. The threshold observation is code review, not a separate executed test.
2. **R4: merger discards elapsed calendar clock** — `lb/strategic_campaign.cjs:311–315` and `lb/reconnaissance.cjs:84–94`. Tiny fixture; split B into 8-person child, move child out from 1,0 at depart 8 and back from 2,0; its clock is 12 and marchDays 4. Merge child into idle parent. Parent clock is undefined, marchDays 4, though movement cannot lawfully resume before day 12. Carry forward max of both elapsed clocks (and preserve their march-day ration accounting) and align the reconstructed timeline. Existing same-hex split watch passes.
3. **R5a: contact/sighting tie not committed** — `browser/campaign_play.js:114–120, 133–137`. Tiny forest variant 9, standing attack A into hex 1,0. Natural successful first sight and contact both occur on day 3; `P.run` returns contact but its committed workspace has no recon cursor, while `P.encounter` computes successful rolls only in a temporary recon view. Commit the month cursor and rolls through contact day even when contact has event-display priority. Preserve earlier-sighting precedence; don't pay month or move beyond tie.
4. **R5b: post-freeze contact dated by march-days rather than elapsed calendar** — `browser/campaign_play.js:178–186`. Tiny forest variant 2, set genuine recon cursor 8 via `R.month`, then standing direct attack. Group clock is 11 (3 march-days); `P.encounter` labels encounter day 3, not 11. Use shared cursor / arrival clocks for encounter dating, awareness age, record, brief, and subsequent retreat chronology.
5. **R6: special class override can erase its own restrictions** — `browser/campaign_play.js:231–277`. Natural mutual-aware offensive/offensive contact (tiny variant 2), record override to rearguard action or rearguard envelopment with reason and SBG. With no evasive side or no unaware side, respectively, `restricted=[]` and request reserves all 96 people without designations. Require explicit referee identification of the class's restricted side if matrix stances/awareness cannot identify it; until that and actual troop designation exist, no automatic request. A normal meeting-engagement override already does hold properly. Two failed probes demonstrate this common bug.

### M3 regression checks (all PASS)

Approved ranges 2/4/6/8 and all boundaries, mounted majority/scout/screen/own-ground/concealment/small-target modifiers; directional deterministic d6 and reports; original first stop day 8, no month payment, no reroll on unchanged replay; hold, evade and intercept real movement; exact 27 matrix cells (see [cell evidence](original-matrix-contact-cells.json)); No battle real retreat, ration debit, contact cleared and journal replay; normal explicit class/system override.

## M4: individual fix verdicts

| Fix | Result | Independent evidence |
|---|---|---|
| B1 points fit | **PASS** | SBG target 1: smallest table 11 pts, `targetFits:false`, overage 10, HTML says cannot fit. Target 1,500: actual 1,064 and 1,463, true. WotR first-edition 625/1,500 at shared 1:6; no pricing change. |
| B2 after battle | **PASS** | Actual P02F v2 settlement, both sides still there, run returns decision without any state change; `afterBattle` real retreat loser to 73,24, pauses its assigned order and debits rations; winner's assigned march to 73,25 continues and month 1 pays, replay and conserved. |
| B3 neutral / three-way | **FAIL** | Neutral no longer hides contact or joins sides; duplicate bystander row. More importantly, hostile third party still allows actual automatic reservation without ruling. |
| B4 restricted participants | **FAIL** | Four natural classes all hold absent designation; designated cases reserve 16 (8+8) for meeting/skirmish and 56 (48+8) for either rearguard, leaving other troops ready. Separate 8-person vanguards reserve exactly 16, two 40-person main bodies remain ready. Wrong-side picks refused. Exact *lot* selection and ambiguous override restrictions still fail. |
| B5 garrison | **PASS** | Fortified siege includes 24 ready unformed site defenders and 8 inactive tagged reserves listed separately; after ruling pitched battle, reserves only 88 personnel of field formations, site package unchanged. Formed garrison handled or blocked for duplicate source. |
| B6 guided muster | **PASS** | Actual `battle_ui.js` handlers via DOM-shaped (not graphical browser) harness: unchecked confirmation refuses; checked creates preview with one reservation, 14,461 personnel, 781 creatures, no hardware, actual muster statement, no live mutation, exact replay. Separate synthetic real-source Khand chariot/crew/draught and cavalry package: absent evidence rejected; cavalry confirmation alone cannot replace current package muster; explicit evidence reserves 1 chariot, 8 paired mounts and 2 draught animals. No actual faction procurement or price change. |

### M4 defects for Claude

6. **B3a: neutral appears twice** — `browser/campaign_play.js:249–254`. Tiny variant 2 with a neutral Dunlending formation physically present at 1,0 via permission, then Eregion/Mordor contact. Nonparticipant rows contain `0-third` twice (range scan and explicit neutral append). Deduplicate; neutral never fights. Presentation flaw, not a conservation breach.
7. **B3b: unresolved third party does not actually hold request** — `browser/campaign_play.js:178–192, 231–277`. Same three-army fixture: make neutral hostile to both Eregion and Mordor after all arrive. `P.encounter` correctly says unresolved (B-army hostile to both). Yet `P.brief(...,{system:"SBG"})` produces request for 0-third and a-army, omitting b-army. `battle-edge.cjs` actually calls `C.battleOrder` with that automatic request and reserves 96 people; byte-exact replay and conservation succeed, but the wrong participants were chosen with no ruling. Require an explicit referee ruling identifying the sides and exclusion of the third before generating guided request. Don't confuse the advanced explicit request (which may be used deliberately by a referee) with automatic selection. This is a blocker, not merely a warning.
8. **B4: explicit lot IDs lost on reservation** — `lb/campaign_player.cjs:89–125` and `lb/unified_roster.cjs:128–148`. `battle-edge.cjs`: tiny variant 1, split 8 from A then merge in the same hex before contact, producing two ready lots from identical source cohort. March A into contact, specify 4 personnel from the second lot (origin order-9) and 4 from B using `P.brief(...,{picks})`. Request validates, but `C.battleOrder` debits 4 from A's earlier unselected lot (origin order-2). Total conserved, designation not preserved. Carry exact lot allocations into a canonical reservation request and validate at commit/replay, including aggregate overdraw and legal pairings. Preserve old source-only requests and saves. If identical ready lots are intentionally interchangeable, that would require a change to the owner's requested exact lot-selection semantics; do not assume it.

Cross-gate R6 above also blocks guided battle setup where rearguard override roles are undefined. No additional gameplay numeric parameters required.

### M4 regression checks (all PASS)

Physical 1,200+1,200 local brief on P02F v2 with uncommitted one-hex reinforcement, LB 3,000 per side and allocation scaling, SBG and WotR source-priced packets, below-minimum LB refusal, same troop source in two armies on one side safely held, cancellation restores ready lots/food/military totals, exact one-time quick result (7/11 dead, 5 wounded, 3 captured, 1,186 regrouping; duplicate settlement refused), real explicit retreat and scheduled recovery with captives conserved, allied third party joins correct side, siege association, stood-down reserve package excluded, supply-train line severed and carried stock pays isolated army demand. Full mixed cavalry reservation, exact replay and conservation confirmed in original extra and actual UI-handler probes.

**Gate recommendation:** do not certify M3 or M4 yet. M3 blockers concern integrity of discovery and actual shared calendar; M4 blockers concern incorrect automatic participants and exact lot selection. Fix these in Claude's lane, rerun this directory's checks along with originals and full suite. No new owner numerical decisions, no WotR edition question, no alteration of M1 or M2. No graphical browser test claimed: B6 used the actual browser UI source in a DOM-shaped event harness. All test scenarios are disposable; no campaign state changes committed.
