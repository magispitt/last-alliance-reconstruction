#!/usr/bin/env python3
"""Independent political control regression; all game parameters GAMEPLAY_ASSUMPTION."""
from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory
import json
from alpha_scenario import replay
from alpha_engine import State, income, play_turn

SCENARIO=Path(__file__).resolve().parents[1]/'deliverables/alpha_independent_political_scenario.json'

def test():
    trace=replay(SCENARIO)
    assert len(trace)==4 and trace[-1]['winner']=='Good'
    assert trace[0]['battle']=='Good'
    assert trace[0]['control']['C']=='Good'
    assert trace[0]['control']['X']=='Independent'
    assert trace[0]['income']=={'Good':2,'Evil':1}
    assert trace[1]['income']=={'Good':3,'Evil':1}
    assert trace[2]['battle']=='Good' and 'Evil' not in trace[2]['armies']
    assert all(t['control']['X']=='Independent' for t in trace)
    assert trace[-1]['control']['D']=='Good'
    # Independent unoccupied province can be entered without a fabricated neutral army.
    s=State(graph={'A':{'B'},'B':{'A','X'},'X':{'B'},'D':set()},
            control={'A':'Good','B':'Good','X':'Independent','D':'Evil'},
            armies={'Good':('B',3),'Evil':('D',2)},depots={'Good':'A','Evil':'D'})
    first=play_turn(s,{'Good':'MOVE:X','Evil':'HOLD'})
    assert first['battle'] is None and first['income']=={'Good':2,'Evil':1}
    assert first['control']['X']=='Good'
    second=play_turn(s,{'Good':'HOLD','Evil':'HOLD'})
    assert second['income']=={'Good':3,'Evil':1}
    obj=json.loads(SCENARIO.read_text(encoding='utf-8'))
    with TemporaryDirectory() as d:
        path=Path(d)/'case.json'
        for owner in ('Bandits','',None):
            mutated=deepcopy(obj)
            mutated['initial']['control']['X']=owner
            path.write_text(json.dumps(mutated),encoding='utf-8')
            try: replay(path)
            except ValueError: pass
            else: raise AssertionError(f'Invalid owner accepted: {owner!r}')
    print('PASS: neutral political control, battle, supply, holdout, invalid owner')

if __name__=='__main__': test()
