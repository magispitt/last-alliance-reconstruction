"""ME1990 siege prototype (pp.29–30,39,47). Draft gameplay adaptation.
Investment remains adjacent rather than sharing tile. No automatic numeric capture.
All externally adjudicated losses are in campaign SP, not Warhammer points.
"""
from copy import deepcopy
from me1990_banners import require,advance,integer,edge,reconcile_sieges
from me1990_battles import groups,active_units,FORTS

def shelter(s,actor,dest,defender_consent):
    """Defender elects to shelter instead of fighting in the field."""
    attackers,defenders,faction=groups(s,actor,dest)
    if defender_consent is not True or s.settlements[dest] not in FORTS or s.control[dest]==faction:
        raise ValueError('No authorized fortified shelter')
    if any(s.banners[k].faction!=s.control[dest] for k in defenders): raise ValueError('Mixed garrison unsupported')
    n=deepcopy(s)
    for k in attackers: n.contacts.pop(k);n.siege_contacts[k]=dest
    n.history.append((n.calendar.year,n.calendar.month,actor,'shelter',dest))
    return n

def invest(s,actor,dest):
    require(s,actor,'siege')
    ids=sorted(k for k,v in s.siege_contacts.items() if v==dest)
    if not ids or dest in s.sieges or s.settlements[dest] not in FORTS: raise ValueError('No new fortified contact')
    factions={s.banners[k].faction for k in ids}
    if len(factions)!=1 or any(k not in s.owned() for k in ids): raise ValueError('Invalid besiegers')
    f=next(iter(factions));d=s.control[dest]
    if d==f or d not in s.controllers or s.controllers[d]==actor: raise ValueError('Invalid defender')
    if any(edge(s.banners[k].tile,dest) not in s.routes for k in ids): raise ValueError('Nonadjacent investment')
    n=deepcopy(s)
    n.sieges[dest]={'attacker':f,'defender':d,'besiegers':{k:s.banners[k].tile for k in ids},
                    'started':(s.calendar.year,s.calendar.month),'last_action':None,
                    'battery_bonus':0,'battery_month':None}
    for k in ids: del n.siege_contacts[k]
    n.history.append((n.calendar.year,n.calendar.month,actor,'investment',dest))
    return n

def current(s,actor,dest,attacker=True):
    require(s,actor,'siege')
    x=s.sieges.get(dest)
    if not x or s.controllers[x['attacker' if attacker else 'defender']]!=actor: raise ValueError('No controlled siege')
    return x

def tick(s,actor,dest,action,roll=None):
    x=current(s,actor,dest);now=(s.calendar.year,s.calendar.month)
    if x['last_action']==now: raise ValueError('Siege already acted this month')
    if action not in ('hold','battery','withdraw'): raise ValueError('Unknown siege action')
    if action=='battery':
        if not integer(roll,1,6): raise ValueError('Battery needs D6')
    elif roll is not None: raise ValueError('Unexpected roll')
    n=deepcopy(s);y=n.sieges[dest]
    if action=='withdraw': del n.sieges[dest]
    else:
        y['last_action']=now
        # Original battery bonus applies only to next campaign turn.
        y['battery_bonus']=(0,0,1,1,2,3)[roll-1] if action=='battery' else 0
        y['battery_month']=now if action=='battery' else None
    n.history.append((s.calendar.year,s.calendar.month,actor,'siege_action',dest,action,roll))
    return n

def bonus(s,dest):
    x=s.sieges[dest]
    return x['battery_bonus'] if x['battery_month']==(s.calendar.year,s.calendar.month-1) else 0

def capture(n,dest,x):
    n.control[dest]=x['attacker']
    for k in x['besiegers']:
        if n.banners[k].strength>0: n.banners[k].tile=dest
    del n.sieges[dest]

def retreat_garrison(n,dest,ids,retreats):
    if set(retreats)!=set(ids): raise ValueError('Exact surviving garrison retreats required')
    for k,d in retreats.items():
        f=n.banners[k].faction
        if d in n.sieges or n.control.get(d)!=f or n.routes.get(edge(dest,d)) not in ('land','river_crossing'):
            raise ValueError('Illegal garrison retreat')
        if any(b.tile==d and b.faction!=f and b.strength>0 for b in n.banners.values()): raise ValueError('Hostile retreat destination')
        n.banners[k].tile=d

def garrison(s,dest,x):
    return sorted(k for k,b in s.banners.items() if b.tile==dest and b.faction==x['defender'] and b.strength>0)

def assault(s,actor,dest,battle_id,resolver,outcomes,result,retreats=None):
    x=current(s,actor,dest);now=(s.calendar.year,s.calendar.month)
    if x['last_action']==now: raise ValueError('Siege already acted this month')
    if not isinstance(battle_id,str) or not battle_id.strip() or battle_id in s.battle_results: raise ValueError('Invalid or reused battle ID')
    if resolver not in ('WOTR','ABSTRACT') or result not in ('stormed','repulsed'): raise ValueError('Invalid assault outcome')
    attackers=sorted(x['besiegers']);defenders=garrison(s,dest,x)
    units=active_units(s,attackers+defenders)
    if set(outcomes)!=set(units): raise ValueError('Exact siege participants required')
    n=deepcopy(s);retreats={} if retreats is None else retreats
    for u,row in outcomes.items():
        k,v=units[u]
        if set(row)!={'survivors','permanent','temporary'} or any(not integer(z) for z in row.values()) or sum(row.values())!=v: raise ValueError('Unreconciled siege result')
        n.banners[k].units[u]=row['survivors']
        n.permanent_losses[u]=n.permanent_losses.get(u,0)+row['permanent']
        n.temporary_removals[u]=n.temporary_removals.get(u,0)+row['temporary']
    y=n.sieges[dest]
    if result=='stormed':
        if not any(n.banners[k].strength>0 for k in attackers): raise ValueError('No surviving attacker')
        retreat_garrison(n,dest,[k for k in defenders if n.banners[k].strength>0],retreats)
        capture(n,dest,y)
    else:
        if retreats: raise ValueError('Unexpected retreat')
        y['last_action']=now;y['battery_bonus']=0;y['battery_month']=None
    n.battle_results[battle_id]={'kind':'siege','dest':dest,'resolver':resolver,'result':result,'snapshot':units,'outcomes':deepcopy(outcomes),'retreats':deepcopy(retreats),'battery_bonus':bonus(s,dest)}
    reconcile_sieges(n)
    n.history.append((s.calendar.year,s.calendar.month,actor,'assault',battle_id))
    return n

def surrender(s,actor,dest,retreats):
    x=current(s,actor,dest,False)
    n=deepcopy(s);y=n.sieges[dest]
    retreat_garrison(n,dest,garrison(n,dest,y),retreats)
    capture(n,dest,y)
    n.history.append((s.calendar.year,s.calendar.month,actor,'surrender',dest))
    return n

def close_siege_phase(s,actor):
    require(s,actor,'siege');now=(s.calendar.year,s.calendar.month)
    if s.siege_contacts or any(s.controllers[x['attacker']]==actor and x['last_action']!=now for x in s.sieges.values()):
        raise ValueError('Unresolved siege decisions')
    return advance(deepcopy(s),{'siege_phase':'complete'})
