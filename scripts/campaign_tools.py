"""v0.2 planning and referee tools; independent of historical map data.
Import campaign_alpha (repository) or campaign (download). No external dependencies.
"""
import argparse
import copy
import heapq
import json
import math
import random
from fractions import Fraction as F
from pathlib import Path
try:
    import campaign_alpha as core
except ModuleNotFoundError:
    import campaign as core

check = core.check


def shortest(s, faction, start, end, kind='supply', metric='fee', invasion=False):
    """Dijkstra on explicitly legal edges; no geometric adjacency assumed."""
    check(kind in ('supply', 'transit') and metric in ('fee', 'time', 'movement'), 'Invalid route mode')
    check(start in s['hexes'] and end in s['hexes'], 'Unknown endpoint')
    adj = core.adjacency(s)
    todo = [(F(0), (start,))]; done = set()
    while todo:
        cost, path = heapq.heappop(todo); a = path[-1]
        if a in done: continue
        done.add(a)
        if a == end: return list(path), cost
        for b in sorted(adj.get(a, [])):
            if b in done: continue
            try: core.route(s, [a,b], faction, kind, invasion=invasion, allow_origin=(kind=='transit'))
            except ValueError: continue
            e = s['edges'][core.edge(a,b)]; w = core.factor(s,a,b)
            if metric == 'fee': delta = F(str(core.edge_field(s,a,b,'fee')))
            elif metric == 'time': delta = math.ceil(F(str(core.edge_field(s,a,b,'days')))/w)
            else: delta = F(e['mp'])/w
            heapq.heappush(todo,(cost+delta,path+(b,)))
    return None, None


def destination_room(s, depot):
    d = s['depots'][depot]
    return max(0,d['modules']*core.MODULE-d['stock']-sum(x['q'] for x in s['shipments'] if x['dst']==depot))


def route_days(s,path):
    return sum(math.ceil(F(str(core.edge_field(s,a,b,'days')))/core.factor(s,a,b)) for a,b in zip(path,path[1:]))


def auto_supply(s,faction,dst,target,max_days=30,reserve=None):
    """Refill a chosen destination to target stock + incoming, via lowest-cost eligible sources.
    Reserve stock at other depots; capacity, cash and physical stock conserved.
    One dispatch per source, no implicit market purchase or intermediate relay.
    Target is an inventory level, not a recurring monthly throughput request.
    """
    check(s['phase']=='orders' and core.integer(target) and core.integer(max_days),'Invalid supply order')
    d=s['depots'][dst]; reserve=reserve or {}
    check(all(k in s['depots'] and core.integer(v) for k,v in reserve.items()),'Invalid reserve')
    check(core.access(s,faction,d['owner'],'supply') and core.access(s,faction,s['hexes'][d['hex']]['controller'],'supply'),'Destination not accessible')
    incoming=sum(x['q'] for x in s['shipments'] if x['dst']==dst)
    missing=max(0,target-d['stock']-incoming); remaining=min(missing,destination_room(s,dst))
    choices=[]
    for key,p in s['depots'].items():
        if key==dst or not core.access(s,faction,p['owner'],'supply'): continue
        if p['stock']<=reserve.get(key,0) or p['used']>=p['modules']*core.MODULE: continue
        path,cost=shortest(s,faction,p['hex'],d['hex'])
        if path is None: continue
        eta=route_days(s,path)
        if eta>max_days:
            path,_=shortest(s,faction,p['hex'],d['hex'],metric='time')
            eta=route_days(s,path)
            if eta>max_days: continue
            cost=sum((F(str(core.edge_field(s,a,b,'fee'))) for a,b in zip(path,path[1:])),F(0))
        choices.append((cost,eta,key,path))
    dispatched=[]
    for cost,eta,key,path in sorted(choices):
        if not remaining: break
        p=s['depots'][key]; q=min(remaining,p['stock']-reserve.get(key,0),p['modules']*core.MODULE-p['used'])
        if cost: q=min(q,math.floor(F(s['factions'][faction]['cash'])/cost))
        if q<=0: continue
        price=core.fee(s,path,q); core.dispatch(s,faction,key,dst,q,path)
        dispatched.append(dict(source=key,destination=dst,quantity=q,fee=price,days=eta,path=path)); remaining-=q
    return {'dispatches':dispatched,'unfilled':missing-sum(x['quantity'] for x in dispatched),'already_incoming':incoming}


