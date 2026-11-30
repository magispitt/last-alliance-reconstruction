"""Opt-in multi-edge movement adapter for the ME1990 banner engine.
Time and extra travel ration units are explicit gameplay parameters, not historical rates.
No legal routes are derived from Idraluna artwork candidates.
"""
from copy import deepcopy
from me1990_banners import require,advance,integer,edge,restricted

MODES={'land','river_crossing','mountain_corridor','fortified_gateway'}
def validate_policy(p):
    if p.get('classification')!='GAMEPLAY_ASSUMPTION': raise ValueError('Explicit gameplay policy required')
    if not integer(p.get('budget_ticks'),1,60) or not integer(p.get('ration_interval_ticks'),1,60): raise ValueError('Invalid time policy')
    if set(p.get('edge_ticks',{}))!=MODES or any(not integer(v,1,p['ration_interval_ticks']) for v in p['edge_ticks'].values()): raise ValueError('Invalid edge costs')

def march(s,actor,orders,policy):
    require(s,actor,'movement');validate_policy(policy)
    if s.contacts or s.pending_battle or s.siege_contacts: raise ValueError('Unresolved contact')
    if not set(orders)<=set(s.owned()): raise ValueError('Uncontrolled banner')
    # Validate the shape and topology of the entire plan, without claiming any future scout success.
    for k,steps in orders.items():
        if not isinstance(steps,list): raise ValueError('Expected ordered route')
        if steps and restricted(s,k): raise ValueError('Siege movement restricted')
        origin=s.banners[k].tile
        for i,step in enumerate(steps):
            if set(step)!= {'to','scout','ration'} or step['scout'] not in ('clear','blocked') or step['ration'] not in (None,'forage','baggage'): raise ValueError('Invalid route step')
            dest=step['to']
            if s.routes.get(edge(origin,dest)) not in MODES: raise ValueError('Unauthorized route')
            if i==0 and (origin,dest) not in s.scouted: raise ValueError('First edge must be scouted in scouting phase')
            origin=dest
    n=deepcopy(s);reports={}
    for k,steps in sorted(orders.items()):
        b=n.banners[k];spent=0;consumed=0;visited=[b.tile];attempted=[];reason='completed'
        for step in steps:
            dest=step['to'];origin=b.tile;mode=n.routes[edge(origin,dest)]
            if restricted(n,k) or dest in n.sieges: reason='siege_restriction';break
            owner=n.control[dest]
            others=[x for x in n.banners.values() if x.tile==dest and x.faction!=b.faction and x.strength>0]
            if owner=='Independent' and not others and (b.faction,dest) not in n.passage:
                reason='neutral_permission';break
            if mode=='fortified_gateway' and owner!=b.faction and not others and (b.faction,dest) in n.passage:
                reason='gateway_permission';break
            cost=policy['edge_ticks'][mode]
            if spent+cost>policy['budget_ticks']: reason='time_exhausted';break
            interval=policy['ration_interval_ticks']
            due=0 if n.physical_supply else (spent+cost+interval-1)//interval-(spent+interval-1)//interval
            # Additional travel ration, independent of original monthly subsistence.
            if due:
                if step['ration']=='baggage' and b.baggage>0:
                    b.baggage-=1
                elif step['ration']=='forage' and (n.control[origin]==b.faction or (b.faction,origin) in n.supply) and n.used_forage.get(origin,0)<n.forage[origin]:
                    n.used_forage[origin]=n.used_forage.get(origin,0)+1
                else: reason='travel_supply_exhausted';break
                consumed+=1
            elif step['ration'] is not None:
                raise ValueError('Unexpected ration payment')
            spent+=cost
            attempted.append({'from':origin,'to':dest,'ticks':cost,'scout':step['scout']})
            n.scouted.add((origin,dest))
            if step['scout']=='blocked':reason='scout_blocked';break
            if others or (owner!=b.faction and (b.faction,dest) not in n.passage):
                n.contacts[k]=dest;reason='contact_pending';break
            b.tile=dest;visited.append(dest)
        reports[k]={'visited':visited,'attempted':attempted,'ticks':spent,'ration_slots':consumed,'stop':reason}
    return advance(n,{'multi_edge_march':reports,'policy':deepcopy(policy)})
