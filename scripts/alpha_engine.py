#!/usr/bin/env python3
"""Deterministic configurable-graph alpha engine. All numbers GAMEPLAY_ASSUMPTION."""
from collections import deque
from copy import deepcopy
from dataclasses import dataclass, field
from province_graph import validate_graph

GRAPH = {'A': {'B'}, 'B': {'A','C'}, 'C': {'B','D'}, 'D': {'C'}}

@dataclass
class State:
    graph: dict = field(default_factory=lambda: {k:set(v) for k,v in GRAPH.items()})
    control: dict = field(default_factory=lambda: {'A':'Good','B':'Good','C':'Evil','D':'Evil'})
    armies: dict = field(default_factory=lambda: {'Good':('B',3),'Evil':('C',2)})
    depots: dict = field(default_factory=lambda: {'Good':'A','Evil':'D'})
    tokens: dict = field(default_factory=lambda: {'Good':0,'Evil':0})
    turn: int = 0
    streak: dict = field(default_factory=lambda: {'Good':0,'Evil':0})
    winner: str | None = None
    supply_treaties: dict = field(default_factory=dict)
    fortifications: dict = field(default_factory=dict)
    siege: dict = field(default_factory=dict)  # side -> (target, consecutive markers)

def connected(s, side, node):
    depot=s.depots[side]
    def permitted(n):
        return s.control.get(n)==side or (s.control.get(n)=='Independent' and
                side in s.supply_treaties.get(n, ()))
    if s.control.get(depot)!=side or not permitted(node): return False
    seen={depot}; q=deque([depot])
    while q:
        for n in s.graph[q.popleft()]:
            if n not in seen and permitted(n): seen.add(n); q.append(n)
    return node in seen

def income(s):
    return {side:sum(s.control[n]==side and connected(s,side,n) for n in s.graph) for side in s.depots}

def play_turn(s, orders, rolls=None, *, preserve_neutral=(), siege_rolls=None):
    """Atomic turn: any invalid order or roll leaves the original state unchanged."""
    candidate=deepcopy(s)
    result=_apply_turn(candidate, orders, rolls, set(preserve_neutral), siege_rolls)
    s.__dict__.update(candidate.__dict__)
    return result