def report(s):
    return {'calendar':[s['year'],s['month']], 'phase':s['phase'], 'day':s.get('day',0), 'pending':s.get('pending'),
            'armies':{k:{'hex':a['hex'],'models':core.count(a),'status':a['status'],'required':a.get('required',0),'consumed':a.get('consumed',0),'coverage':round(100*a.get('consumed',0)/a['required'],2) if a.get('required') else None,'lost':dict(a['lost']),'efficiency':a.get('efficiency',100)} for k,a in s['armies'].items()},
            'depots':{k:{'stock':p['stock'],'capacity':p['modules']*core.MODULE,'issued':p.get('used',0),'incoming':sum(x['q'] for x in s['shipments'] if x['dst']==k)} for k,p in s['depots'].items()},'cash':{k:f['cash'] for k,f in s['factions'].items()}}


def forecast(s, orders=()):
    """Exact no-battle preview of the current turn; original state untouched.
    Stops at first contact rather than inventing a combat outcome.
    """
    trial=copy.deepcopy(s)
    if trial['phase']=='closed': core.begin(trial)
    for x in orders: apply(trial,x)
    if not trial.get('pending'): core.advance(trial)
    return report(trial)


# Approved LB probabilities; deterministic seed permits replay. No automatic battle simulation.
LB_RATES={'undeployed':(0,0),'fresh':(0,0),'withdrawn':(0,0),'spent':(5,5),'routed':(25,25),'shattered':(50,50)}


def lb_outcomes(units,state,victor,seed,evacuated=True):
    """Returns mutually exclusive model counts. Wounded recovered are NOT immediately ready.
    Spent defeated without evacuation is unresolved in approved table: reject rather than guess.
    """
    check(state in LB_RATES and type(victor) is bool and core.integer(seed),'Invalid LB input')
    check(not(state=='spent' and not victor and not evacuated),'Spent wounded not evacuated: referee ruling needed')
    rng=random.Random(seed); p,w=LB_RATES[state]; result={}
    for k,n in sorted(units.items()):
        check(core.integer(n),'Invalid model count')
        row=dict(permanent=0,wounded=0,captured=0,deserted=0,ready=0,dispersed=0)
        for _ in range(n):
            x=rng.randrange(100)
            if x<p: row['permanent']+=1
            elif x<p+w:
                if state=='spent' or (state=='shattered' and victor): row['wounded']+=1
                elif state=='shattered': row['captured']+=1
                elif state=='routed':
                    if rng.randrange(2): row['deserted']+=1
                    elif victor: row['wounded']+=1
                    else: row['captured']+=1
            elif state=='routed': row['dispersed']+=1
            else: row['ready']+=1
        assert sum(row.values())==n
        result[k]=row
    return result


