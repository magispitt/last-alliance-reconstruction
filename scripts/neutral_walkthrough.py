#!/usr/bin/env python3
"""Reproducible three-step neutral interaction example (GAMEPLAY_ASSUMPTION)."""
import json
from neutral_policy import NeutralPolicy, enter_neutral, grant_passage, revoke_passage

def run():
    control={'GO01':'Good','NE13':'Independent','MO02':'Evil'}
    policy=NeutralPolicy({'NE13':2},{})
    policy=grant_passage(policy,control,'NE13','Good')
    control,first=enter_neutral(policy,control,'NE13','Good',3,'PASS')
    assert first=='passage' and control['NE13']=='Independent'
    policy=revoke_passage(policy,control,'NE13','Good')
    control,second=enter_neutral(policy,control,'NE13','Good',3,'ATTACK',2)
    assert second=='repelled' and control['NE13']=='Independent'
    control,third=enter_neutral(policy,control,'NE13','Good',3,'ATTACK',3)
    assert third=='captured' and control['NE13']=='Good'
    return {'classification':'GAMEPLAY_ASSUMPTION','province':'NE13','garrison':2,
            'defense_bonus':3,'steps':[{'action':'treaty_passage','result':first,'controller':'Independent'},
            {'action':'attack_roll_2','result':second,'controller':'Independent'},
            {'action':'attack_roll_3','result':third,'controller':'Good'}],
            'final_control':control}

if __name__=='__main__': print(json.dumps(run(),indent=2,sort_keys=True))
