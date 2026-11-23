#!/usr/bin/env python3
"""Regression: arbitrary graph, provenance, supply, atomic invalid moves."""
from copy import deepcopy
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from alpha_engine import State, income, play_turn
from alpha_scenario import replay
from province_graph import validate_graph, validate_provenance

ROOT=Path(__file__).resolve().parents[1]
SCENARIO=ROOT/'deliverables/alpha_five_node_provenance_scenario.json'

def expect_error(fn):
    try: fn()
    except (ValueError, AssertionError): return
    raise AssertionError('Expected rejection')

def test():
    obj=json.loads(SCENARIO.read_text())
    graph=validate_graph(obj['graph'])
    assert len(graph)==5 and validate_provenance(graph,obj['route_provenance'])
    trace=replay(SCENARIO)
    assert len(trace)==4 and trace[-1]['winner']=='Good'
    assert trace[0]['income']=={'Good':3,'Evil':2}
    s=State(graph=graph,control=dict(obj['initial']['control']))
    assert income(s)=={'Good':3,'Evil':2}
    before=deepcopy(s)
    expect_error(lambda: play_turn(s,{'Good':'MOVE:D','Evil':'HOLD'}))
    assert s==before, 'Invalid move changed state'
    for bad in (
        {'A':['B'],'B':[]},
        {'A':['A']},
        {'A':['B','B'],'B':['A']},
        {'A':['Z']},
        {},
    ):
        expect_error(lambda bad=bad:validate_graph(bad))
    expect_error(lambda:validate_provenance(graph,obj['route_provenance'][:-1]))
    with TemporaryDirectory() as tmp:
        path=Path(tmp)/'invalid.json'
        for modify in ('missing_route','unclassified_route','unknown_neighbor'):
            bad=deepcopy(obj)
            if modify=='missing_route': bad.pop('route_provenance')
            elif modify=='unclassified_route': bad['route_provenance'][0]['classification']='VERIFIED'
            else: bad['graph']['B'].append('Z')
            path.write_text(json.dumps(bad))
            expect_error(lambda:replay(path))
    print('PASS: five-node replay, provenance, graph rejection and atomic move')

if __name__=='__main__': test()