def resolve_lb(s,battle_id,groups,seed):
    """Apply actual LB counter states, not a simulated battle. Partition the reserved models exactly.
    One-month regroup for recovered/dispersed is the existing alpha trial; distinct disposition retained.
    Named heroes, engines and other exceptional assets require separate referee treatment.
    """
    b=s.get('pending'); check(b and b['id']==battle_id and core.integer(seed),'Invalid battle or seed')
    trial=copy.deepcopy(s); rng=random.Random(seed); seen=set(); totals={j:{k:0 for k in v} for j,v in b['participants'].items()}; details=[]
    for g in groups:
        j=g['army']; check(j in totals and g['id'] not in seen,'Unknown army or duplicate counter'); seen.add(g['id'])
        for k,n in g['units'].items():
            check(k in totals[j] and core.integer(n),'Invalid counter profile/count'); totals[j][k]+=n
        result=lb_outcomes(g['units'],g['state'],g['victor'],rng.getrandbits(64),g.get('evacuated',True)); details.append(dict(group=g,disposition=result))
    check(totals==b['participants'],'Counter allocations must exactly partition reserved models')
    for j,v in b['participants'].items():
        a=trial['armies'][j]; check(a['units']==v,'Stale snapshot'); a['path']=[]
        check(not a.get('heroes') and not a.get('engines',0),'Exceptional assets require referee outcome, not automatic LB conversion')
    for item in details:
        a=trial['armies'][item['group']['army']]
        for k,r in item['disposition'].items():
            a['units'][k]-=sum(r[x] for x in ('permanent','wounded','captured','deserted','dispersed'))
            for key,n in [('lost',r['permanent']+r['deserted']),('captured',r['captured']),('regroup',r['wounded']+r['dispersed'])]:
                bucket=a.setdefault(key,{}); bucket[k]=bucket.get(k,0)+n
    trial['battles'].append(dict(contact=b,resolver='LB',seed=seed,groups=details)); trial['pending']=None
    s.clear(); s.update(trial)


MUTUAL_AWARE=(('pitched','pitched','rearguard'),('pitched','none','none'),('rearguard','none','none'))
MUTUAL_UNAWARE=(('meeting','meeting','skirmish'),('meeting','none','none'),('skirmish','none','none'))
ONE_AWARE=(('deep envelopment','envelopment','rearguard envelopment'),('ambush','none','none'),('none','none','none'))
MODES={'pitched':'LB','deep envelopment':'LB','rearguard':'WotR','envelopment':'WotR','ambush':'WotR','meeting':'SBG','rearguard envelopment':'SBG','skirmish':'BC','none':None}


def encounter(stance_a,stance_b,aware_a,aware_b):
    stances=('offensive','defensive','evasive')
    check(stance_a in stances and stance_b in stances,'Invalid stance')
    a,b=stances.index(stance_a),stances.index(stance_b)
    if aware_a and aware_b: kind=MUTUAL_AWARE[a][b]
    elif not aware_a and not aware_b: kind=MUTUAL_UNAWARE[a][b]
    elif aware_a: kind=ONE_AWARE[a][b]
    else: kind=ONE_AWARE[b][a]
    return {'encounter':kind,'resolver':MODES[kind],'sole_aware_side':('A' if aware_a else 'B') if aware_a!=aware_b else None}


