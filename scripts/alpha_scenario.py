#!/usr/bin/env python3
"""Replay versioned tutorial scenarios; scenario data are GAMEPLAY_ASSUMPTION."""
import json
import sys
from pathlib import Path
from alpha_engine import State, play_turn
from province_graph import validate_graph, validate_provenance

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
    trace=[]
    for i,step in enumerate(obj['turns'],1):
        result=play_turn(s,step['orders'],step.get('rolls'))
        if result['turn']!=i: raise AssertionError('Turn mismatch')
        if 'expect_battle' in step and result['battle']!=step['expect_battle']:
            raise AssertionError(f'Turn {i} battle mismatch')
        trace.append(result)
    if s.winner!=obj['expected_winner']:
        raise AssertionError(f'Expected winner {obj["expected_winner"]}, got {s.winner}')
    return trace

if __name__=='__main__':
    if len(sys.argv)!=2: raise SystemExit('Usage: python3 scripts/alpha_scenario.py path/to/scenario.json')
    result=replay(sys.argv[1]); print(json.dumps(result,indent=2))
