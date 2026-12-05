#!/usr/bin/env python3
"""Replay versioned tutorial scenarios; scenario data are GAMEPLAY_ASSUMPTION."""
import json
import sys
from pathlib import Path
from alpha_engine import State, play_turn
from province_graph import validate_graph, validate_provenance
from neutral_policy import NeutralPolicy
from neutral_turn import play_neutral_turn

REQUIRED={'id','classification','graph','initial','turns','expected_winner'}
SIDES={'Good','Evil'}
POLITICAL_CONTROL=SIDES|{'Independent'}

def replay(path):
    obj=json.loads(Path(path).read_text(encoding='utf-8'))
    if not REQUIRED <= obj.keys(): raise ValueError('Missing scenario fields')
    if obj['classification']!='GAMEPLAY_ASSUMPTION': raise ValueError('Scenario must be explicitly classified')
    graph=validate_graph(obj['graph'])
    if 'route_provenance' in obj:
        validate_provenance(graph,obj['route_provenance'])
    elif any(not node.startswith('TUTORIAL_') for node in graph) and set(graph)!={'A','B','C','D'}:
        raise ValueError('Non-tutorial graph requires explicit route provenance')
    init=obj['initial']
    if set(init['depots'])!=SIDES or set(init['armies'])!=SIDES: raise ValueError('Two starting sides required')
    if set(init['control'])!=set(graph): raise ValueError('Every province needs an owner')
    if set(init['control'].values())-POLITICAL_CONTROL: raise ValueError('Unsupported political controller')
    if any(p not in graph or init['control'][p]!=side for side,p in init['depots'].items()): raise ValueError('Depot ownership mismatch')
    armies={side:(a['province'],a['strength']) for side,a in init['armies'].items()}
    if any(not isinstance(strength,int) or isinstance(strength,bool) or strength<1 or province not in graph or init['control'][province]!=side for side,(province,strength) in armies.items()):
        raise ValueError('Invalid starting army')
    s=State(graph=graph,control=dict(init['control']),armies=armies,depots=dict(init['depots']))
    s.fortifications=dict(obj.get('fortifications',{}))
    s.supply_treaties={p:frozenset(sides) for p,sides in obj.get('supply_treaties',{}).items()}
    neutral = None
    if 'neutral_policy' in obj:
        raw = obj['neutral_policy']
        if set(raw) != {'garrisons','passage'}:
            raise ValueError('Neutral policy requires garrisons and passage')
        neutral = NeutralPolicy(raw['garrisons'],
                                {p:frozenset(sides) for p,sides in raw['passage'].items()})
        neutral.validate(s.control)
    trace=[]
    for i,step in enumerate(obj['turns'],1):
        if neutral is None:
            if 'neutral_actions' in step or 'neutral_rolls' in step:
                raise ValueError('Neutral actions require neutral_policy')
            result=play_turn(s,step['orders'],step.get('rolls'),siege_rolls=step.get('siege_rolls'))
        else:
            result,neutral=play_neutral_turn(s,neutral,step['orders'],step.get('rolls'),
                                              step.get('neutral_actions'),step.get('neutral_rolls'),siege_rolls=step.get('siege_rolls'))
            if 'expect_neutral_outcomes' in step and result['neutral_outcomes']!=step['expect_neutral_outcomes']:
                raise AssertionError(f'Turn {i} neutral outcome mismatch')
            if 'expect_control' in step and result['control']!=step['expect_control']:
                raise AssertionError(f'Turn {i} control mismatch')
        if result['turn']!=i: raise AssertionError('Turn mismatch')
        if 'expect_battle' in step and result['battle']!=step['expect_battle']:
            raise AssertionError(f'Turn {i} battle mismatch')
        for key in ('siege','siege_outcomes','next_income','income'):
            if 'expect_'+key in step and result[key]!=step['expect_'+key]:
                raise AssertionError(f'Turn {i} {key} mismatch')
        trace.append(result)
    if s.winner!=obj['expected_winner']:
        raise AssertionError(f'Expected winner {obj["expected_winner"]}, got {s.winner}')
    return trace

if __name__=='__main__':
    if len(sys.argv)!=2: raise SystemExit('Usage: python3 scripts/alpha_scenario.py path/to/scenario.json')
    result=replay(sys.argv[1]); print(json.dumps(result,indent=2))