def reconnaissance(size,distance,dice,modifier=0):
    check(core.integer(size) and size>0 and core.integer(distance) and len(dice)==2 and all(type(x)is int and 1<=x<=6 for x in dice) and type(modifier)is int,'Invalid reconnaissance input')
    reach=2 if size<=120 else 4 if size<=600 else 6 if size<=3000 else 8
    if distance>reach: return {'outcome':'out of range','range':reach}
    sm=-2 if size<600 else -1 if size<=3000 else 0 if size<=12000 else 1 if size<=36000 else 2 if size<=72000 else 3
    dm=2 if distance==0 else 1 if distance==1 else 0 if distance==2 else -((distance-1)//2)
    total=sum(dice)+sm+dm+modifier
    return {'outcome':'false intelligence' if total<=2 else 'none' if total<=5 else 'marginal' if total<=8 else 'success' if total<=11 else 'major','total':total,'range':reach,'size_modifier':sm,'distance_modifier':dm}


def apply(s,x):
    action=x['action']; args=x['args']
    if action=='auto_supply': return auto_supply(s,**args)
    if action=='resolve_lb': return resolve_lb(s,**args)
    if action=='move_to':
        a=s['armies'][args['k']]; purpose=args.get('purpose','march')
        path,_=shortest(s,a['faction'],a['hex'],args['destination'],kind='transit',metric='movement',invasion=purpose in ('march','withdraw'))
        check(path is not None,'No legal route'); return core.order(s,args['k'],path,purpose)
    if action=='muster' and args.get('activate',True):
        a=s['armies'][args['k']]; check(not a.get('setup_issues'),'Unresolved setup issues'); core.demand(s,a)
    actions={k:getattr(core,k) for k in ('order','muster','dispatch','procure','transfer','build_depot','load_baggage','resolve')}
    check(action in actions,'Unknown action'); return actions[action](s,**args)


def selftest():
    s=core.demo(); core.begin(s); start=copy.deepcopy(s)
    assert shortest(s,'A','a','e')[0] is None
    assert shortest(s,'A','a','e',kind='transit',metric='movement',invasion=True)[0]==list('abcde')
    r=forecast(s,[{'action':'auto_supply','args':{'faction':'A','dst':'A1','target':20000,'reserve':{'A0':60000}}}]); assert s==start and r['phase']=='closed'
    r=auto_supply(s,'A','A1',100000,reserve={'A0':80000}); assert r['unfilled']==80000 and r['dispatches'][0]['quantity']==20000
    assert s['depots']['A0']['used']==20000 and destination_room(s,'A1')==80000
    r=auto_supply(s,'A','A1',100000,reserve={'A0':80000}); assert not r['dispatches']
    core.advance(s); assert sum(p['stock'] for p in s['depots'].values())+sum(x['q'] for x in s['shipments'])+s['ledger']['consumed']==200000
    for st in LB_RATES:
        for win in (True,False):
            r=lb_outcomes({'x':10000},st,win,42)['x']; assert sum(r.values())==10000
    r=lb_outcomes({'x':100000},'routed',True,42)['x']; assert abs(r['permanent']/100000-.25)<.01 and abs(r['wounded']/100000-.125)<.01
    assert encounter('offensive','defensive',True,False)['resolver']=='WotR'
    assert encounter('defensive','offensive',False,True)['encounter']=='envelopment'
    assert reconnaissance(3001,8,[6,6])['distance_modifier']==-3 and reconnaissance(120,3,[6,6])['outcome']=='out of range'
    s=core.demo(); core.begin(s); core.order(s,'A1',list('abcde')); b=core.advance(s)
    groups=[dict(id=j,army=j,units=units,state='spent' if j=='A1' else 'routed',victor=j=='A1') for j,units in b['participants'].items()]
    before=copy.deepcopy(s)
    try: resolve_lb(s,b['id'],groups[:1],42)
    except ValueError: pass
    else: raise AssertionError('Accepted incomplete counter allocation')
    assert s==before
    resolve_lb(s,b['id'],groups,42)
    for j,initial in b['participants'].items():
        a=s['armies'][j]; assert core.count(a)+sum(a['lost'].values())+sum(a['captured'].values())+sum(a['regroup'].values())==sum(initial.values())
    core.advance(s); assert s['phase']=='closed'
    print('PASS v0.2: legal routing, reserved capacity, treasury/stock conservation, non-mutating forecast, LB disposition, encounter and reconnaissance')


def main():
    p=argparse.ArgumentParser(); p.add_argument('command',choices=['selftest','forecast','step']); p.add_argument('--state',type=Path); p.add_argument('--orders',type=Path); p.add_argument('--out',type=Path); a=p.parse_args()
    if a.command=='selftest': selftest(); return
    check(a.state is not None,'--state required'); s=json.loads(a.state.read_text()); orders=json.loads(a.orders.read_text()) if a.orders else []
    if a.command=='forecast': s=forecast(s,orders)
    else:
        if s['phase']=='closed': core.begin(s)
        for x in orders: apply(s,x)
        if not s.get('pending'): core.advance(s)
    raw=json.dumps(s,indent=2)+'\n'
    if a.out: a.out.write_text(raw)
    else: print(raw,end='')

if __name__=='__main__': main()
