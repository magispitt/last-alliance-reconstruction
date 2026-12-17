"""Atomic neutral-aware turn adapter for the two-faction alpha (GAMEPLAY_ASSUMPTION).

Pass neutral_actions={side: 'PASS'|'ATTACK'} for each side moving into an
Independent province. Neutral d6 values are supplied separately as neutral_rolls.
Treaties are pre-negotiated by the scenario; this adapter does not create them.
"""
from copy import deepcopy
from alpha_engine import play_turn
from neutral_policy import NeutralPolicy, enter_neutral


def play_neutral_turn(state, policy, orders, rolls=None, neutral_actions=None, neutral_rolls=None, *, siege_rolls=None):
    """Return (turn_result, new_policy). On error neither input is modified.

    Neutral encounters are resolved before military movement; a failed attack
    stays at origin. Simultaneous entry into one neutral node is rejected rather
    than silently giving one faction priority. Ordinary opposing-army battles
    remain the alpha engine's responsibility.
    """
    candidate = deepcopy(state)
    policy.validate(candidate.control)
    if set(orders)!=set(candidate.armies):
        raise ValueError('Order required for each surviving army')
    # Validate declared movement before a failed neutral attack can rewrite it as HOLD.
    for side,order in orders.items():
        if not isinstance(order,str):
            raise ValueError('Order must be a string')
        if order.startswith('MOVE:') and order[5:] not in candidate.graph[candidate.armies[side][0]]:
            raise ValueError('Nonadjacent move')
    actions = neutral_actions or {}
    dice = neutral_rolls or {}
    if set(actions) - set(orders) or set(dice) - set(actions):
        raise ValueError('Unmatched neutral action or roll')
    targets = {}
    for side, order in orders.items():
        if order.startswith('MOVE:'):
            target = order[5:]
            if candidate.control.get(target) == 'Independent':
                if side not in actions:
                    raise ValueError('Independent entry requires PASS or ATTACK')
                targets[side] = target
            elif side in actions:
                raise ValueError('Neutral action on non-Independent destination')
        elif side in actions:
            raise ValueError('Neutral action requires movement')
    if len(targets) != len(set(targets.values())):
        raise ValueError('Simultaneous neutral entry requires separate battle procedure')
    # A stationary visiting army and an incoming army require a three-party
    # resolution that the two-army engine cannot represent faithfully.
    for side, target in targets.items():
        for other, (position, _) in candidate.armies.items():
            if other != side and position == target:
                raise ValueError('Neutral province already occupied by opposing army')
    revised = dict(orders)
    captures = []
    passages = []
    for side, target in targets.items():
        strength = candidate.armies[side][1]
        new_control, outcome = enter_neutral(policy, candidate.control, target, side,
                                              strength, actions[side], dice.get(side))
        if outcome == 'repelled':
            revised[side] = 'HOLD'
        elif outcome == 'passage':
            passages.append(target)
        else:
            captures.append(target)
    preserve = {n for n,c in candidate.control.items() if c=='Independent' and n not in captures}
    for side,(node,_) in candidate.armies.items():
        if node in preserve and side not in policy.passage.get(node, frozenset()):
            raise ValueError('Army lacks continuing neutral passage')
    result = play_turn(candidate, revised, rolls, preserve_neutral=preserve, siege_rolls=siege_rolls)
    new_policy = NeutralPolicy(
        {p:n for p,n in policy.garrisons.items() if p not in captures},
        {p:v for p,v in policy.passage.items() if p not in captures})
    new_policy.validate(candidate.control)
    result['control'] = dict(candidate.control)
    result['neutral_outcomes'] = {side: ('repelled' if revised[side]=='HOLD' else
                                  'passage' if targets[side] in passages else 'captured')
                                  for side in targets}
    state.__dict__.update(candidate.__dict__)
    return result, new_policy
