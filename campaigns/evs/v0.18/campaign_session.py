"""v0.3 persistent orders, recurring supply, multi-turn previews and conservation audit.
Referee-controlled; no tactical simulation or invented scenario geography.
"""
import argparse
import copy
import json
from pathlib import Path
import campaign_tools as tools
import campaign_aftermath as aftermath
import campaign_relays as relays
import full_campaign as full
core = tools.core
check = core.check


def physical(s):
    return sum(d['stock'] for d in s['depots'].values()) + sum(x['q'] for x in s['shipments']) + sum(a['baggage'] for a in s['armies'].values())


def models(s):
    result = {}
    for k,a in s['armies'].items():
        counts = {}
        for bucket in ('units','lost','captured','regroup'):
            for p,n in a.get(bucket,{}).items():
                check(core.integer(n),'Invalid model count')
                counts[p] = counts.get(p,0)+n
        result[k] = {p:n for p,n in counts.items() if n}
    for k,r in s.get('reserve_rosters',{}).items():
        check(k not in result,'Duplicate reserve')
        result[k]={r['faction']+'/'+p:n for p,n in r['units'].items() if n}
    return result


def audit(s):
    stock = physical(s)+s['ledger']['consumed']-s['ledger']['procured']
    snapshot = dict(food=stock,models=models(s))
    if 'conservation' not in s: s['conservation']=snapshot
    check(s['conservation']==snapshot,'Conservation violation')
    return snapshot


def policy(s, depot, faction, target=0, armies=None, reserve=0, buy_to=0, priority=0, max_days=30, buy_assigned=False):
    """Target = fixed minimum or assigned active demand for a month, whichever greater.
    Explicit buy_to allows local market purchases; reserve protects source stock.
    Assignment plans inventory; it does not guarantee physical access by an army.
    """
    check(s['phase']=='orders' and depot in s['depots'] and faction in s['factions'],'Invalid supply policy')
    check(all(core.integer(x) for x in (target,reserve,buy_to,priority,max_days)) and type(buy_assigned) is bool,'Invalid policy quantity')
    check(core.access(s,faction,s['depots'][depot]['owner'],'supply'),'Depot permission denied')
    armies=list(armies or [])
    check(len(set(armies))==len(armies) and all(k in s['armies'] for k in armies),'Invalid assigned armies')
    other={a for d,p in s.get('supply_policies',{}).items() if d!=depot for a in p['armies']}
    check(not other.intersection(armies),'Army assigned to two policies')
    check(all(core.access(s,faction,s['armies'][k]['faction'],'supply') for k in armies),'Army permission denied')
    s.setdefault('supply_policies',{})[depot]=dict(faction=faction,target=target,armies=armies,reserve=reserve,buy_to=buy_to,priority=priority,max_days=max_days,buy_assigned=buy_assigned)


def march(s,k,destination,purpose='march'):
    check(s['phase']=='orders' and k in s['armies'] and destination in s['hexes'],'Invalid standing march')
    check(purpose in ('march','withdraw','resupply'),'Invalid march purpose')
    s.setdefault('standing_marches',{})[k]=dict(destination=destination,purpose=purpose)


def plan(s):
    check(s['phase']=='orders','Planning requires orders phase')
    stamp=[s['year'],s['month']]
    check(s.get('planned_turn')!=stamp,'Turn already planned')
    notes=[]; policies=s.get('supply_policies',{}); reserve={}; targets={}
    ordered=sorted(policies,key=lambda d:(policies[d]['priority'],d))
    for d in ordered:
        p=policies[d]; depot=s['depots'][d]; f=p['faction']
        if not (core.access(s,f,depot['owner'],'supply') and core.access(s,f,s['hexes'][depot['hex']]['controller'],'supply')):
            notes.append(dict(depot=d,warning='Access lost')); continue
        demand=sum(core.demand(s,s['armies'][k])*30 for k in p['armies'] if s['armies'][k]['status']!='inactive')
        targets[d]=max(p['target'],demand)
        reserve[d]=max(p['reserve'],demand)
        # Purchase only from the explicitly finite monthly local market.
        buy_target=max(p['buy_to'],demand if p.get('buy_assigned',False) else 0)
        q=min(max(0,buy_target-depot['stock']),tools.destination_room(s,d),depot['market_left'],s['factions'][f]['cash'])
        if q: core.procure(s,f,d,q)
        notes.append(dict(depot=d,procured=q,target=targets[d],reserved=reserve[d],throughput_warning=demand>depot['modules']*core.MODULE))
    notes.extend(relays.plan(s,reserve))
    for d in ordered:
        if d not in targets: continue
        p=policies[d]
        result=tools.auto_supply(s,p['faction'],d,targets[d],p['max_days'],reserve)
        notes.append(dict(depot=d,**result))
    for k,p in sorted(s.get('standing_marches',{}).items()):
        a=s['armies'][k]
        if a['status']!='active' or a['hex']==p['destination']: continue
        if a.get('efficiency',100)<100 and p['purpose']=='march':
            notes.append(dict(army=k,warning='Shortage: ordinary march suspended; order resupply or withdrawal')); continue
        # Manual orders take precedence over standing orders.
        if a.get('path'): continue
        try:
            if p.get('safe_only'):
                options=aftermath.retreat_options(s,k)
                route=next((r['path'] for r in options if r['destination']==p['destination']),None)
                check(route is not None,'Withdrawal route no longer accessible')
                core.order(s,k,route,'withdraw')
            else: tools.apply(s,dict(action='move_to',args=dict(k=k,**p)))
        except ValueError as exc: notes.append(dict(army=k,warning=str(exc)))
    s['planned_turn']=stamp; s['planning_report']=notes
    return notes