def _apply_turn(s, orders, rolls, preserve_neutral, siege_rolls):
    """One army per side; orders HOLD, RECRUIT, MOVE:<adjacent>. Deterministic dice."""
    if s.winner is not None: raise ValueError('Game finished')
    validate_graph({k:sorted(v) for k,v in s.graph.items()})
    if set(s.control)!=set(s.graph): raise ValueError('Control must cover all provinces')
    if any(p not in s.graph for p,_ in s.armies.values()): raise ValueError('Army outside graph')
    if set(orders)!=set(s.armies): raise ValueError('Order required for each surviving army')
    sides=set(s.depots)
    if any(s.control.get(n)!='Independent' or not isinstance(grants,(set,frozenset))
           or not grants <= sides for n,grants in s.supply_treaties.items()):
        raise ValueError('Supply treaty must name Independent province and valid sides')
    if any(n not in s.graph or type(v) is not int or v<1 for n,v in s.fortifications.items()):
        raise ValueError('Invalid fortification')
    if not preserve_neutral <= {n for n,c in s.control.items() if c=='Independent'}:
        raise ValueError('Invalid neutral preservation')
    previous=dict(s.armies)
    start_supplied={side:connected(s,side,pos) for side,(pos,_) in previous.items()}
    gained=income(s)
    for side,value in gained.items(): s.tokens[side]+=value
    destinations={}
    attempts={}
    for side,order in orders.items():
        pos,sp=previous[side]
        if not isinstance(order,str): raise ValueError('Order must be a string')
        if order=='HOLD': destinations[side]=pos
        elif order=='RECRUIT':
            if s.control[pos]!=side or not start_supplied[side] or s.tokens[side]<2: raise ValueError('Recruit requires supply and two tokens')
            s.tokens[side]-=2; s.armies[side]=(pos,sp+1); destinations[side]=pos
        elif order.startswith('MOVE:'):
            dest=order[5:]
            if dest not in s.graph[pos]: raise ValueError('Nonadjacent move')
            if dest in s.fortifications and s.control[dest] not in (side,'Independent'):
                raise ValueError('Enemy fortification requires BESIEGE')
            destinations[side]=dest
        elif order.startswith('BESIEGE:'):
            dest=order[8:]
            if dest not in s.graph[pos] or dest not in s.fortifications or s.control[dest] not in sides-{side}:
                raise ValueError('Siege requires adjacent enemy fortification')
            destinations[side]=pos
            attempts[side]=dest
        else: raise ValueError('Unknown order')
    if len(attempts)>1:
        raise ValueError('Simultaneous sieges not supported in alpha')
    g,e=destinations.get('Good'),destinations.get('Evil')
    conflict=g is not None and e is not None and (g==e or (g==previous['Evil'][0] and e==previous['Good'][0]))
    battle=None
    if not conflict and rolls is not None:
        raise ValueError('Unexpected battle rolls')
    if conflict:
        if not rolls or set(rolls)!={'Good','Evil'} or any(type(r) is not int or not 1<=r<=6 for r in rolls.values()):
            raise ValueError('Both integer d6 rolls required')
        scores={side:s.armies[side][1]+rolls[side] for side in rolls}
        if scores['Good']==scores['Evil']:
            destinations={side:previous[side][0] for side in orders}; battle='tie'
        else:
            victor=max(scores,key=scores.get); loser='Evil' if victor=='Good' else 'Good'
            battle=victor; remaining=s.armies[loser][1]-1
            retreat=previous[loser][0]
            if retreat==destinations[victor] or s.control.get(retreat)!=loser:
                choices=sorted(n for n in s.graph[retreat] if s.control.get(n)==loser and n!=destinations[victor])
                retreat=choices[0] if choices else None
            if remaining<=0 or retreat is None:
                s.armies.pop(loser); destinations.pop(loser)
            else:
                s.armies[loser]=(retreat,remaining); destinations[loser]=retreat
    for side,dest in destinations.items():
        if side in s.armies:
            s.armies[side]=(dest,s.armies[side][1])
            if dest not in preserve_neutral:
                s.control[dest]=side
    s.supply_treaties={n:v for n,v in s.supply_treaties.items() if s.control[n]=='Independent'}
    old_siege=s.siege
    s.siege={}
    siege_outcomes={}
    used_siege_rolls=False
    for side,target in attempts.items():
        pos=previous[side][0]
        enemy='Evil' if side=='Good' else 'Good'
        if (battle is not None or side not in s.armies or s.armies[side][0]!=pos
                or s.control[target]!=enemy):
            siege_outcomes[side]='interrupted'
            continue
        if not start_supplied[side] or not connected(s,side,pos):
            siege_outcomes[side]='unsupplied'
            continue
        prior=old_siege.get(side)
        markers=(prior[1] if prior and prior[0]==target else 0)+1
        if markers<s.fortifications[target]:
            s.siege[side]=(target,markers)
            siege_outcomes[side]='progress'
            continue
        if enemy in s.armies and s.armies[enemy][0]==target:
            if not siege_rolls or set(siege_rolls)!=sides or any(type(v) is not int or not 1<=v<=6 for v in siege_rolls.values()):
                raise ValueError('Occupied fortification assault requires both integer d6 rolls')
            used_siege_rolls=True
            attack=s.armies[side][1]+siege_rolls[side]
            defense=s.armies[enemy][1]+siege_rolls[enemy]
            if attack<=defense:
                if attack<defense:
                    strength=s.armies[side][1]-1
                    if strength: s.armies[side]=(pos,strength)
                    else: del s.armies[side]
                siege_outcomes[side]='repelled' if attack<defense else 'tie'
                continue
            strength=s.armies[enemy][1]-1
            retreats=sorted(n for n in s.graph[target] if s.control[n]==enemy and n!=pos)
            if strength and retreats: s.armies[enemy]=(retreats[0],strength)
            else: del s.armies[enemy]
        s.control[target]=side
        siege_outcomes[side]='captured'
    if siege_rolls is not None and not used_siege_rolls:
        raise ValueError('Unexpected siege rolls')
    for side in old_siege:
        if side not in attempts: siege_outcomes[side]='abandoned'
    s.turn+=1
    for side in s.depots:
        enemy='Evil' if side=='Good' else 'Good'
        s.streak[side]=s.streak[side]+1 if s.control[s.depots[enemy]]==side else 0
        if s.streak[side]>=2: s.winner=side
    if s.turn==8 and s.winner is None:
        counts={side:sum(v==side for v in s.control.values()) for side in s.depots}
        s.winner=max(counts,key=counts.get) if counts['Good']!=counts['Evil'] else 'Draw'
    return {'turn':s.turn,'income':gained,'battle':battle,'control':dict(s.control),
            'armies':dict(s.armies),'tokens':dict(s.tokens),'winner':s.winner,
            'siege':{side:list(v) for side,v in s.siege.items()},'siege_outcomes':siege_outcomes,
            'next_income':income(s)}
