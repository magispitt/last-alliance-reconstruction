# P03 / M1 independent acceptance gate — PR #34

Audited head: `61665e23c1e1a6efdf56100b85ad96f48d8b6475` (PR #34 squash), branch `research/evs-v43-composition`. This is an append-only gate report, not a change to the previous P03 design or engine. Angus approved policy `p03-owner-2026-12-20`: one paid month before recall, zero extra fee, exact return of remaining physical provisions, military animals continue to eat at 2 SP/day, recall bounded by actual identified package stock and the existing slot cap rather than new-recruit cap, donor consent and at least 30 days of donor reserve. No additional numerical policy is proposed.

**Gate ruling: BLOCKED.** Genuine stand-down, recall, animal upkeep, sequential multi-depot recall, conservation and aid-supported recall now work. Four independent counterexamples still violate the already-approved P03 contract; the tests shipped with PR #34 did not exercise them. P02F stationary acceptance is unchanged. The original finite-route and single-order orchestration work belongs to M2, not a waiver of these P03 physical/order-integrity requirements.

## Executed evidence

All commands run from `evs/` on the pulled PR #34 head:

| Command | Result |
|---|---|
| `node scripts/verify_p03_readiness.cjs` | Exit 1, five prior reported checks passed, then obsolete line 36 expected /unknown strategic order/ from an intentionally policy-less demobilize order; now correctly receives "unknown demobilisation policy". Earlier disband/paid month assertions ran successfully. Not a runtime regression; original script targets pre-PR34 and was left unchanged. Remaining assertions did not run. |
| `node browser/verify_p03_reserves.cjs` | Exit 0, all 8 checks passed. |
| `EVS_TEST_JOBS=4 node run_tests.cjs` | Exit 0, 68 passed, 0 failed. |
| `node runs/p03/m1-gate-audit.cjs` | Exit 0 (diagnostic script records outcomes), six passed, four failed, zero not tested among executed probes. Failures are actual incorrectly accepted transactions. See machine-readable results and log. |

[Legacy readiness log](m1-gate-readiness.log), [PR34 reserve tests](m1-gate-reserves.log), [full suite](m1-gate-full-suite.log), [independent audit script](m1-gate-audit.cjs), [audit log](m1-gate-audit.log), [audit results](m1-gate-audit-results.json). All new tests use disposable journal branches of the exact `p02f-v2` opening, except the explicitly labeled two-site surrender test which uses real existing ledger cohorts with a small isolated geometry. No engine/UI file, original run result, opening, historical economic values, rights or freight constraints changed in the repository. Temporary scenario rights in the zero-stock aid test were explicit test-only permission orders, not live campaign grants. No browser desktop or CI run was performed in this turn; browser-bundle scripts ran under Node.

## Acceptance register

Statuses refer to the specific claim in each row, not counts of individual assertions. A PASS in one row does not waive a failing related row.

| P03 acceptance item | Status | Evidence |
|---|---|---|
| Full stationary opening and paid upkeep | PASS | Legacy readiness log: 144 groups, 1,041,952 ready personnel, 122,677 creatures, 1,623 hardware, actual 38,619,180 SP monthly upkeep, zero deficit. P02F accepted stationary gate unchanged. |
| Near Harad provisioned expedition benchmark | PASS | Actual opening selects two co-located groups, 19,914 personnel with 1,205,160 SP carried; Far Harad 19,198 with 1,176,240 SP. No movement claim. |
| Far Harad opening and expedition benchmark | PASS | Above, independently selected two groups, valid draft and no invented reserves. |
| Dwarven unified-output economy | PASS | Blue Mountains home-00 monthly issue 202,033 SP vs demand 122,370 SP. |
| Near Harad whole active → inactive → active | PASS | PR34 tests 1–3: 7,878 personnel and 79 animals at home-11; exact 482,160 carried SP returned, after one paid month recall loads 482,160 SP; whole lots retain IDs, origin, cohort, owner/custody/quantity. |
| Far Harad partial active → inactive → active | PASS | PR34 test 4: 1,000 ordinary foot split from p02b-home-12-002 then stood down whole; 60,000 SP returned, rest retains riders/mounts, actual recall 1,000 foot. Direct partial stand-down of a mixed group is correctly refused. |
| Far Harad whole round trip | PASS | Independent audit alongside Near Harad: p02b-home-12-001 at home-13, 8,311 people and associated physical lots; exact original lot identities after recall; subsequent paid month zero deficit. |
| Monthly relief only for inactivated personnel/hardware; animals still eat | PASS | Actual baseline-vs-stand-down month: 236,340 SP saved = 7,878 × 30; 4,740 SP retained for 79 × 2 × 30 animals. Full food and military ledger conserved, no refund, no fabricated credit; Khand stays paired in ordinary whole recall. |
| Delay, starting stock, no additional fee | PASS | Recall before eligible turn refused; after precisely one paid 30-day month, actual debit equals 60 days' physical demand, no extra fee. |
| Multiple active armies / faction-or-coalition selection | PASS | Combined Harad scope; independent two packages stood down at different depots, same paid month, manually recalled in succession, both eligible for combined standing-army selection; no deficit next month. |
| Multi-depot package recall inside one reserve expedition | FAIL | Confirmed manually: two eligible packages present in `EVSPlay.reserves`, but `reserveSites` excludes tagged lots and `draftExpedition` rejects those two depot IDs. Treat single-command recall+march orchestration as M2 carry-over; manual recalls followed by combined selection work. |
| Greenwood zero-recruit-cap recall and partial lot lineage | PASS | PR34 test 6: full depot initially refuses storage; 60,000 SP freight makes room, exact 1,000 foot selected; child origin = roster package event; new army recalled at recruitCap=0, recruited counter 0. |
| Khand whole chariot crew/draught package | PASS | PR34 test 5: 2,348 personnel, 2,348 animals, 1,174 chariots conserved, whole cycle succeeds; selecting only crew fails. |
| Mixed package partial recall rejection | FAIL | Actual one-foot-person recall from mixed Near Harad package accepted after the paid month. See counterexample A. |
| Wounded / damaged rejection | PASS | PR34 test 7 wounded ready formation cannot stand down; independent actual disposition damages one Khand chariot before stand-down and again in reserve; stand-down / full recall refused, no recovery assumed, state replays. |
| Captured stock explicitly selected | PASS | Two-site capture fixture: captive mount placed in enemy army, explicit attempt to recall that captured lot refused. |
| Captured / absent companion must block default recall | FAIL | Same fixture: default recall returns lone AHC cavalry rider even though paired mount was captured and relocated. See B. |
| Delayed / conditional reserve rejection | PASS | Númenórean relief released only at turn 84, actual early recruit blocked; attempts to recall untagged delayed and Fangorn conditional stocks under fabricated package ID refused. P03 cannot implicitly activate them. Legacy explicit referee conditional adjudication is separate and not retested here. |
| Inactive, damaged or captured state is not converted by ordinary disband/transfer | PASS | Prior script validated disband still leaves active status and same upkeep; new package transitions explicitly select status/owner/location. See B for incompatible default recall failure (not conversion of captured lot itself). |
| Storage, insufficient stock, slot-cap and duplicate holds | PASS | Greenwood full site refuses; zero-stock recall refuses until 60-day stock delivered; PR34 test 7 merged >10k slot package recall refused; duplicate package ID and wrong readiness status refused. |
| Operation / calendar / project conflicts | FAIL | UI quote refuses active operation and actual marched-this-month case refused, but direct workspace order removes actively assigned army without pause/replan; see C. Separate active-construction-project assignment not tested. |
| Reserve-tagged lots unavailable to fresh recruit, form, legacy muster | PASS | PR34 test 7 confirms recruit/form/legacy muster rejection. Transfer uses same relocation guard; separate transfer invocation and battlefield-defence check not run. |
| Aid authorisation, permission, inadequate stock, duplicate consent | PASS | PR34 test 8: legal 1,000 SP shipment from Bruinen valley to Native Eriador Men, wrong donor refused, revoked rights blocked, duplicate authorization refused, declared competing amount rejected, conserved and replayable. |
| Actual aid storage and shared edge constraints | PASS | Independent test Eregion home-06 → Native Eriador Men home-31, 100,001 SP refused, actual 100,000 SP accepted, further 1 SP refused on shared monthly edge. Isolated authorized Lórinand→Gardens transfer 60,001 SP into 60,000 room refused. |
| Aid protects actual recorded competing commitments | FAIL | Recurring freight obligation of 61,680 SP exists, new aid of 1,000 SP still accepted with protectedSP=0 and committedSP=0. See D. |
| Aid enables recall only once physical stock delivered | PASS | Real P02F v2 zero-stock test below. Previously untested gap now closed. |
| Conservation, exact replay, cancellation, old saves | PASS | PR34 tests and independent validation; cohort counts/location lineage, unchanged ledger during physical transfers, conserved SP, actual month tests, round-trip and aid replay exact, immutable base/quote. Independently compared four pre-PR34 opening bytes and actual paid-month save replay against prior engine bundles from `61665e2^`: v81a, p02e-v1, p02f-v1 and p02f-v2. |
| Automatic scheduling after mid-month stand-down request, full construction/hostile route forecasts | NOT TESTED | Engine clean-boundary refusal is tested; no automatic scheduling test, separate M2 forecast integration. |
| Exact 18k multi-site *reserve* expedition arrival/return | NOT TESTED | Opening benchmark and manual reserve cycles pass; route acceptance explicitly deferred to M2. |

## Gap 2 resolved: aid is a physical prerequisite, not a promise of funding

Independent audit uses the actual Lórinand home-22 group `p02d-valueMicro-home-22-001`. Split a 48-person ordinary foot lot with 2,880 carried SP; stand it down, pay one month. Load home-21's own formation and freight 68,640 SP from home-22 to home-21. In this isolated test, explicitly grant reciprocal supply permissions to Gardens east of Anduin and authorize one outward shipment of 11,634 SP, emptying home-22 to **zero SP after monthly issue**. Recall refuses. Preview receipt of 2,880 SP without committing it: still zero. Commit the actual donor-authorized transfer, then recall exactly 48 personnel with 2,880 SP carried and zero depot stock. Engine validation, cohort conservation, and byte-exact replay pass. All quantities arise from physical stocks and the existing 60-day rule; the 48-person selection is a test fixture, not a new limit.

## Four M1 defects to fix in Claude's lane

Reproduce all from the independent script. These are not the finite-route/forecast failures that Angus deferred to M2.

**A — Partial mixed recall admits an unvalidated selection.** Actual P02F v2 Near Harad home-11, package `audit-nh` (7,878 personnel, 79 animals). After paid month, `remobilize-package` with `moves:[{lotId:<ordinary foot lot>,quantity:1}]` succeeds. `lb/strategic_campaign.cjs` lines 247–251 use `rows.every(p03Foot)` when not whole, so a pure-foot selection can be removed from a mixed package even though the rule is mixed package recalls whole. Validate the *package*, not just selected rows. Hold partial mixed recall absent an explicitly validated independent package/companion allocation; preserve existing valid Greenwood foot partial.

**B — Missing captured companion erroneously treated as whole package.** In an isolated legitimate two-site fixture, stand down one Near Harad AHC rider and its real paired mount (profile harc); pay month; enemy marches in and executes actual surrender of just mount, then departs. Mount remains captured, tagged, located in enemy group. Explicit captured lot recall fails as expected. Default recall succeeds, creating lone AHC rider. `pool=siteLots(t,d.id).filter(...)` and `pool.every(...)` judge "whole" against the local surviving subset, not all package-tagged/required assets. Validate full global tag set/lineage, custody, location, status, compatible pairs and crew/leader requirements; hold if any missing or ineligible. Update `EVSPlay.reserves` eligibility display consistently (currently also based on local subset). Test surrender/capture, damaged/missing/recovery and lawful disposition or explicitly approved repackaging; do not create mounts or silently discard other assets. No new parameter required.

**C — Stand-down order bypasses active operation safety at common transaction boundary.** On untouched P02F v2, create an active defend command for p02b-home-11-002 at home-11. `EVSPlay.standDownQuote` correctly refuses; direct `E.order` for `demobilize` nevertheless removes the group and leaves the command active. The check is in `browser/campaign_play.js` lines 361–366 and advanced form, not common live workspace order path. Enforce all command/builder/project/berth conflicts at shared workspace commit/preview boundary (journal replay of physical events must remain possible); require explicit pause/cancel/replan and no orphaned live membership. Add adversarial direct-order and active-construction checks.

**D — New aid uses caller-declared commitments instead of actual planner obligations.** Actual donor home-01 has 61,680 SP, recipient p02c-84,-6 can receive it. Enable logistics and commit a real active recurring freight policy of 61,680 SP on this permitted line. Specifically, the policy is an authorized plan, not already-delivered freight. New aid of 1,000 SP with donor consent succeeds with default committedSP=0; donor holds 60,680 SP afterwards and existing policy remains unsatisfied by 1,000 absent future issue. `aidQuote` and strategic `aid` compute known on-site commitments plus *declared* committedSP; they do not integrate pending berth and active freight policy remaining balances. Compute actual remaining obligations from live workspace command/logistics records and existing reserve/protection and paid-month risk logic without counting stock twice; use caller-declared additional commitments only as extra. Refuse or require explicit authorized reallocation/pause prior to spending; protect all already-approved competing demands. Maintain actual storage, rights, 30-day reserve, single-use consent and edge constraints. Add direct/quote parity and actual transfer tests.

Do not modify historical inputs, stock, slot or freight caps, or waive compatibility/protection to force a pass. Rerun all current regressions and independent gate probes after fixing A–D. The prior `verify_p03_readiness.cjs` is pre-PR34 historical evidence; if maintained as active test, update or archive its obsolete missing-order assertion in a separate clearly scoped follow-up, keeping archived evidence. It is not evidence of any new implementation failure.

## M2 carry-overs and owner decision

1. Per Angus's previous explicit decision, 74/120 finite controlled-POI failures, 20 passage and 18 builder-feeding paired cases remain **UNPASSED**, assigned to real engine forecast remeasurement in M2.
2. Multi-depot, one-confirmation reserve-package recall+march orchestration (known gap 1) is **not implemented**. Recommend/assign it to M2 forecast and shared-calendar integration as authorized by this gate task: manually recalling valid identified packages from multiple depots and selecting the resulting armies is demonstrated. M2 must use real package eligibility/physical deliveries, disclose ETA/holds and preserve concurrent donor commitments. Gap 2 is now tested PASS; Far Harad split-then-whole partial (gap 3) is tested PASS within approved restriction, no new split rule.
3. No new owner numerical decisions. All A–D can be resolved under already approved policy. If Angus wants to permit automatic partial recall of mixed mounted/crew packages without verified subtype entitlement, that would be a new policy and is not recommended. Actual M1 certification awaits repairs and retest, not an additional parameter approval. No new M2 work or offline package published in this audit turn.

---

## 2026-12-20 — M1 re-gate after PR #36 and supply trains

**Verdict: M1 PASS (stationary deployability, physical reserve and donor-aid gate).** No remaining A–D blockers. This certifies the scoped M1 gate, **not** movement/ETA acceptance, not M2 or later milestones, and not a new offline release. Angus's prior transfer of finite movement cases to M2 remains in effect.

Research branch pulled at `6c07f1f` (PR #35); PR #36 was open when the tests started, so checked out its actual head `41c40ddee72c2d4a6a4768da71c2eb9b01280573`. PR #36 merged during testing; pulled squash `817f10b` and verified both Git trees were exactly `6a37d8c56499bea22483b17b9b8b1a0eeee63ebc`, with no code/data difference. Tested engine and opening files are therefore those of the merged branch. No engine/UI file changes in this re-gate. All disposable branches, temporary diplomatic rights and fixture quantities are test-only, not changes to the campaign assumptions.

### Commands and observed results

All from `evs/`; raw logs are in [regate-2026-12-20/](regate-2026-12-20/). No result inferred from Claude's earlier run.

| Command | Observed |
|---|---|
| `node runs/p03/m1-gate-audit.cjs` | 10 PASS, 0 FAIL, 0 NOT TESTED |
| `node browser/verify_p03_reserves.cjs` | 10 checks passed |
| `node browser/verify_supply_trains.cjs` | 6 checks passed |
| `EVS_TEST_JOBS=4 node run_tests.cjs` | 69 passed, 0 failed; 6 explicitly skipped stress/superseded scripts as in runner log |
| `node runs/p03/m1-regate-adversarial.cjs` | 6 PASS, 0 FAIL, 0 NOT TESTED |
| `node scripts/verify_p03_readiness.cjs` | 12 PASS; obsolete missing-order assertion replaced by genuine whole stand-down, paid month, animal upkeep, recall and replay; real consented aid order also checked |

The earlier failed audit and pre-implementation readiness outputs remain untouched (including `m1-gate-audit-results.json` and `focused-results.json`). Current [audit JSON](regate-2026-12-20/m1-gate-audit-results.json), [focused results](focused-results-regate.json), and [adversarial reproduction](m1-regate-adversarial.cjs) are separate evidence. The original audit exits zero even on failed probe results; its recorded 10/0/0 matters, not simply its exit code. The added adversarial script exits nonzero if any check fails. Two intermediate fixture corrections (the hostile presence also made the depot insecure, and monthly issue filled the intended aid recipient) were made only in the tests; the final fixture uses an explicit on-map domestic freight shipment to make storage room, not edited stocks.

### Acceptance and repairs

| Gate requirement | Result | Evidence |
|---|---|---|
| Full opening activation and paid stationary provision | PASS | Maintained 144 formations; ready 1,041,952 personnel, 122,677 creatures, 1,623 hardware; 38,619,180 SP first-month ration demand, no deficit. Trains-enabled six-month idle passes. |
| Near/Far Harad 18,000 expedition benchmark, multiple-army selection | PASS for M1 provisioning | Readiness: selected two ready formations per Harad faction (19,914 Near Harad and 19,198 Far Harad personnel), with 60-day carry each. Both factions jointly selectable; no route proof. Harad does not need fictitious reserve recruits. |
| Whole Near/Far Harad round trip, recall after paid month only | PASS | Audit: 7,878 and 8,311 people returned to their original compatible packages after paid month; no deficit; exact whole-lot IDs/origins/quantities; combined selection after separate recalls. |
| Partial ordinary foot, no mixed partial stand-down/recall | PASS | Reserve suite: actual Far Harad split then a 1,000-person stand-down/recall; direct mixed partial refused. Greenwood partial stand-down with lineage, all-foot partial recall 1 then 47, rejects overdraw, no duplicate tag or food. |
| Relief only from inactive personnel, animal upkeep retained | PASS | Near Harad: 7,878 personnel and 79 animals, 482,160 SP returned then recalled from real stock; 236,340 SP personnel relief per month; 4,740 SP animal ration remains at depot. Legacy disband gives no relief. With trains on, identical relief and carry. |
| Dwarven economy; no cereal-only gate | PASS | home-00 monthly issue 202,033 SP, group demand 122,370 SP; unified economic allocation unchanged. |
| Greenwood zero recruit cap and storage/stock/slot holds | PASS | Full depot refuses stand-down, actual freight makes room, 1,000 recall uses no recruit capacity; actual over-slot rejection and zero-stock aid case verified. |
| Khand coupled chariot package | PASS | 2,348 crews/personnel, 2,348 draught animals, 1,174 hardware; all conserved; partial selection, damaged hardware stand-down/recall refused. No new teams or free SP. |
| Wounded, captured, damaged, missing, regrouping, conditional and delayed stock | PASS | Reserve suite and gate probes refuse unfit lots and conditional/delayed relief without release; actual surrender and recovery tests below. |
| A: mixed recall cannot omit companions | PASS | All tagged lots, not just chosen rows. Near Harad one-foot recall refused; Khand partial refused. |
| B: missing/away captured companion holds mixed package | PASS | Real surrender of separate paired horse to enemy, enemy marches away; default recall holds. Added test: explicit local prisoner release to owner requires regrouping; hold until actual scheduled recovery, then whole recall restores one rider and one mount with 180 SP carry. Reserve UI readout reflects hold/recovery. Missing and damaged cases also pass. |
| C: direct runtime stand-down honors live operations/jobs | PASS | Actual active defend order and real relay project at 104,71 both hold. Pausing unfinished construction still holds; explicit operation removal releases builder for legal stand-down. Runtime and quote agree; rejected orders leave workspace unchanged. |
| D: aid protect actual obligations | PASS | Active recurring policy 61,680 SP is reserved; forged committedSP=0 direct order rejected. Pause permits real consented 1,000 SP aid, duplicate authorisation refused, resume restores obligation. Separate actual 8-edge Eregion network to a pending berth protects 30,000 SP before policy activation; one-SP underdeclaration rejected; 1,000 SP lawful aid still leaves berth protected. |
| Aid stock/permission/edge/range/consent/storage holds | PASS | 100,000 SP real shipment, next SP held by shared edge; 60,001 SP rejected against 60,000 recipient capacity; revoked rights, nonconsent, duplicate authorisation and donor reserve holds. Physical conservation verified. |
| Aid enables recall at depleted depot only when delivered | PASS | 48 Lórinand foot; actual orders reduce home-22 to zero; recall denied until actual 2,880 SP received, then exact 2,880 SP carry, zero depot stock afterward. Former gap 2 closed. |
| Exact conservation and old replay | PASS | Cohort, identity, custody, physical stock and military ledger checks, new journal replay, previous v81a / p02e-v1 / p02f-v1 / p02f-v2 opening and paid-save replay against pre-PR34 code. Trains are separately journalled, no retroactive rule injection. |

The independent actual surrender-to-recovery test uses a small disposable ledger fixture (one rider, one mount and opposing formation); the rest use the full real P02F v2 opening. Test-created quantities/dates are fixtures, not proposed campaign rules.

### PR #35 — effect on M1 and M2

The owner-approved direct supply train rule (100 km along lawful routes, 10% of cargo eaten per 100 km, 19,312 m/hex, effectively at most five route hexes at the default range) is journalled at new browser campaign creation when the default train option is selected. Bare historical `EVS.open(version)` and resumed old saves remain unchanged. The train tests verify a three-hex (~58 km) march's ~5.8% carriage loss, accounting for that loss as consumed SP, protected carry, fallback to carry beyond range, forecast/engine agreement, validation and byte-exact replay; the six-month P02F v2 stationary test remains deficit-free with trains. Added actual Near Harad stand-down and recall with trains on agrees with prior ration relief and 60-day carry. No change to economic output, the 100,000 SP freight edge cap, rights or construction rule. No new numerical assumptions or decision needed for M1.

**M2 remains unpassed.** Direct trains alter the provisioning model used for actual ETA forecasts (may reduce dependence on relays, but have a limited lawful reach and consume real SP). Re-measure the 162 paired coverage lines and 120 controlled-POI finite deployment screens with default train policy enabled, including the previously unpassed 74 POI screens (3 edge-cap-only / 71 underflow) and prior 20 denied-passage / 18 builder-feeding paired cases. Old counts are historical screens, not results under the new rule. Confirm the real forecast handles shared stock/competing demand, hauling losses, builder feeding, route rights, staging and event-stop chronology; long-distance relief requires real delivered stock, not assumed train access. No train-on finite network or scenario remeasurement was performed in this re-gate. Single-confirmation multi-depot reserve-package recall + march remains M2 carry-over; manual multiple valid recalls and combined army selection are verified. No changes made to planner lane or beginning M2 here.

**Owner decisions:** none outstanding for M1. Keep the six approved P03 settings and train setting. If the owner later wants new mixed-package splitting/recomposition rules, those would be separate explicit decisions (not needed for gate passage). Final M2 acceptance and any new policy proposals remain separate.
