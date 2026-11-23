"""Three-turn deterministic neutral corridor sample (GAMEPLAY_ASSUMPTION)."""
from alpha_engine import State
from neutral_policy import NeutralPolicy
from neutral_turn import play_neutral_turn

def example():
    state=State(graph={'A':{'N'},'N':{'A','D'},'D':{'N'}},
                control={'A':'Good','N':'Independent','D':'Evil'},
                armies={'Good':('A',3),'Evil':('D',2)},
                depots={'Good':'A','Evil':'D'})
    policy=NeutralPolicy({'N':2},{'N':frozenset({'Good'})})
    trace=[]
    for orders,actions,dice in [
        ({'Good':'MOVE:N','Evil':'HOLD'},{'Good':'PASS'},{}),
        ({'Good':'MOVE:A','Evil':'HOLD'},{},{}),
        ({'Good':'MOVE:N','Evil':'HOLD'},{'Good':'ATTACK'},{'Good':3}),
    ]:
        result,policy=play_neutral_turn(state,policy,orders,neutral_actions=actions,neutral_rolls=dice)
        trace.append(result)
    assert [t['control']['N'] for t in trace]==['Independent','Independent','Good']
    assert [t['income']['Good'] for t in trace]==[1,1,1]
    assert [t['tokens']['Good'] for t in trace]==[1,2,3]
    assert policy.garrisons=={} and policy.passage=={}
    return trace

if __name__=='__main__':
    import json
    print(json.dumps(example(),indent=2))
