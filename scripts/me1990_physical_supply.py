"""Opt-in finite cereal ledger, integer kg; scenario parameters, not measured capacity.
Prepay a period at its start, using current SP. No extra march ration in this mode.
"""
from copy import deepcopy
from me1990_banners import integer,edge,require,advance,invested
from me1990_winter import check,step

def initialize_supply(s,sectors,tiles,policy):
    if s.physical_supply or s.history or s.calendar.season!='campaign' or s.calendar.month!=1 or s.order:
        raise ValueError('Initialize before campaign')
    if policy.get('classification')!='GAMEPLAY_ASSUMPTION' or not all(integer(policy.get(k),1) for k in ('kg_per_sp_day','month_days','winter_days','edge_capacity_kg','entry_capacity_kg')):
        raise ValueError('Explicit positive policy required')
    if 6*policy['month_days']+policy['winter_days']!=365:raise ValueError('Period days must total 365')
    winter=policy.get('winter_capacity')
    if winter is not None and (set(winter)!={'edge_capacity_kg','entry_capacity_kg','provenance'} or not all(integer(winter[k]) for k in ('edge_capacity_kg','entry_capacity_kg')) or not isinstance(winter['provenance'],str) or not winter['provenance'].strip()):
        raise ValueError('Invalid explicit winter capacity')
    if set(policy['entries'])!=set(s.controllers) or any(s.control.get(t)!=f for f,t in policy['entries'].items()):raise ValueError('Invalid entry')
    if set(tiles)!=set(s.control) or any(not integer(v) for v in tiles.values()):raise ValueError('Invalid local stock')
    if any(not isinstance(k,str) or set(v)!= {'owner','kg'} or v['owner'] not in s.controllers or not integer(v['kg']) for k,v in sectors.items()):raise ValueError('Invalid reserves')
    n=deepcopy(s);n.physical_supply={'policy':deepcopy(policy),'reserves':deepcopy(sectors),'stores':dict(tiles),'consumed':dict.fromkeys(s.controllers,0),'lost':0,'used_edges':{},'used_entries':{},'period':None,'initial_kg':sum(tiles.values())+sum(v['kg'] for v in sectors.values())}
    audit(n);return n

def audit(s):
    l=s.physical_supply
    amounts=list(l['stores'].values())+[v['kg'] for v in l['reserves'].values()]+list(l['consumed'].values())+[l['lost']]
    produced=sum(x['kg'] for x in l.get('harvest_log',[]))
    assert all(integer(x) for x in amounts) and sum(amounts)==l['initial_kg']+produced
    return {'reserve_kg':sum(v['kg'] for v in l['reserves'].values()),'store_kg':sum(l['stores'].values()),'consumed_kg':sum(l['consumed'].values()),'lost_kg':l['lost'],'initial_kg':l['initial_kg'],**({'produced_kg':produced} if 'harvest_log' in l else {})}

def phase(s,actor):
    if not s.physical_supply:raise ValueError('Physical mode required')
    if s.calendar.season=='campaign':require(s,actor,'subsistence')
    else:
        check(s,'winter_quarters')
        if actor not in s.controllers.values():raise ValueError('Unknown actor')

def period(n):
    l=n.physical_supply;k=(n.calendar.year,n.calendar.season,n.calendar.month)
    if l['period']!=k:
        l['period']=k;l['used_edges']={};l['used_entries']={}
    return l

def open_tile(s,f,t):
    return s.control.get(t)==f and t not in s.sieges and not any(b.tile==t and b.strength>0 and b.faction!=f for b in s.banners.values())

def capacity(s,key):
    p=s.physical_supply['policy']
    return p.get('winter_capacity',p)[key] if s.calendar.season=='winter' else p[key]

def deliver(s,actor,faction,source,path,kg):
    """Source is an off-map sector ID or existing local depot ID; path includes entry/origin.
    Full transfer occurs only after every edge and entry has capacity and friendly access.
    """
    phase(s,actor)
    if s.controllers.get(faction)!=actor or not integer(kg,1) or not isinstance(path,list) or not path or len(set(path))!=len(path):raise ValueError('Invalid delivery')
    if not all(open_tile(s,faction,t) for t in path):raise ValueError('Supply route blocked')
    n=deepcopy(s);l=period(n);p=l['policy']
    if source in l['reserves']:
        v=l['reserves'][source]
        if v['owner']!=faction or path[0]!=p['entries'][faction] or kg>v['kg']:raise ValueError('Invalid reserve draw')
        used=l['used_entries'].get(faction,0)
        if used+kg>capacity(n,'entry_capacity_kg'):raise ValueError('Entry capacity exceeded')
        l['used_entries'][faction]=used+kg;v['kg']-=kg
    elif source in l['stores']:
        if path[0]!=source or len(path)<2 or l['stores'][source]<kg:raise ValueError('Invalid depot transfer')
        l['stores'][source]-=kg
    else:raise ValueError('Unknown source')
    for a,b in zip(path,path[1:]):
        e=edge(a,b)
        if e not in n.routes:raise ValueError('Unauthorized supply route')
        k=tuple(sorted(e));used=l['used_edges'].get(k,0)
        if used+kg>capacity(n,'edge_capacity_kg'):raise ValueError('Shared edge capacity exceeded')
        l['used_edges'][k]=used+kg
    l['stores'][path[-1]]+=kg
    n.history.append((n.calendar.year,n.calendar.month,actor,'physical_delivery',{'faction':faction,'source':source,'path':list(path),'kg':kg}))
    audit(n);return n

def consume(n,ids,days):
    l=period(n);demands={}
    for k in sorted(ids):
        b=n.banners[k];need=b.strength*l['policy']['kg_per_sp_day']*days
        # Existing stocks inside a besieged settlement can feed its garrison; deliveries cannot enter.
        if n.control[b.tile]!=b.faction or l['stores'][b.tile]<need:raise ValueError('Physical grain shortfall: '+k)
        l['stores'][b.tile]-=need;l['consumed'][b.faction]+=need;demands[k]=need
    audit(n);return demands

def subsist_physical(s,actor):
    require(s,actor,'subsistence');phase(s,actor)
    n=deepcopy(s);demands=consume(n,s.owned(),n.physical_supply['policy']['month_days'])
    if n.fiscal:
        from me1990_fiscal import charge
        charge(n,actor,n.physical_supply['policy']['month_days'])
    return advance(n,{'physical_grain_kg':demands})

def quarters_physical(s):
    check(s,'winter_quarters')
    if not s.physical_supply:raise ValueError('Physical mode required')
    n=deepcopy(s);active={k for k,b in n.banners.items() if b.strength>0}
    demands=consume(n,active,n.physical_supply['policy']['winter_days'])
    if n.fiscal:
        from me1990_fiscal import charge
        for actor in sorted(set(n.controllers.values())):charge(n,actor,n.physical_supply['policy']['winter_days'])
    n.winter_funded=active
    return step(n,{'physical_grain_kg':demands})
