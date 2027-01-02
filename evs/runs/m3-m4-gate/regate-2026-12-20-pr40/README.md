# M3 / M4 third independent re-gate — 2026-12-20 (PR #40)

**Audited merged head:** `6a92c8b3ad6ca0b212832bbd0af35895945ce537` (PR #40). **M3 BLOCKED; M4 BLOCKED.** The five previous boundary items all pass the exact previous repros. New boundary tests reveal three underlying issues (six failed assertions). No engine, browser, prices, opening, ROADMAP or previous audit changes. Evidence is append-only; WotR remains first edition. No new gameplay parameters.

## Executed tests

From `evs/`, full suite first, then previous probes unchanged (output copied into this directory; previous output files restored byte-identically). New probes were run separately using the existing browser-linked disposable ledger fixtures and P02F v2 opening with the owner-approved train policy. All commands finished; no disconnected run.

| Command (under evs/) | PASS | FAIL | Evidence |
|---|---:|---:|---|
| `EVS_TEST_JOBS=4 node run_tests.cjs` | 70 | 0 | [log](full-suite.log) |
| `node runs/m3-m4-gate/m3.cjs` | 15 | 0 | [results](original-m3-results.json) |
| `node runs/m3-m4-gate/m4.cjs` (historical uncorrected probe) | 17 | 1* | [log](original-m4.log) |
| `node runs/m3-m4-gate/m4-extra.cjs` | 3 | 0 | [results](original-m4-extra-results.json) |
| PR38 `m4-corrected.cjs`, corrected original | 18 | 0 | [results](pr38-m4-results.json) |
| Same script, further adversarial checks | 13 | 0 | [results](pr38-m4-adversarial-results.json) |
| PR38 `m3-adversarial.cjs` | 15 | 0 | [results](pr38-m3-adversarial-results.json) |
| PR38 `battle-edge.cjs` | 2 | 0 | [results](pr38-battle-edge-results.json) |
| PR38 `b6-guided.cjs` | 2 | 0 | [results](pr38-b6-guided-results.json) |
| PR39 `journal.cjs` | 13 | 0 | [results](pr39-journal-results.json) |
| PR39 `calendar-encounter.cjs` | 12 | 0 | [results](pr39-calendar-encounter-results.json) |
| PR39 `lot-reservation.cjs` | 8 | 0 | [results](pr39-lot-reservation-results.json) |
| PR40 [archive-boundary.cjs](archive-boundary.cjs) | 12 | 1 | [results](archive-boundary-results.json), [log](archive-boundary.log) |
| PR40 [contact-context.cjs](contact-context.cjs) | 7 | 4 | [results](contact-context-results.json), [log](contact-context.log) |
| PR40 [lot-boundary.cjs](lot-boundary.cjs) | 12 | 1 | [results](lot-boundary-results.json), [log](lot-boundary.log) |

*Historical `m4.cjs:102` still dereferences `b.request.manifest` when the correct hold returns null; its corrected PR38 copy passes 18/18. This is the previously diagnosed test defect, not an engine regression. Both versions were executed unchanged as requested; count the corrected version only in the totals. PR38 and PR39 paths are `runs/m3-m4-gate/regate-2026-12-20-pr38/` and `...-pr39/`. The PR40 scripts can be rerun individually from the repo with `node evs/runs/m3-m4-gate/regate-2026-12-20-pr40/<script>.cjs`. The suite's separately configured stress tools were skipped by the runner as recorded in its log.

| Gate | Previous checks passed | New pass | New fail | Total pass | Total fail | Not tested |
|---|---:|---:|---:|---:|---:|---:|
| M3 | 56 | 14 | 1 | 70 | 1 | 0 |
| M4 | 45 | 17 | 5 | 62 | 5 | 0 |
| Combined | 101 | 31 | 6 | 132 | 6 | 0 |

Do not add the 70 full-suite checks to gate totals because some overlap. Consistent with previous gate, R6 cross-gate assertions count toward M3 and B3 toward M4. In the new calendar/context script, the first two R5 tests are M3, the nine B3 tests M4. The old save compatibility check is stronger than the explicitly requested digestless check.

## M3: reconnaissance and calendar

| Boundary | Verdict | Evidence |
|---|---|---|
| R1a archived reports, multiple trims and supersession | PASS | Four real trims at turns 4, 5, 6, 7. Checkpoint counts 544, 1,768, 2,992, 4,522 plus 5,000 retained rows = 9,522 rolls. Genuine old day-0 report on disbanded g0 persists. Archived day-77 report superseded by day-210 report; rolling back, editing or deleting archived report rejected. Replay and conservation at each checkpoint. |
| R1b checkpoint fields | PASS | Independent edits to count, digest, levels, lastAbs, reports and check rejected; removed stored pair or checksum rejected. |
| Legacy no-digest PR38 journal | PASS | Actual historical reconnaissance module creates 10-row old-format journal, current runtime loads byte-exact and advances month. |
| Legacy digest PR39 already-trimmed journal | FAIL | Actual historical PR39 module creates valid checkpoint with 544 archived rolls and 5,000 retained. Its own validation succeeds, current load rejects checkpoint mismatch. |
| R5a exact contact horizon | PASS | Natural first contact/sighting tie at day 3; horizons 3, 4, 12, 30 produce same four rolls and cursor 3; horizon 2 stops short. No replay changes. |
| R5a/R5b freezes and ties | PASS | Freeze day 4 and 8, bound to 10 (no contact), 11 and 20 (same contact and committed reconnaissance through day 11). Replay exact. |

Core M3 regressions pass: all 27 matrix cells reached physically with natural rolls; approved spotting ranges/modifiers; observer-specific reports; sighting day freeze; no reroll or false watch reset by split/merge; actual hold/evade/intercept; late arrival dates; referee override and lawful No battle retreat; restricted rearguard roles. Current archives resist accidental edits. As in PR39 audit, hashes are unkeyed and not anti-cheat authentication; no stronger authentication recommended for a trusted single referee.

### M3 remaining defect — R1c, compatibility of PR39 trimmed saves

In `lb/reconnaissance.cjs:53–57`, a digestful journal with a checkpoint now requires the new `reports` and `check` fields, without a schema/version distinction for older checkpoints. Reproduce final check of `archive-boundary.cjs`: actual PR39 (`adebe905e362a2ca39d6f3b82f317eade234b178`) reconnaissance, on the same lawful disposable physical state/history, uses prior module's normal monthly rolls and validates via that module; serialize and import in current runtime. Error: `Reconnaissance journal checkpoint mismatch`. Four genuine new trims pass; older digestless PR38 passes; the failure is confined in this test to the intermediate development format with a trimmed digest, not every existing save. Untrimmed PR39 compatibility was not separately tested in this new fixture. Existing exact-save compatibility requirement motivates blocking M3. Provide an explicitly versioned compatibility/migration path with the old validation guarantees for old checkpoints, clearly labelling the unavailable historical archived report integrity; do not synthesize full proof of discarded history or silently weaken PR40 checks. Alternatively obtain owner's explicit approval to retire only that intermediate checkpoint format, with a clear import message. Do not remove the digest from a genuine new save to make it look old.

## M4: battle context and exact physical reservations

| Boundary | Verdict | Evidence |
|---|---|---|
| B3 arrival/departure | PASS on one-way change | A neutral arrives after ruling; previous ruling ceases, neutral listed once. Neutral lawfully retreats from contact; previous ruling ceases. |
| B3 splits/merges | PASS on changed context | All in-contact splits lawfully held by engine (including neutral); neutral retreats, splits, both groups return and old context ignored. A hostile defender merges with its other group, context shrinks and ruling becomes invalid. |
| B3 diplomatic escalation | PASS on one-way change | Previously tested two-to-three-way hostile contact holds until referee ruling. New escalation also holds. |
| B3 context cycling | FAIL | Old neutral ruling resurrects after a three-way ruling and de-escalation. Old triple-way ruling resurrects after diplomacy changes away and back; generates request without new ruling. Neutral retreats and returns legally; previous ruling reused. |
| B3 legacy contextless ruling | PASS unchanged / FAIL after merge | Genuine PR39 ruling loads, still used unchanged, does not clear newly hostile third party. Merging away a named defender leaves obsolete legacy ruling active. |
| B4 malformed explicit lots | PASS | Missing ID, inactive same-source lot, oversized, duplicate aggregate overdraw, wrong-location same-source lot, foreign-owner ready lot in same contact hex, insufficient named quantity by one and surplus by one, and otherwise ready ordinary lot matching no component all held at canonical order. |
| B4 valid duplicate, implicit mount, older requests | PASS | Two duplicate canonical rows totalling original named quantity debit exact aggregate across both sides; no-picks request retains source-first allocation. Real mixed P02F v2 request: 14,461 personnel, 781 implicit paired mounts, 17 picked lots and 3 implicit mount lots, exact debits, replay and conservation. Khand chariot/crew/draught explicit package evidence passes prior unchanged B6 probe. |
| B4 complete named-source omission | FAIL | Remove both picks for one ordinary source from canonical request, leaving picks for other side. The named source is absent and engine silently debits 10 from an unselected ordinary lot instead, rather than holding. |

### M4 remaining defects for Claude

1. **B3a: stale ruling resurrects when context returns to a previous value.** `browser/campaign_play.js:239`, particularly reverse search on hex/turn/context equality. Reproduce `contact-context.cjs` three failing cycles. (a) Record two-sided ruling with neutral present, make neutral hostile to both sides, record three-way ruling, de-escalate both relations back to neutral: the initial two-sided ruling becomes authoritative again. (b) Record three-way ruling, change one hostile relation to neutral and verify it is invalid, then restore hostility: old three-way ruling resurrects and the auto-request bypasses required fresh ruling. (c) Record with neutral present, use actual legal retreat to 1,-1, verify ruling invalid, then march it back to 1,0 in same month: previous ruling is reused. Equality of current snapshot is insufficient for the stated 'only while context is unchanged' lifetime. Bind the ruling to unchanged encounter context history / a replayable contact revision (or equivalent history-aware validation), not just equality with any matching older ruling. Only intervening relevant changes invalidate, not unrelated events elsewhere. No new gameplay values.
2. **B3b: contextless legacy ruling accepts fewer named formations.** Same line, legacy fallback uses subset test rather than ensuring current sides match prior named groups. Reproduce final `contact-context.cjs` check with actual PR39 `campaign_play.js`: two Mordor defenders in contact, record contextless referee ruling, load current runtime; order merge defender b-child into b-army. Old recorded ruling applies even though b-child no longer exists. Preserve loading of genuine contextless rulings; at minimum enforce exact participating group identity rather than subset and conservatively require fresh ruling where the old context cannot establish continuing validity. Contextless records have no complete historical third-party/relations context; do not manufacture certainty.
3. **B4b: no picks for an entire ordinary component silently falls back.** `lb/unified_roster.cjs:145–157`, invoked by `lb/strategic_campaign.cjs:372` via `C.battleOrder`. Reproduce `lot-boundary.cjs` 'entirely missing ordinary source': same-source split/merge actual foot lots for both parties, guided 4+6 picks each, remove both Eregion picks (but retain Mordor picks and requested Eregion ordinary quantity10). Canonical reserve succeeds, debiting 10 from Eregion's unselected first lot, with exact aggregate conservation but wrong physical designation. The existing `mine.length` branch catches shortages only when at least one designated lot matches. Explicit selection mode must require complete coverage for ordinary/explicitly chosen components; permit no-pick fallback only for demonstrably implicit companions (paired mounts, etc.) and true source-only legacy requests, not when a named explicit source has vanished. Preserve valid special package and mount cases.

### M4 core regression passes

All original corrected and earlier re-gate cases pass: physical participants, four-hex reinforcements, neutral own listing, allied third party, garrison and excluded reserves, points/scale and LB/WotR/SBG packet generation, impossible target flagged, one-time quick result, cancel restores physical quantities/stock (not necessarily source lot IDs, as previously documented), post-battle decision/retreat and resumed standing orders, wounds/captives/recovery, source sharing safe hold, train-line cut by enemy, and the mixed 14,461-person reservation. Guided UI handlers tested through existing DOM harness, not manual graphical rendering.

## Gate decision

M3 BLOCKED for intermediate trimmed-save compatibility unless Angus explicitly retires that format; current reconnaissance repair itself passes the requested new cases. M4 BLOCKED for stale ruling resurrection, legacy participant subset, and fully omitted ordinary-source picks. Three underlying defects if grouping the legacy and modern ruling lifecycle as one item; four implementation subitems above. 132/138 distinct probe checks succeeded. Full suite 70/70. Fix or explicitly resolve compatibility, rerun these scripts, then consider P16. No certification of P16 yet; no changed M1/M2 status; no owner decision on numbers or WotR edition.
