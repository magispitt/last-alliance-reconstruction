#!/usr/bin/env python3
"""Atomicity and collision regression checks for fictional GAMEPLAY_ASSUMPTION map."""
from copy import deepcopy
from alpha_engine import State, play_turn

def rejects_without_mutation(state, orders, rolls=None):
    before=deepcopy(state)
    try:
        play_turn(state, orders, rolls)
    except ValueError:
        assert state==before, (state,before)
    else:
        raise AssertionError('Invalid turn accepted')

def test():
    rejects_without_mutation(State(),{'Good':'RECRUIT','Evil':'MOVE:A'})
    rejects_without_mutation(State(),{'Good':'MOVE:C','Evil':'HOLD'})
    rejects_without_mutation(State(),{'Good':'MOVE:C','Evil':'HOLD'},{'Good':0,'Evil':3})
    rejects_without_mutation(State(),{'Good':'MOVE:C','Evil':'HOLD'},{'Good':True,'Evil':3})
    rejects_without_mutation(State(),{'Good':'HOLD'})
    rejects_without_mutation(State(),{'Good':'HOLD','Evil':'RECRUIT','Unknown':'HOLD'})
    # Both sides attempt to exchange positions: a battle occurs, not a pass-through.
    s=State()
    r=play_turn(s,{'Good':'MOVE:C','Evil':'MOVE:B'},{'Good':6,'Evil':1})
    assert r['battle']=='Good' and s.armies['Good'][0]=='C'
    assert s.armies['Evil'][0]=='D' and s.armies['Evil'][1]==1
    # Tied battle restores starting positions, with no conquest.
    s=State()
    r=play_turn(s,{'Good':'MOVE:C','Evil':'HOLD'},{'Good':2,'Evil':3})
    assert r['battle']=='tie' and s.armies['Good'][0]=='B' and s.control['C']=='Evil'
    # A side with its last army eliminated can still have a surviving opponent take a turn.
    s=State()
    play_turn(s,{'Good':'MOVE:C','Evil':'HOLD'},{'Good':6,'Evil':1})
    play_turn(s,{'Good':'MOVE:D','Evil':'HOLD'},{'Good':6,'Evil':1})
    assert 'Evil' not in s.armies
    play_turn(s,{'Good':'HOLD'})
    assert s.turn==3
    print('PASS: 6 atomic rejections, swap collision, tie, post-elimination continuation')
if __name__=='__main__': test()
