# Three-layer Middle-earth campaign design — owner-approved direction, draft interfaces

## Scope and authority
2026-11-29 owner approved the strategic Mighty Empires / mass battle War of the Ring / tactical Strategy Battle Game stack and persistent interaction between layers. The Last Alliance (S.A. 3429–3441) is the first setting; future War of the Ring and other conflicts should use the same rules interfaces with different setting data. The prior eight-battle fan-fiction campaign is excluded from scenario construction, rules design, historical evidence and numerical calibration. Retain the old file only as archive if already present; do not delete it. Use Tolkien evidence and actual published game rules, not invented quotations or profiles. Exact source now identified as original Mighty Empires (Games Workshop, 1990); audited page images and recorded source manifest. See `deliverables/04_ME1990_RULES_AUDIT.md` and adaptation ledger. Calendar retains six monthly campaigning turns followed by winter administration. Draft multiple-banner monthly engine now sequences seven phases per player, subsistence/scouting/movement and pending contacts. A draft persistent battle transaction now applies externally adjudicated campaign SP outcomes for field battles and SBG detachments, with retreat/occupation and siege handoff. Persistent siege draft now supports investment across months, garrison shelter, battery, external assault outcomes, starvation losses, surrender and relief, with siege state carried to winter boundary. Draft winter administration now includes funded winter upkeep, connected revenue, bounded recruitment, temporary-loss recovery, local stockpiles, baggage and limited deployment. Six other winter phases are explicitly deferred; tactical conversion, hero outcomes, full siege rules, reorganisation and other mechanisms remain incomplete; see `deliverables/05_ME1990_3429_BANNER_EXERCISE_NOTES.md`. No full rules conformance claimed.

## Separation of reusable mechanics and setting data
- Rules foundation: versioned published edition and explicit adaptation ledger (source/page, original mechanism in short paraphrase, retain/adapt/replace/defer, reason, implementation, test).
- Reusable campaign state: clock, stable polity/province/route/army/unit/hero identifiers, ownership vs occupation, diplomacy, resources, logistics, orders and battle history. A province source sector is not automatically a playable hex. Map tiles can subdivide sectors only with conservation of source quantities and explicit provenance.
- Setting pack: time range, map topology, terrain and routes, initial control, faction availability, army/economic comparator source links, events, named leaders, objectives, and conditional setup choices. Last Alliance data never hard-coded into the generic mechanics.
- Tactical adapter: match the actual WotR or SBG edition and its published roster/formation conventions; game-specific points and campaign strength points are separate from physical headcount. No fixed conversion adopted yet.

## Persistent battle transaction (partially implemented draft interface, not published rules)

Working core in `scripts/me1990_battles.py`; see `deliverables/04_ME1990_BATTLE_TRANSACTION_DRAFT.md` for current constraints. Hero snapshots, troop-specific conversion, autonomous battle outcomes, recovery and full siege mechanics are not yet implemented.
1. Campaign engine creates a battle ID with unique participant unit IDs, location, initial strength and hero state snapshots, objectives and resolver selection (WotR, SBG, or abstract auto-resolution).
2. Reserve only the committed contingents; uncommitted soldiers/units remain available for other legal orders. Avoid using a whole army in two simultaneous battles. SBG may commit a smaller detachment; the remainder remains represented in the parent army.
3. Resolve at the chosen layer; return outcomes keyed by the same battle and participant IDs, surviving strength, permanent losses, prisoners/dispersed if modeled, hero status, retreat/control outcomes and any explicitly declared objective effects. Exact mapping from tabletop losses to strategic losses is a house-rule decision after rules audit.
4. Validate and apply the result atomically to the persistent state. Reject unknown participant IDs, negative quantities, invented reinforcements, invalid retreat/control, double resolution and conflicting reservations. Every allocated unit must reconcile to survivors + permanent losses + any separately accounted temporary removals (mutually exclusive). Never double-count losses from a follow-on SBG action; it consumes only already surviving participants.
5. Release reservations, record battle history and resume the strategic turn. No automatic reset to standalone 3434/3441 budgets. Recruitment is a separate resource/manpower transaction.

## Acceptance cases
- Two independent armies of the same faction retain distinct identity, position and strength.
- One WotR engagement and one SBG detachment can affect the same persistent army across turns, with conservation of resources/strength and a single hero record.
- Replay of an already applied result is rejected without mutating state.
- A temporary removal does not count as permanent loss unless a later explicit resolution changes it.
- A rejected outcome leaves all campaign state unchanged.
- Replace Last Alliance setting pack with a small synthetic test setting without editing shared rules.

## Rules intake
Store only authorized source copies in private repository, with original filename, edition/year if established, file size, hash and page references. Never claim ingestion without verifying exact remote bytes; Git's normal per-file 100 MiB limit is not a guarantee that the current connector can transfer binary content. If the PDF is unavailable or transfer is blocked, record exact blocker and use a direct owner upload/checkout as appropriate. Do not recreate the source from general knowledge. Audit campaign turns, tiles, settlements, armies, movement, exploration, battles, winter/economy, sieges, diplomacy and victory only if the supplied rules actually contain them. This list is an audit checklist, not a statement of their contents.

## Map and movement
Owner-directed Idraluna nominal 12-mile grid supersedes independent scale search. Use original terrain and edge topology as a working source, correct Second Age content explicitly, distinguish existing economic cell IDs from map grid IDs, and calibrate march-days before adopting multi-edge movement. See `docs/ME1990_GRID_AND_MOVEMENT_DIRECTION.md`.

## Priorities
Construction-first (~2 construction/validation sessions per targeted historical research session). Opening Gondor theatre before full map, then reusable rules, economy and actual campaign play. Great Armament comparisons retained as conditional external checks, not a hard cap or reason to delay alpha. All historical numeric baseline changes still require separate review; game-specific assumptions must be labelled.
