"""Draft ME1990 winter administration, original phase order from audited pp.35,39–47.
All costs, allocations and eligibility simplifications are GAMEPLAY_ASSUMPTION.
No historical economic calibration. Winter actions are global phase transactions.
"""
from copy import deepcopy
from me1990_banners import integer,edge,restricted,reconcile_sieges

DEFERRED={'autumn_equinox_magic','events','diplomacy','construction','espionage','spring_equinox_magic'}

def initialize(s,config):
    if s.economy or s.history or s.calendar.season!='campaign' or s.calendar.month!=1 or s.order or s.calendar.phase!='subsistence':
        raise ValueError('Economy may only be initialized at campaign start')
    if config.get('classification')!='GAMEPLAY_ASSUMPTION': raise ValueError('Explicit gameplay economics required')
    factions=set(s.controllers);tiles=set(s.control)
    for key,expected in [('treasury',factions),('manpower',factions),('stockpiles',tiles),('revenue',tiles)]:
        if set(config[key])!=expected or any(not integer(v) for v in config[key].values()): raise ValueError('Invalid '+key)
    if set(config['seats'])!=factions or any(t not in tiles or s.control[t]!=f for f,t in config['seats'].items()): raise ValueError('Invalid seats')
    for k in ('winter_rations','siege_extra','recruit_cost','stockpile_cost'):
        if not integer(config[k],1): raise ValueError('Invalid cost '+k)
    n=deepcopy(s)
    n.economy=deepcopy(config)
    n.treasury=deepcopy(config['treasury']);n.manpower=deepcopy(config['manpower']);n.stockpiles=deepcopy(config['stockpiles'])
    return n

def check(s,phase):
    if not s.economy or s.calendar.season!='winter' or s.calendar.phase!=phase or s.order or s.contacts or s.siege_contacts or s.pending_battle:
        raise ValueError('Wrong winter phase or unresolved campaign state')

def step(n,event):
    n.history.append((n.calendar.year,'winter',n.calendar.phase,deepcopy(event)))
    n.calendar=n.calendar.advance()
    return n

def defer(s,reason):
    p=s.calendar.phase;check(s,p)
    if p not in DEFERRED or not isinstance(reason,str) or not reason.strip(): raise ValueError('Cannot defer implemented phase')
    return step(deepcopy(s),{'deferred':reason})

def quarters(s,plans):
    check(s,'winter_quarters')
    if s.physical_supply: raise ValueError('Use physical winter quarters')
    active={k for k,b in s.banners.items() if b.strength>0}
    if set(plans)!=active: raise ValueError('Every active banner requires winter plan')
    n=deepcopy(s);n.winter_funded.clear()
    for k,p in sorted(plans.items()):
        b=n.banners[k];locked=restricted(s,k)
        if set(p)!= {'baggage','stockpile','losses'}: raise ValueError('Invalid winter plan')
        demand=s.economy['winter_rations']+(s.economy['siege_extra'] if locked else 0)
        bag,stock=p['baggage'],p['stockpile']
        if not integer(bag,0,b.baggage) or not integer(stock,0,n.stockpiles[b.tile]) or bag+stock>demand: raise ValueError('Invalid winter ration allocation')
        if stock and n.control[b.tile]!=b.faction: raise ValueError('No access to local stores')
        losses=p['losses']
        if bag+stock==demand:
            if losses: raise ValueError('Unexpected winter losses')
            n.winter_funded.add(k)
        else:
            # No invented loss rate; all currently available supplies must be used first.
            if bag!=b.baggage or (n.control[b.tile]==b.faction and stock!=n.stockpiles[b.tile]): raise ValueError('Available winter supplies must be used')
            if locked and k in {i for x in s.sieges.values() for i in x['besiegers']}: raise ValueError('Unfunded siege: lift before winter maintenance')
            if set(losses)!={u for u,v in b.units.items() if v>0} or any(not integer(v,0,b.units[u]) for u,v in losses.items()): raise ValueError('Exact external winter losses required')
            for u,v in losses.items():
                b.units[u]-=v;n.permanent_losses[u]=n.permanent_losses.get(u,0)+v
        b.baggage-=bag;n.stockpiles[b.tile]-=stock
    reconcile_sieges(n)
    return step(n,{'plans':plans,'funded':sorted(n.winter_funded)})

def lift(s,dest):
    check(s,'winter_quarters')
    if dest not in s.sieges: raise ValueError('Unknown siege')
    n=deepcopy(s);del n.sieges[dest]
    n.history.append((n.calendar.year,'winter','siege_withdrawal',dest))
    return n

