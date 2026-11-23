# Nine-sector approach to Mordor: tabletop playtest packet (DRAFT)

**Status:** GAMEPLAY_ASSUMPTION. Not a historical army deployment, province adjacency map, or dated reconstruction. Uses the eight explicitly provisional candidate edges in `03_routes_LAST_ALLIANCE_SOURCE_CANDIDATES.csv`. This is a **manual** Mighty Empires test packet, not yet a JSON replay accepted by `alpha_scenario.py`.

## Board and switches
Core corridor: IM01—NE03—NE05—NE13—MO02—MO01. Optional approach branches: KD02—NE03; GW01—NE05; LO01—NE05. All edges are undirected **for this playtest only**. No lengths, marching rates, or terrain modifiers are historically inferred. Use one turn = one fictional campaign season.

**Evidence switches:** In the strict corridor mode, disable all three C_PARTICIPATION_ONLY branch edges (KD02, GW01, LO01); those are contingent participation hypotheses, not routes. In expanded mode enable one or more, recording which. A_TOPOGRAPHIC_RELATION on NE13—MO02 supports a geographical relationship but **not** an open gate; it is a chokepoint. Every edge remains PROVISIONAL_GAMEPLAY pending original-map verification.

## Player setup (all strength and politics are gameplay choices)
- Good owns IM01 and NE03; army G1 (3 SP) at NE03; depot IM01; 0 tokens.
- Evil owns MO02 and MO01; army E1 (2 SP) at MO02; depot MO01; 0 tokens.
- NE05 and NE13 are Independent and have no armies. For this tabletop trial their neutral garrisons are 0 SP; this is not evidence of unfortified territory. KD02, GW01, LO01 are Independent and remain inactive unless their branches are enabled.
- The two players may agree before starting to allow Good passage through NE05 and NE13, **without changing political control**. Record permission per province and faction. Otherwise entry is a declared attack, which changes political control upon success. The purpose is to compare diplomatic versus conquest routes.
- MO02 is a fortified gate with **two siege markers required**; MO01 is the final objective. The siege marker threshold is a GAMEPLAY_ASSUMPTION, not a siege duration at Morannon or Barad-dûr.

## Explicit manual turn procedure
1. At the start of each turn, count one token per friendly-controlled province connected to the faction depot through friendly provinces. Independents under passage yield zero. No automatic attrition.
2. Each surviving army orders HOLD, MOVE one enabled edge, RECRUIT (two tokens for +1 SP if supplied), or BESIEGE the gate from adjacent NE13. Orders are revealed together. A Good army in Independent NE13 with permission is **not supplied** by NE13; no imaginary income or logistics follows from transit rights.
3. Resolve two-sided conflicts with SP+d6 versus SP+d6. Ties leave positions unchanged. Defeated armies lose one SP and retreat to a legal friendly adjacent province or are removed. For a neutral garrison attack use SP+d6 > garrison SP+3. These are separate game rules, not historical combat estimates.
4. MO02 cannot be entered directly from NE13 while Evil holds it. Instead a supplied besieger at NE13 may place one marker per BESIEGE turn; after two uninterrupted markers MO02 transfers to Good. A defender entering NE13 to attack a besieger interrupts siege progress. A neutral passage treaty alone does not grant supply; therefore a Good army must first conquer and connect NE13 (and NE05) or negotiate a **separate, explicitly recorded supply treaty** before it can besiege. This prevents a silent logistics exploit.
5. An army may not share an Independent province with an enemy army. If both sides order entry into the same Independent node, **pause and record unresolved simultaneous collision** rather than invent a resolution; do not count that turn as a completed playtest. This limitation matches the current engine safeguard.
6. Good wins by controlling MO01 at the end of two consecutive turns. Evil wins by holding MO02 and MO01 through turn eight. Otherwise compare controlled provinces at turn eight; a tie is a draw. These are trial victory conditions, not a narrative claim about S.A. 3441.

## Two reproducible decision branches (without invented dice)
**Diplomatic branch:** With passage at NE05 and NE13, Good can reach NE13 from NE03 in two MOVE orders without annexing either province. It cannot initiate a *supplied* siege from there unless a separate supply treaty is introduced. This exposes the distinction between transit rights and supply access.

**Conquest branch:** Good attacks NE05 and NE13 in successive turns, using separately recorded d6 values and neutral-garrison resolution. If successful, it can trace a friendly path IM01—NE03—NE05—NE13 and then attempt a two-marker siege at MO02. The earliest possible sequence with immediate success is: turn 1 attack NE05, turn 2 attack NE13, turns 3–4 BESIEGE, turn 5 move into MO02 (if required by local siege handling), turn 6 move into MO01, turn 7 hold objective. **This is a conditional minimum-order illustration, not an executed replay or guaranteed outcome.** Evil actions may prevent it.

## Player record sheet (copy for each turn)

| Turn | Enabled optional edges | Good order / die | Evil order / die | NE05 owner | NE13 owner | MO02 siege markers | G/E SP | G/E tokens | Notes / unresolved collision |
|---|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | | |
| 2 | | | | | | | | | |
| 3 | | | | | | | | | |
| 4 | | | | | | | | | |
| 5 | | | | | | | | | |
| 6 | | | | | | | | | |
| 7 | | | | | | | | | |
| 8 | | | | | | | | | |

## Evidence and unresolved integration
- Source ledger: `deliverables/03_routes_LAST_ALLIANCE_SOURCE_CANDIDATES.csv`; its bibliographic references are **not** proof of each specific border crossing.
- Original Tolkien map and text not independently checked in this packet. The five-node engine's current siege and neutral-turn APIs have not been demonstrated together; this manual procedure must not be described as automated.
- Need archive-aware route validator on the exact seed; then implement fortified gateway/supply treaty in the JSON engine and replay deterministic orders. Do not translate any SP into historical headcounts.
