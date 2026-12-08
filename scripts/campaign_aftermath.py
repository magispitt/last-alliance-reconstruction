"""Referee-controlled campaign diplomacy, recovery and fortress outcomes.
All combat and siege results are externally determined. No new historical claims.
"""
import heapq
import math
import copy
from fractions import Fraction
import campaign_tools as tools
core = tools.core
check = core.check


def reason_required(reason):
    check(isinstance(reason,str) and bool(reason.strip()),'Referee reason required')


def month_index(s):
    return 12*s['year']+s['month']-1


def begin(s):
    """Preserve delayed recuperation within the existing conserved regroup bucket."""
    held={}
    now=month_index(s)
    for k,a in s['armies'].items():
        schedule=a.get('recovery_schedule',[])
        future=[r for r in schedule if r['due']>now]
        counts={}
        for r in future:
            for p,n in r['units'].items(): counts[p]=counts.get(p,0)+n
        for p,n in counts.items():
            check(a.get('regroup',{}).get(p,0)>=n,'Invalid recovery schedule')
            a['regroup'][p]-=n
        held[k]=(future,counts)
    core.begin(s)
    for k,(future,counts) in held.items():
        if future:
            a=s['armies'][k];a['recovery_schedule']=future
            for p,n in counts.items(): a.setdefault('regroup',{})[p]=n
        else: s['armies'][k].pop('recovery_schedule',None)


def safe_routes(s,k):
    """Single-source paths over friendly transit, excluding occupied hostile nodes."""
    a=s['armies'][k]; f=a['faction']; origin=a['hex'];adj=core.adjacency(s)
    occupied={x['hex'] for x in s['armies'].values() if x['status']!='inactive' and core.count(x) and core.hostile(s,f,x['faction'])}
    dist={origin:Fraction(0)};prev={};todo=[(Fraction(0),origin)]
    while todo:
        d,h=heapq.heappop(todo)
        if d!=dist[h]:continue
        for n in adj.get(h,[]):
            if n in occupied or not core.access(s,f,s['hexes'][n]['controller'],'transit'):continue
            if not core.factor(s,h,n):continue
            w=d+Fraction(s['edges'][core.edge(h,n)]['mp'])/core.factor(s,h,n)
            if w<dist.get(n,math.inf):dist[n]=w;prev[n]=h;heapq.heappush(todo,(w,n))
    return dist,prev


def retreat_options(s,k):
    """Rank candidate destinations. Stock is not reserved and no arrival is guaranteed."""
    a=s['armies'][k]; f=a['faction'];dist,prev=safe_routes(s,k);need=30*core.demand(s,a)
    candidates={}
    for key,p in s['depots'].items():
        h=p['hex'];available=min(p['modules']*core.MODULE,p['stock']+p.get('market',0)+sum(x['q'] for x in s['shipments'] if x['dst']==key))
        if h in dist and core.access(s,f,p['owner'],'supply') and core.access(s,f,s['hexes'][h]['controller'],'supply') and available>0:
            row=candidates.setdefault(h,dict(depots=[],potential=0,home=h==a['home']))
            row['depots'].append(key);row['potential']+=available
    h=a['home']
    if h in dist and s['hexes'][h]['controller']==f:candidates.setdefault(h,dict(depots=[],potential=0,home=True))
    result=[]
    for h,r in candidates.items():
        path=[h]
        while path[-1]!=a['hex']:path.append(prev[path[-1]])
        result.append(dict(destination=h,mp=float(dist[h]),path=list(reversed(path)),monthly_need=need,**r))
    return sorted(result,key=lambda r:(r['potential']<need,r['mp'],not r['home'],r['destination']))


def withdraw(s,k,destination=None,reason='Referee orders withdrawal'):
    reason_required(reason)
    check(s['phase'] in ('orders','running') and not s.get('pending') and k in s['armies'],'Resolve battle before withdrawal')
    a=s['armies'][k];check(a['status']=='active' and (core.count(a) or sum(a.get('regroup',{}).values())),'No surviving active army')
    options=retreat_options(s,k)
    # Avoid a no-op destination when a real withdrawal is requested.
    opts=[r for r in options if r['destination']!=a['hex'] and (destination is None or r['destination']==destination)]
    check(opts,'No eligible friendly depot/home withdrawal route; referee ruling needed')
    r=opts[0]
    s.setdefault('standing_marches',{})[k]=dict(destination=r['destination'],purpose='withdraw',safe_only=True)
    a['path']=[]
    if s['phase']=='orders' and core.count(a):
        core.order(s,k,r['path'],'withdraw')
    s.setdefault('withdrawals',[]).append(dict(army=k,destination=r['destination'],year=s['year'],month=s['month'],reason=reason))
    return r


