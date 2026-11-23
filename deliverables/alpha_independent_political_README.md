# Independent political control — alpha playtest branch

**Classification:** GAMEPLAY_ASSUMPTION. This is a fictional five-node rules test, not a map or army reconstruction of S.A. 3429.

Run from repository root:

```sh
python scripts/test_independent_political_control.py
python scripts/alpha_scenario.py deliverables/alpha_independent_political_scenario.json
```

## Setup and decisions

A—B—C—D with spur B—X. Good owns A/B and fields strength 3 at B, depot A. Evil owns D and fields strength 2 at D, depot D. C and X are **Independent** political territories, not automatically Evil. No independent army is postulated. The route edges are explicitly fictional.

The two belligerents may enter an Independent territory under current prototype rules. This is **occupation by a player army**, not evidence that local inhabitants willingly join that player. The occupied province changes controller; an unoccupied Independent province (X) stays Independent. Neither belligerent receives supply income from X while it remains Independent. Captured land contributes supply only from the next turn's income phase. Neutral diplomacy, militia, garrisons, resistance, and autonomy are **NOT YET IMPLEMENTED**; do not infer that historical independent peoples were defenseless.

## Deterministic turn sequence

| Turn | Good order | Evil order | Dice Good/Evil | Battle | Good/Evil income | Good/Evil end tokens | C / D / X control |
|---|---|---|---|---|---|---|---|
| 1 | MOVE:C | MOVE:C | 5 / 2 | Good | 2 / 1 | 2 / 1 | Good / Evil / Independent |
| 2 | HOLD | HOLD | — | None | 3 / 1 | 5 / 2 | Good / Evil / Independent |
| 3 | MOVE:D | HOLD | 6 / 1 | Good | 3 / 1 | 8 / 3 | Good / Good / Independent |
| 4 | HOLD | — | — | None | 4 / 0 | 12 / 3 | Good / Good / Independent |

Good wins at turn 4 by holding the enemy depot for two consecutive turns. All strengths, dice and tokens are game-only. This result was independently recalculated using a JavaScript implementation of the documented engine transitions; the committed Python regression is wired into GitHub Actions but its actual run status has not been confirmed.

## Model boundary

The frozen Step3Q/Step4D Good/Evil/Independent populations, grain proxies and army comparisons are **unchanged** in Minimal, Central and Maximal. Political control of the fictional X/C test provinces has no numerical connection to those estimates. Before any real-region deployment, use actual archive owner IDs and separate province ownership from allegiance, military occupation, diplomacy and combat forces.

## Next design gate

Introduce optional Independent garrisons and nonviolent passage/diplomacy choices with explicit gameplay classifications, and test that no automatic neutral-to-Evil conversion or free manpower transfer occurs. Then use archived regional ownership and individually evidenced routes for the first real-sector scenario.
