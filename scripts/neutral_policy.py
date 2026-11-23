#!/usr/bin/env python3
"""Neutral province encounters and temporary passage treaties (GAMEPLAY_ASSUMPTION).

Pure functions: callers must commit returned state only after validating an entire turn.
No neutral troop numbers or diplomacy rules are historical assertions.
"""
from dataclasses import dataclass
from typing import Mapping

SIDES = frozenset(('Good', 'Evil'))

@dataclass(frozen=True)
class NeutralPolicy:
    garrisons: Mapping[str, int]
    passage: Mapping[str, frozenset[str]]

    def validate(self, control: Mapping[str, str]) -> None:
        if any(p not in control or control[p] != 'Independent' or type(n) is not int or n < 0
               for p, n in self.garrisons.items()):
            raise ValueError('Garrisons must be nonnegative integers in Independent provinces')
        if any(p not in control or control[p] != 'Independent' or not isinstance(sides, (set, frozenset))
               or not sides <= SIDES for p, sides in self.passage.items()):
            raise ValueError('Passage grants must name Independent provinces and valid sides')


def enter_neutral(policy: NeutralPolicy, control: Mapping[str, str], province: str,
                  side: str, strength: int, action: str, roll: int | None = None):
    """Return (new_control, outcome) without mutating inputs.

    PASS: requires a pre-existing grant; leaves Independent political control and
    garrison intact. The army may traverse but cannot recruit or draw local income.
    ATTACK: compare army strength + d6 against garrison strength + fixed defense 3.
    Strictly greater wins; ties repel. On success province changes political control.
    Defeat does not inflict speculative losses: caller must decide retreat separately.
    """
    policy.validate(control)
    if side not in SIDES or type(strength) is not int or strength < 1:
        raise ValueError('Invalid entering army')
    if province not in control or control[province] != 'Independent':
        raise ValueError('Target is not Independent')
    if action == 'PASS':
        if roll is not None or side not in policy.passage.get(province, frozenset()):
            raise ValueError('No passage grant or unexpected combat roll')
        return dict(control), 'passage'
    if action != 'ATTACK' or type(roll) is not int or not 1 <= roll <= 6:
        raise ValueError('Attack requires integer d6')
    victory = strength + roll > policy.garrisons.get(province, 0) + 3
    updated = dict(control)
    if victory:
        updated[province] = side
    return updated, 'captured' if victory else 'repelled'


def grant_passage(policy: NeutralPolicy, control: Mapping[str, str], province: str,
                  side: str) -> NeutralPolicy:
    """Explicit negotiated treaty action; no automatic allegiance change."""
    policy.validate(control)
    if province not in control or control[province] != 'Independent' or side not in SIDES:
        raise ValueError('Treaty requires an Independent province and a valid side')
    grants = {p: frozenset(v) for p, v in policy.passage.items()}
    grants[province] = grants.get(province, frozenset()) | {side}
    return NeutralPolicy(dict(policy.garrisons), grants)


def revoke_passage(policy: NeutralPolicy, control: Mapping[str, str], province: str,
                   side: str) -> NeutralPolicy:
    policy.validate(control)
    if province not in control or control[province] != 'Independent' or side not in SIDES:
        raise ValueError('Invalid treaty revocation')
    grants = {p: frozenset(v) for p, v in policy.passage.items()}
    grants[province] = grants.get(province, frozenset()) - {side}
    return NeutralPolicy(dict(policy.garrisons), grants)