def record_battle(s,battle_id,reason,outcomes=None,groups=None,seed=None,retreats=None):
    """Submit a real tabletop result and optional next-turn withdrawals as one transaction."""
    reason_required(reason);b=s.get('pending');check(b and b['id']==battle_id,'Unknown pending battle')
    check((outcomes is None)!=(groups is None),'Choose individual casualties or LB counter states')
    retreats=retreats or {};check(set(retreats)<=set(b['participants']),'Withdrawal must be a battle participant')
    if groups is not None:
        tools.resolve_lb(s,battle_id,groups,seed)
        # Proposed trial: shattered recovered wounded need two months rather than one.
        for item in s['battles'][-1]['groups']:
            if item['group']['state']!='shattered':continue
            counts={p:r['wounded'] for p,r in item['disposition'].items() if r['wounded']}
            if counts:s['armies'][item['group']['army']].setdefault('recovery_schedule',[]).append(dict(due=month_index(s)+2,units=counts))
    else:core.resolve(s,battle_id,outcomes)
    s['battles'][-1]['referee_reason']=reason
    for k,d in retreats.items():withdraw(s,k,d,reason)


def treaty(s,a,b,reason,transit=None,supply=None,peace=None):
    """Explicit mutually agreed diplomatic change; no automatic neutral consent."""
    reason_required(reason);check(s['phase']=='orders' and a in s['factions'] and b in s['factions'] and a!=b,'Invalid treaty parties')
    check(all(x is None or type(x) is bool for x in (transit,supply,peace)) and any(x is not None for x in (transit,supply,peace)),'Invalid agreement')
    if peace is False:
        check(transit is not True and supply is not True,'War declaration cannot grant friendly permissions')
        transit=supply=False
    if peace is not True and core.hostile(s,a,b):check(transit is not True and supply is not True,'Agree peace before friendly access')
    for f,g in ((a,b),(b,a)):
        for field,val in [('transit',transit),('supply',supply),('enemies',None if peace is None else not peace)]:
            if val is None:continue
            v=set(s['factions'][f].get(field,[]));v.add(g) if val else v.discard(g);s['factions'][f][field]=sorted(v)
    s.setdefault('treaties',[]).append(dict(a=a,b=b,transit=transit,supply=supply,peace=peace,reason=reason,year=s['year'],month=s['month']))


def fortress_outcome(s,fort_id,army,reason,result='surrender',battle_id=None):
    """External siege or negotiated surrender, with no invented defender casualties."""
    reason_required(reason);check(s['phase']=='orders' and not s.get('pending'),'Fortress outcome requires orders phase')
    check(result in ('surrender','assault','evacuation'),'Unknown fortress outcome')
    check(fort_id in s.get('fortresses',{}) and army in s['armies'],'Unknown fortress or army')
    fort=s['fortresses'][fort_id];a=s['armies'][army];f=a['faction'];h=fort['hex'];old=s['hexes'][h]['controller']
    check(a['status']=='active' and core.count(a)>0 and a['hex']==h,'Occupying force must physically be present')
    check(old in s['factions'] and core.hostile(s,f,old),'Hostile fortress required')
    check(not any(x['hex']==h and x['status']!='inactive' and (core.count(x) or sum(x.get('regroup',{}).values())) and core.hostile(s,f,x['faction']) for x in s['armies'].values()),'Resolve surviving defenders before transfer')
    if result=='assault':
        check(any(b['contact']['id']==battle_id and b['contact']['hex']==h and army in b['contact']['participants'] for b in s['battles']),'Recorded external assault result required')
    # Use the already tested unfortified occupation transaction after temporarily
    # excluding the local fort records; all assets transferred together.
    records={k:v for k,v in s['fortresses'].items() if v['hex']==h}
    for k in records:del s['fortresses'][k]
    try:tools.occupy(s,army,h,reason)
    finally:s['fortresses'].update(records)
    for k,v in records.items():
        if core.hostile(s,f,v['owner']):v['owner']=f
    for k in records:s.get('fort_blockades',{}).pop(k,None)
    s.setdefault('fortress_outcomes',[]).append(dict(fort=fort_id,army=army,result=result,battle_id=battle_id,reason=reason,year=s['year'],month=s['month']))


ACTIONS={'withdraw_to_supply':withdraw,'record_battle':record_battle,'treaty':treaty,'fortress_outcome':fortress_outcome}


def blockade(s,fort_id,besiegers,reason,edges=None,active=True):
    """Referee establishes/lifts an investment; supply only, not a combat result.
    Edges are actual registered contacts. All outside supply traffic on them is
    denied while an assigned besieging force remains present. Partial is explicit.
    """
    reason_required(reason)
    check(s['phase']=='orders' and type(active) is bool and fort_id in s.get('fortresses',{}),'Invalid blockade order')
    fort=s['fortresses'][fort_id];h=fort['hex'];old=s['hexes'][h]['controller']
    if not active:
        s.setdefault('fort_blockades',{}).pop(fort_id,None);return
    check(isinstance(besiegers,list) and besiegers and len(set(besiegers))==len(besiegers),'Designate actual besiegers')
    contacts={core.edge(h,n) for n in core.adjacency(s).get(h,[])}
    selected=contacts if edges is None else set(edges)
    check(selected and selected<=contacts,'Only registered incident links may be blockaded')
    for k in besiegers:
        a=s['armies'].get(k);check(a and a['status']=='active' and core.count(a)>0 and core.hostile(s,a['faction'],old) and (a['hex']==h or core.edge(a['hex'],h) in contacts),'Active hostile besieger must be present or adjacent')
    s.setdefault('fort_blockades',{})[fort_id]=dict(hex=h,edges=sorted(selected),besiegers=besiegers,reason=reason)


ACTIONS['fort_blockade']=blockade
