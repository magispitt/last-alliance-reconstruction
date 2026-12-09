"""Integrated fictional tabletop regression, with externally supplied results."""
import copy
import campaign_session as session
import campaign_aftermath as af
core=session.core

def cmd(action,**args):return dict(action=action,args=args)
def reject(s,orders):
    before=copy.deepcopy(s)
    try:session.step(s,orders)
    except (ValueError,KeyError):pass
    else:raise AssertionError('Invalid transaction accepted')
    assert s==before

def battle_test():
    s=core.demo();s['armies']['B1']['home']='f';s['depots']['B0']['stock']=100000
    s=session.step(s,[cmd('standing_march',k='A1',destination='e')]);b=s['pending'];assert b
    groups=[dict(id=k,army=k,units=v,state='shattered' if k=='A1' else 'routed',victor=k=='A1') for k,v in b['participants'].items()]
    reject(s,[cmd('record_battle',battle_id=b['id'],reason='External tabletop outcome',groups=groups,seed=42,retreats={'B1':'a'})])
    s=session.step(s,[cmd('record_battle',battle_id=b['id'],reason='External tabletop outcome',groups=groups,seed=42,retreats={'B1':'f'})]);a=s['armies']['A1'];held=sum(a['regroup'].values());assert held>0 and a['recovery_schedule']
    assert s['armies']['B1']['hex']=='e' and s['standing_marches']['B1']['destination']=='f'
    s=session.step(s);assert s['armies']['B1']['hex']=='f';assert sum(s['armies']['A1']['regroup'].values())==held
    s=session.step(s);assert not s['armies']['A1'].get('regroup') and not s['armies']['A1'].get('recovery_schedule');session.audit(s)
    print('PASS external LB outcome: rollback, delayed recovery, actual withdrawal, conserved counts')

def siege_test():
    s=core.demo();s['armies']['A1']['hex']='d';s['armies']['A2']['status']='inactive';s['armies']['B1']['units']['inf']=1000
    s['fortresses']={'B0':dict(owner='B',hex='e',capacity=1000,modules=1)}
    s['depots']['B0']['stock']=10000;s['depots']['B1']=dict(owner='B',hex='f',modules=1,stock=100000,market=0)
    core.begin(s);af.blockade(s,'B0',['A1'],'External referee confirms investment')
    assert session.tools.shortest(s,'B','f','e')[0] is None
    s=session.step(s);assert s['armies']['B1']['consumed']==10000 and s['armies']['B1']['required']==30000
    assert s['armies']['B1']['lost']['inf']==50
    # The remaining defenders withdraw by ordinary movement; no free capture.
    s=session.step(s,[cmd('withdraw_to_supply',k='B1',destination='f',reason='External evacuation decision')]);assert s['armies']['B1']['hex']=='f'
    # Capture is a separate externally declared outcome after the occupying force arrives.
    s['armies']['A1']['efficiency']=100 # fixture sets a supplied attacking force for isolated capture regression
    s=session.step(s,[cmd('standing_march',k='A1',destination='e')]);assert s['armies']['A1']['hex']=='e'
    s=session.step(s,[cmd('fortress_outcome',fort_id='B0',army='A1',reason='Referee confirms evacuation and occupation',result='evacuation')]);assert s['hexes']['e']['controller']=='A' and s['hexes']['e']['owner']=='B';assert s['depots']['B0']['owner']=='A' and s['fortresses']['B0']['owner']=='A';assert not s['fort_blockades'];session.audit(s)
    print('PASS blockade uses ordinary starvation; separate evacuation and fort/depot transfer')

def relay_test():
    s=core.demo();s['armies']['A1']['status']='inactive';s['armies']['A2']['hex']='d';s['armies']['B1']['status']='inactive';s['depots']['A0']['stock']=0;s['depots']['A0']['market']=60000
    s['depots']['A2']=dict(owner='A',hex='d',modules=1,stock=30000,market=0)
    orders=[cmd('supply_policy',depot='A0',faction='A',buy_to=60000),cmd('relay_policy',link='R1',faction='A',source='A0',destination='A1',quantity=30000,target=60000),cmd('relay_policy',link='R2',faction='A',source='A1',destination='A2',quantity=30000,target=60000,priority=1)]
    first=session.step(s,orders);assert first['depots']['A1']['stock']>0
    before=copy.deepcopy(first);r=session.preview(first,4);assert first==before and len(r)==4
    for i in range(4):first=session.step(first)
    assert first['ledger']['consumed']==150000;session.audit(first)
    print('PASS recurrent two-link relay, five turns, preview isolation and conservation')

def diplomacy_test():
    s=core.demo();core.begin(s);reject(s,[cmd('treaty',a='A',b='B',reason='Invalid war access',transit=True)])
    s=session.step(s,[cmd('treaty',a='A',b='B',reason='Referee records negotiated peace',peace=True,transit=True,supply=True)]);assert not core.hostile(s,'A','B') and core.access(s,'A','B','supply')
    s=session.step(s,[cmd('treaty',a='A',b='B',reason='Referee records end of treaty',peace=False)]);assert core.hostile(s,'A','B') and not core.access(s,'A','B','supply')
    print('PASS mutual treaty, explicit permissions and revocation')

if __name__=='__main__':
    battle_test();siege_test();relay_test();diplomacy_test()
