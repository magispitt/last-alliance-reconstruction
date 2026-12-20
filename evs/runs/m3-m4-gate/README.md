# M3 / M4 independent gates

## 2026-12-20 — initial integrated audit (blocked)

**M3 (P09–P12): BLOCKED. M4 (P13–P15): BLOCKED.** Both have substantial working implementation, but neither satisfies its acceptance gate. M1 stays passed. M2 acceptance remains Claude's separate lane; no remeasurement of the 162 lines/120 POIs or multi-depot recall in this audit. No changes to the engine/UI, historical sources, economic data, opening, or campaign rules.

Pulled research branch head `5314389c41d51b3f8a038090a0d903ea96a39db2` (PR #37, train-aware planning; tree `c1ef7b3317285ae816ece7f5e6115e3c0f70a852`) before running. This includes PRs #21–#28 as applicable, #35, #36 and M1 audit #43b5f11. P09 design and exact matrix are unchanged; the dated P09 source/design notes predate the owner's approval, while the implemented P09-v1 policy is owner-approved per PRs #21–#24. No approval inferred for additional rules.

### Actual executed commands

From `evs/`; see [raw logs](audit-2026-12-20/) and exact JSON outputs linked below. These are independent runs, not counts copied from Claude. Full suite excludes six explicit superseded/stress-only scripts listed in the runner log.

| Command | Outcome |
|---|---|
| `EVS_TEST_JOBS=4 node run_tests.cjs` | 69 passed, 0 failed, six explicit skips |
| `node browser/verify_p10_spotting.cjs` | 8 passed |
| `node browser/verify_p11_interception.cjs` | 7 passed |
| `node browser/verify_p12_encounters.cjs` | 9 passed |
| `node browser/verify_p13_brief.cjs` | 9 passed |
| `node lb/tabletop_packet_tests.cjs` | 11 passed (P14) |
| `node lb/battle_result_tests.cjs` | 5 passed (P15) |
| `node browser/verify_battles.cjs` | 49 checks passed, 70 native actions; mocked DOM harness, not real-browser performance |
| `node browser/verify_p10_construction.cjs` | 3 passed |
| `node runs/m3-m4-gate/m3.cjs` | **9 PASS / 6 FAIL** |
| `node runs/m3-m4-gate/m4.cjs` | **13 PASS / 5 FAIL** |
| `node runs/m3-m4-gate/m4-extra.cjs` | **2 PASS / 1 FAIL** |

Independent executable probes deliberately exit nonzero on failures. There are 24 passing and 12 failing independent checks, not 24 new entries in the full regression suite. [M3 results](audit-2026-12-20/m3-results.json), [M4 results](audit-2026-12-20/m4-results.json), [mixed-force/garrison results](audit-2026-12-20/m4-extra-results.json), [27-cell actual-contact results](audit-2026-12-20/matrix-contact-cells.json). Commands reproducible with common browser-bundle loader; reruns write fresh result JSON beside the scripts, while the original results and logs are archived in the dated directory. The test authors made intermediate fixture corrections (select enough physically compatible heavy infantry for LB; exclude scarce command rows from ordinary SBG pricing using the real role validator; supply muster evidence in the explicit advanced path; actual standing target under authorized passage). Final results are from the corrected fixtures; intermediate test-fixture mistakes are not counted as engine defects.

Most independent probes use the real P02F v2 opening, with the owner-approved 100 km / 10% per 100 km train order applied exactly as new browser campaigns do. Explicit test-only relations/permissions, real splits, marches, dispositions, troop picks and battle drafts; no altered world positions, free production, fabricated lots, or substitute rules. The small `tiny()` scenario uses true ledger cohorts and real placement, recruit, formation, seal, march, siege, settlement, and train orders as applicable for rare dice/controlled edge cases. Its quantities, assumptions and depot sizes are disposable test inputs only, not proposed campaign parameters. The seed differs by fixture genesis; no injected dice or edited awareness snapshots. Only adversarial save-tamper probe intentionally edits a disposable serialized reconnaissance log.

### M3 individual audit

| Check | Status | Evidence |
|---|---|---|
| Target-size bands 2/4/6/8, 120/121, 600/601, 3,000/3,001; D6 thresholds and refresh | PASS | Exact range/band/refresh policy, directional actual rolls checked against die seed and D6 arithmetic. |
| Directional reports; freeze before paying month; cancel/repeat/reload produces same roll results | PASS | Train-enabled Dunland/Eregion run stops at day 8, 22 reconnaissance log rows, at 70,28 and 74,23; no monthly military issue. Only successful observers receive target reports; Khand has no such report. Exact repeat preview and byte-exact resume. |
| Save journal integrity with forged raw die | FAIL (R1) | Changing logged roll 2 to 3 without adjusting total is accepted by import. |
| Mid-month report age | FAIL (R2) | Fresh day-8 report has age -8, not zero. |
| One presence split into two identities | FAIL (R3) | Real foot split after initial in-range check triggers child-ID roll on day 1 despite unchanged physical concentration. |
| Shared calendar elapsed time | FAIL (R4) | At sighting day 8, idle p02b-home-07-001 receives new command to 74,17; execute only through day 9 allows eight march days rather than at most one. |
| Hold | PASS | Actual unit stays at 74,23, advances paid month with no extra order on that unit. |
| Evade | PASS | Eregion lawfully withdraws to 74,17, no hostile contact between the two forces; paid month. |
| Intercept | PASS | Actual contact at 74,24; both opposing formations; real ration and march-day constraints, exact replay. |
| Stop before later contact | FAIL (R5) | Two attacks on 74,24 run to contact day 16 although first hostile sighting on day 8 succeeded. |
| All 27 matrix cells reachable with actual natural directional knowledge | PASS | Actual tiny contact fixtures variant 0 unilateral, 1 mutual unaware, 2 mutual aware; every stance pair run through P.encounter; no intel editing. 13 no-battle cells; reversal of unilateral operands checked for all nine cells. |
| No battle legally separates actual evasive side | PASS | Evasive attacker retreats from 1,0 to 0,0; defender stays; costs real rations; contact disappears, record and replay exact. Existing P12 test additionally confirms standing order pause. |
| Referee override recorded and used for battle | FAIL (R6) | Override is recorded, reason validated, save exact; subsequent P.brief ignores it and regenerates meeting engagement rather than chosen ambush. |
| Actual all eligible modifiers | PASS | All actual opening log modifiers independently reconstructed from physical count, own ground, conceal terrain, posture and screen. Separate 20-rider/20-mount reconnaissance group confirms majority + scout; tiny foot-only posture receives neither scout nor screen and both small targets receive −1. Terrain concealment wetland/forest exercised; policy includes mountain. |

NOT TESTED beyond above: exhaustive faction-visible DOM/export leakage and opposite-direction overlapping edge intervals with independent chronological geometry; full forecast-vs-execution on all routes (M2). Referee full saves intentionally contain truth; no multiplayer security claim. These do not annul the demonstrated R1–R6 defects. Neutral co-located bystander failure B3 below also affects P12 contact selection.

### M4 individual audit

| Check | Status | Evidence |
|---|---|---|
| Actual day-16 P02F v2 physical contact and brief | PASS | 1,200 foot per side, all local participants, audit-support one hex away / two march days ETA, not reserved. Brief lists exact local lot quantities in this scenario. |
| LB physical counter packet | PASS | 3,000 personnel each, M=1, 5/12 counters, 500 explicitly unrepresented on side 0. No invented counters. One actual battle reservation. |
| WotR packet | PASS | 1,200 each, 150 companies each before scaling, shared 1:6, 625/1,500 base points against 1,500 target, 2 priced source lines. |
| SBG packet | PASS | 1,200 each, shared 1:9, 133 models each; 1,064/1,463 points. 2 priced source lines. Both SBG/WotR packets preserve exact physical counts independent of table scaling. |
| Below LB minimum | PASS | Actual small contact refuses LB with reason/alternative. |
| Impossible points target | FAIL (B1) | Real SBG packet target 1 point, larger side 11, printed metadata falsely says “fits 1 pts”. |
| Cancel | PASS | 2,400 personnel returned ready with exact physical quantities/owner/place/status; SP and military accounts unchanged; cancelled event retained and double cancel rejected; byte-exact replay. Existing DOM verifies uncommitted preview cancellation. |
| Quick actual SBG result | PASS | 7/11 dead, 5 wounded, 3 captured, 1,186 regrouping; exactly one settlement, duplicate refused; explicit unknown custody at battlefield, no reactivation; exact replay after pack/draft/finalize/settle, stock conservation. Test figures are disposable game result inputs. |
| Return to standing operations immediately after quick result | FAIL (B2) | A field holder is recorded but both hostile armies still co-located; existing standing order runs directly into the same contact, not a separate explicit post-battle withdrawal decision. |
| Explicit legal retreat, recovery, captives, standing order resume | PASS | Lose side steps to 73,24, pre-existing winner order goes to 73,25, turn 1 paid, documented one-month test recovery applies, 3 captives retained, replay exact. No invented recovery timetable. |
| Same troop source split into two armies | PASS (safe hold) | Two real local Eregion detachments share stock ID; brief lists both but guided request refuses with merge/advanced-request reason. No silent merge/duplication. Still a limit on one-click reservation; separate real local source allocation is desirable. |
| Vanguard/rearguard class auto-commit | FAIL (B4) | Skirmish with two 48-person formations auto-selects all 96 despite class specifying vanguard vs rearguard; no designation required. |
| Neutral nearby bystander | PASS | Actual neutral one hex away is listed, not committed. |
| Actual allied third party on the same hex | PASS | Explicitly allied to one side and hostile to other, included on the proper side; partial awareness flagged, no automatic commitment of a neutral. |
| Neutral co-located and sorted first | FAIL (B3) | Real strategic contacts() sees contact but P.brief/P.encounter says “No hostile contact at 1,0”. |
| Siege and physical unformed garrison | FAIL (B5) | Active siege linked to actual reservation, but 24 ready defenders in site stock cannot be seen in garrison list (only stock/capacity). |
| Stood-down reserve at battle hex | PASS | 8 inactive reserve foot at depot unchanged, only 88 active field personnel reserved. |
| Supply train line cut by enemy | PASS | Real army interposed on line to own depot; trainSources loses depot; 2,688 to 1,440 carried SP across paid month, source remains 57,120 SP; no free draw. |
| Mixed full opening forces, explicit evidence | PASS | Two whole actual formations contain 14,461 personnel including embedded roles and 781 mounts; with current muster evidence, real SBG reservation exactly comprises those physical counts. No free extra mounts. |
| Guided cavalry reserve-all | FAIL (B6) | Checked muster flag builds manifest, but UI supplies empty current-muster evidence to battleOrder, engine rejects it. |
| Actual formed siege garrison | PASS (safe hold) | Real garrison order forms 24 ready defenders, now listed with their army; duplicate source safe hold rather than double count. |

NOT TESTED: independent reconstruction of every special hardware/monster/commander combination, actual physical tabletop play, edition-specific full army-list/formation legality, live browser UI rendering and every historical checkpoint. Prior unit/DOM suites cover several special assets and LB settlement, but not a new audit of every combination. WotR points are source-priced base company/item values, not certified WotR v2 legality. No claims of broad playability or offline release here.

### Exact defects and fixes required (Claude lane; no engine edits here)

Reproduce using the committed scripts above; each check label identifies the exact assertion. Line references are to tested revision, not live future head.

**R1 — reconnaissance journal accepts tamper.** `lb/reconnaissance.cjs:36–43` validate checks schema/type/basic ranges without verifying logged rolls or derivation; runtime resume accepts malformed history. Change a genuine day-6 raw D6 (2→3) without changing total; import accepted. Explicitly validate deterministic key/die, total/gain, unique chronological record/episode, report lineage and recorded choice/override integrity. Preserve legacy replay; do not recompute rolls against today's roster or add secret new random seed. Original unaltered replay passes.

**R2 — intelligence age uses month start, not cursor.** `lb/reconnaissance.cjs:156–158` now = turn*monthDays. At actual day-8 stop, age = −8. Affects `browser/campaign_play.js:136–145` interception stale check. Compute age using authoritative elapsed absolute calendar, never negative; old report decay and forecast/actor view must agree.

**R3 — splitting creates a fresh die.** `lb/reconnaissance.cjs:100–104,114–131` concentration size is aggregated but episode/die key still uses individual target ID. Split eight foot into same-hex child after initial check: new observer/child entered-range roll day 1 (5, gains a level) without change in physical concentration. Preserve target identity lineage or concentration check history so split/merge alone does not create rolls; separate markers can be derived, not independent fresh chances.

**R4 — idle or slower unit reclaims elapsed calendar.** `browser/campaign_command.js:200–207` loops day=1 each resume, per-group marchDays caps do not account for time idle while others move; `lb/reconnaissance.cjs:67–83` reconstructs cumulative march days, not shared elapsed departure timestamps. Actual day-8 stop, add command for previously idle p02b-home-07-001, execute until day 9: moves 8 days. Must commit a shared elapsed cursor/subphase and debit edge travel from current elapsed day (including time waited, not just spent march days), journal timestamps and preserve unfinished movement in replay. Coordinate with M2; do not inflate movement limits.

**R5 — contact short-circuits earlier discovery.** `browser/campaign_play.js:91–101` discovery probe only if no stop/contact. Real two attacks toward 74,24: successful hostile sighting day 8, contact day 16 delivered without sighting choice. Compare chronological candidates even when speculative pass ends in contact, replay/cut at first actionable earlier event, resolve ties explicitly. No extra monthly issue on freeze.

**R6 — recorded override not authoritative.** `browser/campaign_play.js:183–200,212–215` records explicit override then brief recomputes classification; actual variant-1 mutual-unaware contact, referee records ambush/WotR, next brief displays meeting engagement/SBG. The print packet UI partially reads prior records, but upstream participant/objective/ruleset choice must obey one canonical current episode record including original matrix and reason. Avoid reclassification or duplicate encounter records until legitimate new contact; keep versioned exact replay. P12 gate not passed.

**B1 — points fit false claim.** `lb/tabletop_packet.cjs:37–44,51–60,83` returns largest scale when even minimum one-per-profile exceeds target then labels packet “fits” target. Real 1,200-vs-1,200 SBG, target 1, actual max 11. Return explicit infeasible target, actual minimum/overage and keep-profile tradeoff; no fabricated cheaper units or automatic missing profiles.

**B2 — quick settlement not a completed return-to-campaign decision.** `lb/strategic_campaign.cjs:373–380` records field but no physical separation; `browser/battle_ui.js:171–189` quick result supplies withdrawals=[]; `browser/campaign_play.js:75–76` stops on same contact. Actual result settled once with recorded holder, next run stops again at 74,24. A lawful explicit retreat/post-battle disposition preview must be available as part of result workflow (or an explicit pending decision with choices), including station/route/captive implications; never presume that field possession kills/teleports opponents or changes ownership. After manual retreat and actual recovery order, pre-existing winner command continues; no new numerical rule necessary.

**B3 — alphabetically first bystander makes real contact disappear (also P12).** `browser/campaign_play.js:159–164` selects here[0].owner then seeks its enemy. Tiny three-army contact, neutral `0-third` arrives by explicitly granted passage; Eregion and Mordor hostile groups co-located; S.contacts reports genuine contact; P.encounter throws. Select actual hostile pair(s), account for neutral and incompatible third-party alignments explicitly. Mixed/bystander cases must be referee-resolvable without dropping facts or treating a neutral as hostile.

**B4 — whole-army commitment for restricted classes.** `browser/campaign_play.js:212–248` reads class and participant text but automatically builds picks from all troops. Actual skirmish classification in variant 1, 48+48 whole armies requested without selecting vanguard/rearguard. Require actual legal referee designation before reserve-all for restricted classes, keep main bodies physically reserved/out of battle, no arbitrary percentage or invented split. Reuse existing manual physical picks; clear hold until designation. Likewise recorded override (R6) must change scope.

**B5 — unformed garrison invisible.** `browser/campaign_play.js:232,248` maps site to id/owner/stock/capacity only. Explicit siege fixture: 24 ready site-defenders, 48 formed defender field army; reservation binds siege but says only logistics stock. Show ready/held military lots, reserve-tagged exclusions, fort/siege facts; if participation requires emergency garrison, show explicit order and block reserve-all until actual eligible defenders assigned or referee excludes them. Do not automatically field inactive reserve packages. Formed garrison test passes listing; existing shared-source limitation holds safely.

**B6 — cavalry checkbox cannot complete guided reserve-all.** `browser/battle_ui.js:44–46` makes request with muster flag but calls reserve(b.request,""); `lb/unified_roster.cjs:135` rightly requires current muster evidence. On real 14,461-person / 781-mount battle, empty evidence rejected; same manifest with explicit current evidence reserves exactly. Pass actual confirmation/evidence through the guided form, preserve rejection without it; correct brief message claiming paired mounts are “not auto-committed” when already included through rider links. Do not disable engine muster requirement.

### Milestone verdict and owner decisions

M3 fails chronology, replay validation, intelligence timing, split roll farming, and downstream override authority even though underlying matrix and real physical interception are working. M4 fails target reporting, continuation, co-located neutral contact, restricted participant scope, siege/garrison accounting and guided cavalry; actual casualty conservation and three-system packet conversion work for verified cases. Do not publish M3 or M4 as accepted. Fix R1–R6 and B1–B6, retest both gate scripts plus additional mixed tests and full suite on merged revisions. M2 train-enabled route/ETA acceptance remains separate; enemy train-line interruption is verified here in a disposable fixture only.

No new numerical or economic decision needed. Keep already approved spotting/stance/matrix/trains rules. Existing WotR rules/points edition choice remains open (base source prices vs an explicitly researched second-edition conversion); independent of these defects. Recommend explicit referee legal withdrawal/position decision as part of battle result and actual vanguard/rearguard picks for restricted classes, not automatic invented fractions or forced pursuit casualties. No changes to Claude's in-progress M2 engine lane.