def apply(s,x):
    action=x['action']; args=x['args']
    if action in full.ACTIONS: return full.ACTIONS[action](s,**args)
    if action in relays.ACTIONS: return relays.ACTIONS[action](s,**args)
    if action in aftermath.ACTIONS: return aftermath.ACTIONS[action](s,**args)
    if action=='resolve_lb': return aftermath.record_battle(s,reason='External Lost Battles result',**args)
    if action=='supply_policy': return policy(s,**args)
    if action=='standing_march': return march(s,**args)
    if action=='cancel_march':
        check(s['phase']=='orders','Orders closed'); s.setdefault('standing_marches',{}).pop(args['k'],None); return
    if action in ('dispatch','procure'):
        d=args['dst'] if action=='dispatch' else args['d']
        check(core.integer(args['q']) and args['q']<=tools.destination_room(s,d),'Incoming stock already reserves destination capacity')
    return tools.apply(s,x)


def step(s,orders=()):
    """Atomic turn transaction; pause at an external battle, resume without replanning."""
    trial=copy.deepcopy(s); audit(trial)
    check(not trial.get('campaign_verdict'),'Campaign ended by referee verdict; undo to resume')
    if trial['phase']=='closed': aftermath.begin(trial)
    for x in orders: apply(trial,x)
    if trial['phase']=='orders' and not trial.get('pending'): plan(trial)
    if not trial.get('pending') and not trial.get('campaign_verdict'): tools.advance(trial)
    if trial.get('pending'):
        for k in trial['pending']['participants']: trial.setdefault('standing_marches',{}).pop(k,None)
    audit(trial); return trial


def preview(s,months,orders=()):
    check(core.integer(months) and 1<=months<=120,'Forecast must be 1–120 turns')
    trial=copy.deepcopy(s); history=[]
    for i in range(months):
        trial=step(trial,orders if i==0 else ())
        r=tools.report(trial); r['planning']=trial.get('planning_report',[]); history.append(r)
        if trial.get('pending') or trial.get('campaign_verdict'): break
    return history


def selftest():
    s=core.demo(); s['depots']['A0']['market']=100000; s['depots']['A0']['stock']=0
    s['armies']['A1']['hex']='c'; s['armies']['A2']['hex']='a'; s['armies']['B1']['status']='inactive'
    orders=[dict(action='supply_policy',args=dict(depot='A0',faction='A',armies=['A2'],buy_to=100000)),dict(action='supply_policy',args=dict(depot='A1',faction='A',armies=['A1']))]
    # First two days draw locally from the source; shipments replenish the forward depot.
    before=copy.deepcopy(s); r=preview(s,6,orders); assert s==before and len(r)==6
    assert all(a['coverage']==100 for x in r for a in x['armies'].values() if a['status']=='active')
    for i in range(6): s=step(s,orders if i==0 else ())
    assert s['month']==9 and s['ledger']['consumed']==360000
    assert s['conservation']['food']==100000 and audit(s)==s['conservation']
    # Reject oversubscribed destination transaction without mutating the caller.
    s=core.demo(); before=copy.deepcopy(s)
    req=dict(action='dispatch',args=dict(f='A',src='A0',dst='A1',q=60000,path=list('abc')))
    try: step(s,[req,req])
    except ValueError: pass
    else: raise AssertionError('Oversubscription accepted')
    assert s==before
    # Long march persists across turns and cancels on encounter.
    s=core.demo(); s['armies']['A1']['move']=1
    for a in s['armies'].values(): a['units']['inf']=100
    s['edges']['a|b']['mp']=4; s['edges']['b|c']['mp']=4
    s=step(s,[dict(action='standing_march',args=dict(k='A1',destination='e'))]); assert s['armies']['A1']['hex']=='b'
    s=step(s); assert s['armies']['A1']['hex'] in ('c','d')
    s=step(s); assert s['pending'] and 'A1' not in s['standing_marches']
    b=s['pending']; result={k:{p:dict(killed=0,captured=0,fled=0) for p in v} for k,v in b['participants'].items()}
    s=step(s,[dict(action='resolve',args=dict(battle_id=b['id'],outcomes=result))]); assert s['phase']=='closed'
    print('PASS v0.3: six-turn recurrent supply, shared reservations, physical/model conservation, persistent march, atomic rejection, external battle resume')


def main():
    p=argparse.ArgumentParser(); p.add_argument('command',choices=['step','preview','selftest']); p.add_argument('--state',type=Path); p.add_argument('--orders',type=Path); p.add_argument('--out',type=Path); p.add_argument('--months',type=int,default=1); a=p.parse_args()
    if a.command=='selftest': selftest(); return
    check(a.state is not None,'--state required'); s=json.loads(a.state.read_text()); orders=json.loads(a.orders.read_text()) if a.orders else []
    result=step(s,orders) if a.command=='step' else preview(s,a.months,orders)
    raw=json.dumps(result,indent=2)+'\n'
    if a.out: a.out.write_text(raw)
    else: print(raw,end='')

if __name__=='__main__': main()
