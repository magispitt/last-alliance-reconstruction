# Alpha scenario A: Four-province supply corridor (DRAFT)
**Classification: GAMEPLAY_ASSUMPTION.** This scenario is a test fixture, NOT a Middle-earth geographical or military reconstruction. Do not map A/B/C/D to historical provinces or convert SP into troop counts.

## Setup
- Graph: A—B—C—D, undirected; no other edges.
- Good: controls A and B; depot A; one army at B with 3 strength points (SP).
- Evil: controls C and D; depot D; one army at C with 2 SP.
- Both treasuries begin with 0 abstract supply tokens; no forts.
- One abstract season per turn. One order per surviving army: HOLD, RECRUIT, or MOVE to one adjacent node.
- For the tutorial, dice are predetermined. Normal play uses two independent d6.
- Win by holding the enemy depot for two consecutive end-of-turn checks; otherwise after turn eight compare province counts, tie = draw.

## Reproducible four-turn worked example
| Turn | Good order | Evil order | Dice G/E | Income G/E | Outcome |
|---|---|---|---|---|---|
| 1 | MOVE:C | HOLD | 4 / 3 | 2 / 2 | Good wins 7–5, captures C; Evil retreats to D with 1 SP |
| 2 | HOLD | HOLD | none | 3 / 1 | Good maintains A–B–C supply path |
| 3 | MOVE:D | HOLD | 6 / 1 | 3 / 1 | Good wins 9–2, captures D; Evil eliminated (1 SP → 0) |
| 4 | HOLD | no surviving army | none | 4 / 0 | Good has held Evil depot for two consecutive checks and wins |

The table's battle score is SP + d6, not a historical combat formula. Income occurs at the **start** of the turn, before conquest. The end-of-turn victory streak for Good is 0,0,1,2. No supply is automatically lost to troop consumption in this first test.

## Test instructions
From a repository checkout run:
```bash
python3 scripts/test_alpha_engine.py
python3 scripts/test_alpha_rules.py
python3 scripts/validate_research.py
```
`scripts/alpha_engine.py` implements this small subset, including movement, recruitment, battle, retreat, connectivity, income, depot victory and eight-turn draw. It does NOT yet implement multi-army simultaneous conflicts, sieges, fortifications, diplomacy, realistic geography or historical scenario force allocations.

## Explicit rule gaps found
1. The prose alpha says income belongs to every connected controlled province; the engine implements this, but besieged provinces are not represented yet.
2. A defender can lose its last SP and be removed; the engine allows the victor to occupy its destination.
3. A defeated army retreating to its starting position is allowed only if that position is friendly and not captured; otherwise the engine chooses the lexicographically first friendly adjacent node or eliminates it.
4. The prose draft permits multiple armies and edge-crossing battles; this engine is intentionally limited to one army per faction and must not be represented as full M4 completion.
5. Recruitment occurs at the current supplied army location, not necessarily at a depot. This is a gameplay convention requiring a future explicit choice.
6. Unsupported orders are rejected rather than silently executed.

## Next implementation gates
- Make order resolution transactional: invalid second-side orders must not change income/tokens.
- Test edge crossings, contested neutrals and all retreat cases before scaling beyond one army per side.
- Keep all route edges for the 74 real subregions blank until individually grounded; any provisional playable links must be explicitly flagged as fictional scenario connections.
