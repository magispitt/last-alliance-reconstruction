# M3 / M4 second independent re-gate — 2026-12-20 (PR #39)

**Audited merged research head:** `adebe905e362a2ca39d6f3b82f317eade234b178` (PR #39, following audit `f8ff6ff`). **M3 BLOCKED; M4 BLOCKED.** All original and first re-gate tests now pass without edits. Stronger boundary probes identify remaining defects. Append-only audit: no engine/UI, opening, policy, price, ROADMAP or prior audit edits. WotR first edition remains approved; no new numerical gameplay assumptions. M2 is outside this audit.

## Commands and actual counts

Run from `evs/`. Full suite completed first; then the previous probes were run unchanged. Their JSON output files were copied here and the previous archived JSON files restored byte-identically. New diagnostic scripts use the same browser-linked helpers; their small synthetic setups are disposable source-ledger fixtures, not opening or balance proposals.

| Command / evidence | PASS | FAIL | NOT TESTED |
|---|---:|---:|---:|
| `EVS_TEST_JOBS=4 node run_tests.cjs` ([log](full-suite.log)) | 70 | 0 | — |
| `node runs/m3-m4-gate/m3.cjs` ([results](original-m3-results.json)) | 15 | 0 | 0 |
| `node runs/m3-m4-gate/m4-extra.cjs` ([results](original-m4-extra-results.json)) | 3 | 0 | 0 |
| `node runs/m3-m4-gate/regate-2026-12-20-pr38/m4-corrected.cjs`, corrected original ([results](rerun-m4-results.json)) | 18 | 0 | 0 |
| Same script, additional checks ([results](rerun-m4-adversarial-results.json)) | 13 | 0 | 0 |
| `node runs/m3-m4-gate/regate-2026-12-20-pr38/m3-adversarial.cjs` ([results](rerun-m3-adversarial-results.json)) | 15 | 0 | 0 |
| `node runs/m3-m4-gate/regate-2026-12-20-pr38/battle-edge.cjs` ([results](rerun-battle-edge-results.json)) | 2 | 0 | 0 |
| `node runs/m3-m4-gate/regate-2026-12-20-pr38/b6-guided.cjs` ([results](rerun-b6-guided-results.json)) | 2 | 0 | 0 |
| `node runs/m3-m4-gate/regate-2026-12-20-pr39/journal.cjs` ([results](journal-results.json)) | 10 | 3 | 0 |
| `node runs/m3-m4-gate/regate-2026-12-20-pr39/calendar-encounter.cjs` ([results](calendar-encounter-results.json)) | 10 | 2 | 0 |
| `node runs/m3-m4-gate/regate-2026-12-20-pr39/lot-reservation.cjs` ([results](lot-reservation-results.json)) | 5 | 3 | 0 |

68/68 previous audit checks, 25/33 new checks. Counting each check once, as in the first re-gate, assigning R6 cross-gate checks to M3 and the calendar script's two B3 cases to M4: **M3 52 PASS / 4 FAIL (56 checks); M4 41 PASS / 4 FAIL (45 checks).** Combined 93 pass / 8 fail / 0 not tested in the gate probes. Do not count the full regression suite a second time in these totals. The suite's separately configured stress programs are skipped as documented in its log. All 8 failed assertions are real boundaries, not original regression failures; some share root causes.

## M3 — second re-gate

| Repair | Verdict | Evidence |
|---|---|---|
| R1 journal integrity | **FAIL at trimming boundary** | New digest catches deletion/insertion, same-day ordering, report content edit and deletion; legacy real PR38 journals load and continue. Genuine >5,000-roll trimming replays, but old report and checkpoint metadata edits are accepted. |
| R4 elapsed merge clock | **PASS** | Three freezes at days 4, 9, 14; bodies' clocks 13 and 8; merge in either direction keeps 13. Neither marches by day 15, journal departure 14 and actual arrival 16; recon reconstructed positions, month reset, replay and conservation pass. |
| R5a contact/sighting tie | **FAIL for bounded preview** | Three natural cases (variants 9, 11, 14) correctly commit day-3 same-day sightings in ordinary run and do not reroll. Explicit bounded preview through day 12 halting at day-3 contact commits premature day-12 reconnaissance. |
| R5b arrival clock | **PASS** | Two freezes on days 4 and 8, then 3-day march: contact, brief and recorded ruling date day 11; reports/committed cursor match and replay. |
| R6 rearguard designation | **PASS** | Natural and override paths held until role identifiable and troop designation. Both classes, both sides (4 independent probes), explicit brief option and recorded override after replay: 8 rearguard + 48 other troops exactly reserved; invalid side 2 rejected. |

R2 report age, R3 in-place split watch and split/move/merge unchanged regression probes pass as well.

### R1 tested retention, not synthetic fabricated history

The new diagnostic uses 19 different real eligible ledger factions, each with 121 foot personnel stationed on an owned site within a radius-2 disposable map. All are neutral and supplied from finite fixture stocks; 121 is a test quantity to exercise the approved range band, not a new gameplay value. The first day produces real directional report rolls. One observed formation is legally disbanded before subsequent monthly turns so reports for it have no later roll. Normal `E.order(end-month)` produces thousands of natural deterministic checks.

| Paid turn | Retained rows | Trimmed count | Last trimmed absolute day |
|---:|---:|---:|---:|
| 4 | 5,000 | 544 | 7 |
| 5 | 5,000 | 1,768 | 35 |

Total rolls: **6,768**. Both checkpoints load byte-identically. Current retained report edits and retained row removal are refused. Legacy compatibility was tested using the actual historical PR38 reconnaissance source from Git commit `f8ff6ff63b5a34b1a91bb7547ad018702390043e` to create a digest-less journal; new runtime loaded it byte-exact and advanced a paid month. The older journals remain under older validation intentionally.

**Threat model:** a public, unkeyed 32-bit hash pair is suitable as a tamper-evident integrity check for a trusted single-referee tabletop campaign, not an adversarial anti-cheat system. A person controlling the save can recompute hashes, or potentially remove the optional digest to present an old schema (code observation, not tested). Authentication would need a trusted external/keyed record, which is disproportionate for the owner's use. I do not recommend adding cryptographic authentication or new gameplay settings. I do recommend completing the non-malicious corruption detection across trimming and explicitly documenting the legacy/migration limit. A report that has naturally aged out of the row suffix must not lose its integrity check merely because time passed.

### M3 remaining defects for Claude

1. **R1a — trimmed report integrity/completeness lost.** `lb/reconnaissance.cjs:53–66,168–169`. Reproduce with `journal.cjs`. After 6,768 genuine rolls, Blue Mountains Dwarves retains the absolute-day-0 report on disbanded g0. Its producer is only in the trimmed prefix. Change `where` to `{hex:"133,14"}` (keep digest untouched), or delete the report; both edited saves load. The validator skips reports without a retained successful row whenever a trim exists, and checks missing reports only against retained last gains. Retain the most recent successful report digest and relevant day/level for each pair represented only in the prefix; enforce both presence and contents through checkpoints. New active reports should supersede the checkpoint's per-pair expected report; stale reports must not disappear unless there is an explicit lawful expiry event/policy. No new expiry rule is proposed.
2. **R1b — checkpoint metadata is not bound to integrity digest.** Same fixture, change `recon.trimmed.count` from 1768 to 1769 without changing any other field; accepted. The row chain starts at `trimmed.digest`, but count/levels/lastAbs and old report data should also be covered by an integrity checksum, with metadata validation, before replay uses them. Preserve digest-less legacy support; do not pretend an unkeyed digest proves authenticity.
3. **R5a — bounded preview scans past contact.** `browser/campaign_play.js:114–119`. Tiny forest variant 9, add standing attack A into B's hex 1,0, call `P.advance(w,{untilDay:12})`. Real contact stops on day 3, but returned `recon.cursor` is 12. Ordinary `P.run` correctly commits day 3 in same fixture. In the bounded path use the actual contact-day cap (minimum of intended horizon and actual arrival), so no rolls/cursor extend past physical stop; preserve earlier-sighting precedence. The new probe demonstrates the discrepancy without modifying state.

### M3 regression passes

All original range/size/terrain/cavalry/screen/own-ground modifiers, observer-only learning, seed/dice, no rerolls and mid-month freezes; actual hold/evade/intercept; all 27 matrix cells through natural contact ([cell evidence](original-matrix-contact-cells.json)); lawful No battle retreat; recorded class/ruleset override; all previous R1–R6 adversarial probes pass unchanged.

## M4 — second re-gate

| Repair | Verdict | Evidence |
|---|---|---|
| B3 bystanders and hostile third parties | **FAIL for stale ruling** | Neutral appears once. Triple hostility now holds before a ruling; a referee explicitly names two sides/excluded army and records ruling, then a real 96-person reservation excludes third's 48. An old two-sided ruling nevertheless authorizes newly changed three-way relations. |
| B4 exact lot selection | **FAIL for canonical input validation; guided path PASS** | SBG and WotR: two designated same-source lots per side (4 + 6), third same-source lot held, exact debits, cancellation restores 48 per side and stock, replay. Guided duplicate overdraw and wrong side/unknown picks rejected. Canonical invalid lotPicks silently substituted/clamped; old source-only requests remain compatible. |

### M4 remaining defects for Claude

4. **B3 — previous ruling reused for newly hostile third party.** `browser/campaign_play.js:205–211,233–236,278`. Reproduce with `calendar-encounter.cjs`, last case: neutral Dunlending `0-third` split 47 into `z-third`, remainder disbanded, z-third lawfully moves with permission into the Mordor/Eregion contact hex. Record a two-sided pitched-battle ruling while z-third is neutral; then change relations with both sides to hostile. `P.encounter` identifies `mixed:["z-third"]`. `P.brief` still generates an automatic request for a-army and b-army using previous ruling, rather than holding until referee addresses the new hostile participant. Rulings must be tied to the current contact's participants, mixed/excluded parties and relevant diplomatic context; a prior ruling on the same hex/month/two sides is not sufficient. The ordinary explicit new-ruling path passed.
5. **B4 — canonical explicit lotPicks not strictly enforced.** `lb/unified_roster.cjs:128–153`, called by `lb/strategic_campaign.cjs:372` via `C.battleOrder`; guided builder in `lb/campaign_player.cjs:83,109–115`. Reproduce with `lot-reservation.cjs`: split/merge each 48-foot formation into three same-cohort ready lots, contact, select 4 from an 8-lot and 6 from an 11-lot per side. Guided request correctly lists 4 picks. Alter only canonical request.lotPicks before actual battleOrder: (a) request 58 from 8-lot, engine debits 8 and 2 from another designated lot; (b) change first lot ID to missing-lot, engine debits 6 from other picked lot then 4 from previously unselected lot; (c) duplicate first pick with +100, engine clamps. Each creates a real reserved trial that replays and conserves aggregate numbers, but is inconsistent with explicit lot designation. Reject nonexistent/ineligible/wrong-location picks, aggregate overdraw/unmatched/excess picks, and require every named quantity to be debited exactly across compatible components. Leave implicit compatible companion allocation (paired mounts legitimately omitted by a rider-only guided pick, etc.) and legacy requests without picks functional; do not silently fill ordinary selected commitments from unselected lots when a named quantity cannot be honored. The failure is at canonical order acceptance, not the correctly validating guided builder.

### M4 regression passes

Previous 18 corrected M4 checks, 13 re-gate extras, 3 original extras, 2 battle edge and 2 guided probes all pass. Physical brief, reinforcements/bystanders, LB/WotR/SBG source-priced packets, impossible points target, cancellation, one-time quick results exact casualties and captives, recovery, battle settlement followed by real retreat and resumed standing march, siege garrison plus excluded stood-down packages, interrupted supply train, same-source cross-army safe hold, natural restricted class designations, B6 actual checked/unchecked battle desk event handler and special chariot/crew/draught evidence. Actual mixed full P02F v2 reservation: 14,461 personnel and 781 creatures, exact conservation/replay. Actual UI handler tests use DOM-shaped harness, not graphical browser. Cancellation restores physical ready quantities, stock and battle status; as in prior engine design, cancellation marks the committed lot ready rather than reinstating each old lot ID, so no claim of identity restoration after cancellation.

## Gate recommendation

**M3 BLOCKED and M4 BLOCKED** despite a completely green regression run and previous gate checks. Five remaining repair items (eight failed assertions). Fix the checkpoint boundary, bounded contact clock, stale three-way ruling and canonical pick protections, then rerun these exact tests. No new owner numerical decisions, no WotR edition change; no P16 certification yet. No changes made to M1 or M2.
