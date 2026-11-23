#!/usr/bin/env python3
"""Deterministic regression tests for abstract campaign engine, not historicity."""
from alpha_engine import State, connected, income, play_turn

def test():
    s=State()
    assert income(s)=={'Good':2,'Evil':2}
    assert connected(s,'Good','B') and not connected(s,'Good','C')
    a=play_turn(s,{'Good':'MOVE:C','Evil':'HOLD'},{'Good':4,'Evil':3})
    assert a['battle']=='Good' and a['armies']['Evil']==('D',1)
    assert a['armies']['Good']==('C',3) and a['control']['C']=='Good'
    assert a['income']=={'Good':2,'Evil':2}
    assert income(s)=={'Good':3,'Evil':1}
    b=play_turn(s,{'Good':'HOLD','Evil':'HOLD'})
    assert b['income']=={'Good':3,'Evil':1} and b['winner'] is None
    c=play_turn(s,{'Good':'MOVE:D','Evil':'HOLD'},{'Good':6,'Evil':1})
    assert c['battle']=='Good' and 'Evil' not in c['armies']
    d=play_turn(s,{'Good':'HOLD'})
    assert d['winner']=='Good'
    try: play_turn(State(),{'Good':'MOVE:D','Evil':'HOLD'})
    except ValueError: pass
    else: raise AssertionError('Illegal move accepted')
    t=State()
    play_turn(t,{'Good':'RECRUIT','Evil':'RECRUIT'})
    assert t.armies['Good']==('B',4) and t.armies['Evil']==('C',3)
    assert t.tokens=={'Good':0,'Evil':0}
    for _ in range(7): play_turn(t,{'Good':'HOLD','Evil':'HOLD'})
    assert t.turn==8 and t.winner=='Draw'
    try: play_turn(t,{'Good':'HOLD','Evil':'HOLD'})
    except ValueError: pass
    else: raise AssertionError('Game continued after victory')
    print('PASS: deterministic alpha engine regression suite')
if __name__=='__main__': test()
