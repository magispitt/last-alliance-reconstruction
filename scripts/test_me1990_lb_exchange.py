"""Synthetic contact exchange test against actual ME1990 engine; no historical map.
Run from repository root: python scripts/test_me1990_lb_exchange.py
"""
import json
from copy import deepcopy
from pathlib import Path
from me1990_banners import make_state, start_month, subsist, scout, move
from me1990_lb_exchange import begin_lb, snapshot, apply_result

ROOT = Path(__file__).resolve().parents[1]
def load(name):
    return json.loads((ROOT/'evs'/'reference'/name).read_text(encoding='utf-8'))

def test():
    pack = load('v47n_setting_gate.json')
    fixture = load('v47n_strategic_binding_fixture.json')
    result = load('v47n_strategic_result_fixture.json')['strategic']
    map_data = dict(year=1693, tiles=[
        dict(id='TEST-A', initial_occupation='Lindon', owner='Lindon', settlement='none'),
        dict(id='TEST-B', initial_occupation='Mordor', owner='Mordor', settlement='none'),
        dict(id='TEST-C', initial_occupation='Mordor', owner='Mordor', settlement='none')],
        routes=[dict(a='TEST-A', b='TEST-B', mode='land'), dict(a='TEST-B', b='TEST-C', mode='land')])
    setup = dict(classification='GAMEPLAY_ASSUMPTION', controllers={'Lindon':'Good-test','Mordor':'Evil-test'},
                 forage={'TEST-A':1,'TEST-B':1,'TEST-C':1},
                 banners=[
                     dict(id='Lindon-A', faction='Lindon', tile='TEST-A', units={'L1':2,'L2':3}, baggage=1),
                     dict(id='Mordor-B', faction='Mordor', tile='TEST-B', units={'M1':8}, baggage=1)])
    initial = make_state(map_data, setup)
    state = start_month(initial, {'Good-test':6,'Evil-test':1})
    state = subsist(state,'Good-test',{'Lindon-A':'forage'})
    state = scout(state,'Good-test',{'Lindon-A':'TEST-B'})
    state = move(state,'Good-test',{'Lindon-A':'TEST-B'})
    assert state.contacts == {'Lindon-A':'TEST-B'}
    assert state.banners['Lindon-A'].tile == 'TEST-A'
    reserved = begin_lb(state,'Good-test',fixture['snapshot']['battleId'],'TEST-B',pack)
    assert snapshot(reserved,'Good-test',pack) == fixture['snapshot']
    before = deepcopy(reserved)
    after, receipt = apply_result(reserved,'Good-test',pack,result)
    assert reserved == before and after.pending_battle is None
    assert after.banners['Lindon-A'].units == {'L1':0,'L2':0}
    assert after.banners['Mordor-B'].units == {'M1':7}
    assert after.permanent_losses == {'L1':1,'L2':0,'M1':0}
    assert after.temporary_removals == {'L1':1,'L2':3,'M1':1}
    assert sum(b.strength for b in after.banners.values()) + sum(after.permanent_losses.values()) + sum(after.temporary_removals.values()) == 13
    assert after.control == initial.control and after.contacts == {}
    assert receipt['applied'] and receipt['result'] == result
    def rejects(fn):
        try: fn()
        except ValueError: return
        raise AssertionError('Expected rejection')
    rejects(lambda: apply_result(after,'Good-test',pack,result))
    wrong = deepcopy(result); wrong['snapshot']['units'][0]['sp'] += 1
    rejects(lambda: apply_result(reserved,'Good-test',pack,wrong))
    wrong = deepcopy(result); wrong['readyByUnit']['M1'] = 0
    rejects(lambda: apply_result(reserved,'Good-test',pack,wrong))
    wrong = deepcopy(result); wrong['outcomes']['M1']['survivors'] += 1
    rejects(lambda: apply_result(reserved,'Good-test',pack,wrong))
    later = deepcopy(map_data); later['year']=3429
    wrong_epoch = make_state(later,setup)
    rejects(lambda: begin_lb(wrong_epoch,'Good-test','wrong','TEST-B',pack))
    assert reserved == before
    print(json.dumps(receipt,indent=2,ensure_ascii=False))
    return receipt

if __name__ == '__main__':
    test()
