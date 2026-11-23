#!/usr/bin/env python3
"""Executable scenario replay and malformed-input rejection checks."""
from copy import deepcopy
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from alpha_scenario import replay

BASE=Path(__file__).resolve().parents[1]/'deliverables/alpha_tutorial_scenario.json'

def test():
    trace=replay(BASE)
    assert len(trace)==4 and trace[-1]['winner']=='Good'
    assert trace[0]['armies']['Evil']==('D',1)
    original=json.loads(BASE.read_text())
    mutations=[]
    a=deepcopy(original);a['classification']='SOURCE_OBSERVATION';mutations.append(a)
    a=deepcopy(original);a['graph']['A']=['C'];mutations.append(a)
    a=deepcopy(original);a['initial']['control']['A']='Evil';mutations.append(a)
    a=deepcopy(original);a['turns'][0]['rolls']['Good']=0;mutations.append(a)
    a=deepcopy(original);a['expected_winner']='Evil';mutations.append(a)
    with TemporaryDirectory() as tmp:
        path=Path(tmp)/'case.json'
        for case in mutations:
            path.write_text(json.dumps(case))
            try: replay(path)
            except (ValueError,AssertionError): pass
            else: raise AssertionError('Malformed scenario accepted')
    print('PASS: four-turn scenario replay and five invalid-scenario checks')
if __name__=='__main__': test()