def connected(s,f):
    seat=s.economy['seats'][f]
    if s.control[seat]!=f or seat in s.sieges: return set()
    found={seat};todo=[seat]
    while todo:
        p=todo.pop()
        for e in s.routes:
            if p not in e: continue
            d=next(iter(e-{p}))
            if d not in found and s.control[d]==f and d not in s.sieges and not any(b.strength and b.tile==d and b.faction!=f for b in s.banners.values()):
                found.add(d);todo.append(d)
    return found

def revenue(s):
    check(s,'revenue');n=deepcopy(s);income={}
    if s.fiscal:
        from me1990_fiscal import audit
        audit(n)
        return step(n,{'income':dict.fromkeys(n.controllers,0),'reason':'Already appropriated at year start; no duplicate fiscal credit'})
    for f in sorted(s.controllers):
        income[f]=sum(s.economy['revenue'][t] for t in connected(s,f));n.treasury[f]+=income[f]
    return step(n,{'income':income})

def eligible(s,k,require_active=True):
    if k not in s.banners: raise ValueError('Unknown banner')
    b=s.banners[k]
    if (require_active and not b.strength) or restricted(s,k) or b.tile not in connected(s,b.faction) or s.settlements[b.tile]=='none':
        raise ValueError('Requires supplied friendly settlement')
    return b

def recruit(s,orders):
    check(s,'recruitment');n=deepcopy(s)
    used={u for b in s.banners.values() for u in b.units}
    for k,units in sorted(orders.items()):
        b=eligible(n,k);f=b.faction
        if not units or any(not isinstance(u,str) or not u.strip() or u in used or not integer(v,1) for u,v in units.items()): raise ValueError('Invalid new unit')
        sp=sum(units.values());cost=sp*s.economy['recruit_cost']
        if sp>n.manpower[f] or cost>n.treasury[f]: raise ValueError('Recruitment exceeds budget')
        n.manpower[f]-=sp;n.treasury[f]-=cost;n.recruited_sp+=sp;b.units.update(units);used.update(units)
    if n.fiscal:
        from me1990_fiscal import audit
        for f in n.controllers:n.fiscal['recruitment_paid'][f]+=s.treasury[f]-n.treasury[f]
        audit(n)
    return step(n,{'recruits':orders})

def recover(s,orders):
    check(s,'recovery');n=deepcopy(s)
    for k,units in sorted(orders.items()):
        b=eligible(n,k,False)
        if any(u not in b.units or not integer(v,1,n.temporary_removals.get(u,0)) for u,v in units.items()): raise ValueError('Recovery exceeds temporary removals')
        for u,v in units.items(): b.units[u]+=v;n.temporary_removals[u]-=v
    return step(n,{'recovered':orders})

def baggage(s,purchases,loads):
    check(s,'baggage')
    if s.physical_supply and (purchases or loads): raise ValueError('Abstract baggage purchases unavailable in physical mode')
    n=deepcopy(s)
    for t,v in sorted(purchases.items()):
        f=n.control.get(t)
        if f not in n.controllers or t not in connected(n,f) or n.settlements[t]=='none' or not integer(v,1): raise ValueError('Invalid stockpile purchase')
        cost=v*s.economy['stockpile_cost']
        if cost>n.treasury[f]: raise ValueError('Stockpile purchase exceeds treasury')
        n.treasury[f]-=cost;n.stockpiles[t]+=v
    for k,v in sorted(loads.items()):
        if k not in n.banners: raise ValueError('Unknown banner')
        b=n.banners[k]
        if not b.strength or n.control[b.tile]!=b.faction or not integer(v,1,min(6-b.baggage,n.stockpiles[b.tile])): raise ValueError('Invalid baggage transfer')
        if not restricted(n,k) and b.tile not in connected(n,b.faction): raise ValueError('Disconnected supply')
        n.stockpiles[b.tile]-=v;b.baggage+=v
    return step(n,{'purchases':purchases,'loaded':loads})

def deploy(s,orders):
    check(s,'deployment');n=deepcopy(s)
    for k,d in sorted(orders.items()):
        b=eligible(n,k)
        if n.routes.get(edge(b.tile,d)) not in ('land','river_crossing') or d not in connected(n,b.faction) or d in n.sieges: raise ValueError('Invalid winter deployment')
        b.tile=d
    return step(n,{'deployments':orders})
