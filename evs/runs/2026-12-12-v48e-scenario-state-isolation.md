# LB v0.48e — scenario state isolation (2026-12-12)

Native manual-play reliability follow-up under the owner-approved manual-first scope. No change to combat rules, historical roster, fantasy rules, AI or strategic state.

Reproduced a defect in v48d: the native game's keyZones, campZones, fatigued and surprised arrays were retained by reference. Editing the caller's configuration after creating a battle could mutate a live game and break reproducible manual save/replay. Editing the state could also mutate the caller's configuration. Other scenario metadata already had independent copies. Clone the four arrays on creation, preserving existing defaults and legal input checks.

Validation: the first new isolation assertion failed on unchanged v48d source, as expected. With the patch, four additional tests pass (both directions of isolation, manual session export stability and exact replay after external config edits). All 253 previously recorded representative checks rerun successfully together with these four (257 total), using repository source in a JavaScript tool runtime, not CI or a local Node process. No historical batch simulation rerun; no changes to tactical outcomes expected for non-mutated valid inputs, but not independently asserted.

The owner-supplied Lost Battles PDF was unavailable in the current conversation, Project/Library title search and prior-context retrieval. The source-dependent 11 partial clauses remain partial; no additional Cannae turns reconstructed. Resume direct source audit when the original PDF is available. All changes use [skip ci]; no workflows manually triggered.

Run: `node evs/lb/verify_v48e.cjs`.
