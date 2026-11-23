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

def connected(s, side, node):
    depot=s.depots[side]
    if s.control.get(depot)!=side or s.control.get(node)!=side: return False
    seen={depot}; q=deque([depot])
    while q:
        for n in s.graph[q.popleft()]:
            if n not in seen and s.control.get(n)==side: seen.add(n); q.append(n)
    return node in seen

def income(s):
    return {side:sum(connected(s,side,n) for n in s.graph) for side in s.depots}

def play_turn(s, orders, rolls=None):
    """Atomic turn: any invalid order or roll leaves the original state unchanged."""
    candidate=deepcopy(s)
    result=_apply_turn(candidate, orders, rolls)
    # Commit only after all validation and resolution succeeded.
    s.graph=candidate.graph
    s.control=candidate.control
    s.armies=candidate.armies
    s.depots=candidate.depots
    s.tokens=candidate.tokens
    s.turn=candidate.turn
    s.streak=candidate.streak
    s.winner=candidate.winner
    return result

def _apply_turn(s, orders, rolls=None):
    """One army per side; orders HOLD, RECRUIT, MOVE:<adjacent>. Deterministic dice."""
    if s.winner is not None: raise ValueError('Game finished')
    validate_graph({k:sorted(v) for k,v in s.graph.items()})
    if set(s.control)!=set(s.graph): raise ValueError('Control must cover all provinces')
    if any(p not in s.graph for p,_ in s.armies.values()): raise ValueError('Army outside graph')
    if set(orders)!=set(s.armies): raise ValueError('Order required for each surviving army')
    previous=dict(s.armies); gained=income(s)
    for side,value in gained.items(): s.tokens[side]+=value
    destinations={}
    for side,order in orders.items():
        pos,sp=previous[side]
        if order=='HOLD': destinations[side]=pos
        elif order=='RECRUIT':
            if not connected(s,side,pos) or s.tokens[side]<2: raise ValueError('Recruit requires supply and two tokens')
            s.tokens[side]-=2; s.armies[side]=(pos,sp+1); destinations[side]=pos
        elif order.startswith('MOVE:'):
            dest=order[5:]
            if dest not in s.graph[pos]: raise ValueError('Nonadjacent move')
            destinations[side]=dest
        else: raise ValueError('Unknown order')
    g,e=destinations.get('Good'),destinations.get('Evil')
    conflict=g is not None and e is not None and (g==e or (g==previous['Evil'][0] and e==previous['Good'][0]))
    battle=None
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
            s.armies[side]=(dest,s.armies[side][1]); s.control[dest]=side
    s.turn+=1
    for side in s.depots:
        enemy='Evil' if side=='Good' else 'Good'
        s.streak[side]=s.streak[side]+1 if s.control[s.depots[enemy]]==side else 0
        if s.streak[side]>=2: s.winner=side
    if s.turn==8 and s.winner is None:
        counts={side:sum(v==side for v in s.control.values()) for side in s.depots}
        s.winner=max(counts,key=counts.get) if counts['Good']!=counts['Evil'] else 'Draw'
    return {'turn':s.turn,'income':gained,'battle':battle,'control':dict(s.control),
            'armies':dict(s.armies),'tokens':dict(s.tokens),'winner':s.winner}
