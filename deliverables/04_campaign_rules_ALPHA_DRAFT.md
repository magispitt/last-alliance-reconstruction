# Last Alliance strategic campaign — alpha rules v0.1 (DRAFT)

**Classification:** All numeric game mechanics below are GAMEPLAY_ASSUMPTION, not historical estimates. Step3Q/Step4D remain frozen. Historical deployments, routes, supply throughput and attrition remain UNKNOWN.

## Materials and scope
Players control Good and Evil; Independent provinces begin neutral. Each needs province IDs, an undirected adjacency graph, army strength points (SP), abstract supply tokens, and d6 dice. The 74 source-seed IDs are NOT a verified map. Until geographical edges are sourced, use only the abstract four-node tutorial below. Inactive preset provinces cannot recruit, produce supply or be traversed.

## One strategic turn (one fictional game season)
1. **Income:** Each controlled, active, non-besieged province connected through friendly active provinces to a friendly depot earns one abstract supply token.
2. **Orders:** Each army secretly chooses HOLD, MOVE one edge, or BESIEGE an adjacent enemy fort. A controlled, supplied province may RECRUIT once per turn: spend two tokens to gain one SP. All costs and rates are GAMEPLAY_ASSUMPTIONS.
3. **Movement:** Reveal orders simultaneously. One edge per army per turn. Entering unoccupied neutral or hostile provinces changes control; opposing armies entering the same province or crossing the same edge fight before control changes. A siege alone does not transfer control.
4. **Battle:** Both sides roll d6 and add SP. Higher total wins; tied scores leave positions unchanged without losses. The loser loses one SP (minimum zero) and retreats to the lexicographically first uncontested friendly adjacent active province; if none exists, it is eliminated. The winner loses no SP. These are game abstractions, not historical casualty rates.
5. **Siege:** A supplied BESIEGE order by an adjacent army adds one progress marker. At two markers, the fort capitulates. Relief resets markers. This is not a historically asserted siege duration.
6. **Supply:** An army is supplied if its province connects through friendly-controlled active provinces to its depot. Unsupplied armies cannot recruit or advance a siege but incur NO automatic invented attrition.
7. **Victory:** Scenario objectives are checked after supply. In tutorial, holding enemy depot at the end of two consecutive turns wins; otherwise after eight turns, more controlled provinces wins, ties draw.

## Further resolution rules
- Multiple friendly armies combine SP in combat but retain separate orders.
- If two armies contest a neutral province, resolve battle before assigning control.
- If opposing armies exchange locations along the same edge, fight once on the edge; winner advances, loser retreats to its starting province if friendly and uncontested, else is removed.
- A zero-SP army is removed.
- Economic tGVE/year and cereal tonnes are NEVER directly converted into game tokens or SP.
- Political alignment from historical datasets remains unchanged even if a province changes control.

## Fully specified tutorial (FICTIONAL graph, not Middle-earth geography)
Graph A–B–C–D. Good depot A, controls A/B, army at B (3 SP); Evil depot D, controls C/D, army at C (2 SP). Both start with zero tokens, no forts. Turn 1 each side earns two tokens. Each could recruit 1 SP for two tokens in its supplied depot. In the sample both decline recruitment: Good orders MOVE B→C, Evil HOLD C. Specified rolls Good=4, Evil=3 produce scores 7 versus 5; Good wins and occupies C, Evil falls to 1 SP and retreats to D. Good now has a friendly A–B–C supply path. This demonstrates mechanics, not historical deployment.

## Campaign integration gates
A verified map and sourced routes must replace this graph for a geographical campaign. Phase-specific army strengths for 3429, 3434 and 3441 remain UNKNOWN; SP is an abstract gameplay layer. Preserve separate historical provenance for each route and mark speculative edges as toggleable scenarios. Do not tune historical troop counts to balance gameplay.
