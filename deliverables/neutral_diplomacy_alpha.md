# Independent garrison and passage: draft playable subsystem

**Classification: GAMEPLAY_ASSUMPTION throughout.** No claim that Dagorlad (NE13) had a historical neutral garrison, treaty, or any particular troop strength. This is an isolated subsystem, not yet integrated into the eight-turn `alpha_engine.py` state machine.

## Play procedure

1. Mark each Independent province's abstract garrison strength (default 0); a scenario author chooses any nonzero value as a discretionary game parameter.
2. Diplomatic passage is an explicit grant for one named side and province, not a change of political allegiance. The GM may grant or revoke passage as a scenario action; no historical success probability is implied.
3. When an army enters a neutral province with permission, select PASS. It may transit without conquering; it receives no income or recruitment from that province.
4. Without permission, resolve ATTACK: attacking army strength + d6 versus neutral garrison strength + 3 fixed defense. Strictly greater captures; tie or lower repels. The fixed 3 is a game rule, not a historical fortification or troop ratio.
5. No automatic historical casualty, retreat, upkeep or diplomacy cost is inferred. The main engine must decide legal retreat and movement order when this module is integrated. After capture, any stale neutral treaties/garrison entries must be cleared before revalidating policy.

## Reproducible sample

Run from repository root:

```sh
PYTHONPATH=scripts python3 -m unittest -v scripts/test_neutral_policy.py
python3 scripts/neutral_walkthrough.py
```

Sample: GO01 Good, NE13 Independent (garrison 2), MO02 Evil. Good receives passage through NE13; political ownership stays Independent. Treaty is revoked. Good army strength 3 attacks with roll 2: 3+2=2+3, so repelled. A second attack with roll 3: 3+3>2+3, so Good captures NE13. The sample is an **illustrative sequence**, not a full campaign turn or a historical event.

## Sensitivity

With attacker strength 3 and fixed defense 3, the minimum winning d6 roll is garrison strength + 1. Thus garrison 0 wins on 1–6 (6/6), garrison 2 wins on 3–6 (4/6), and garrison 6 cannot be defeated by a single such attack (0/6). These are game probabilities, not historical military estimates.

## Known integration blockers

The existing engine has one army per side, and its `MOVE` automatically changes ownership. To support PASS, it must separately track army location versus political control and specify movement when a permitted army coexists with another faction's forces. The pure policy functions intentionally do not mutate a live turn state. Integrate only after atomicity and collision tests are specified.
