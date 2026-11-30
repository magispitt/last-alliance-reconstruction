"""Explicit annual fiscal renewal and bounded scheduled grain releases.
All plans are referee-authorized GAMEPLAY_ASSUMPTION, not historical output.
"""
from copy import deepcopy
from me1990_banners import integer
from me1990_calendar import Calendar
from me1990_fiscal import audit as fiscal_audit
from me1990_physical_supply import audit as grain_audit,open_tile
from me1990_winter import connected

def opening(s):
    if s.calendar!=Calendar(s.calendar.year) or s.order or s.contacts or s.siege_contacts or s.pending_battle:
        raise ValueError('Requires actual year opening before initiative')

def renew(s,p):
    opening(s)
    if not s.fiscal or not s.physical_supply or s.calendar.year!=s.fiscal['year']+1:
        raise ValueError('Exactly one renewal for next year')
    y=s.fiscal['year'];fs=set(s.controllers)
    expected={(y,'campaign',m,a) for m in range(1,7) for a in set(s.controllers.values())}
    expected|={(y,'winter',None,a) for a in set(s.controllers.values())}
    if set(s.fiscal['periods'])!=expected or len(s.fiscal['periods'])!=len(expected) or not s.history or s.history[-1][:3]!=(y,'winter','spring_equinox_magic'):
        raise ValueError('Prior year not fully completed')
    if p.get('classification')!='GAMEPLAY_ASSUMPTION' or p.get('year')!=s.calendar.year or not isinstance(p.get('provenance'),str) or not p['provenance'].strip():
        raise ValueError('Explicit annual provenance required')
    for k in ('carryover','local_release_pct','offmap'):
        if set(p[k])!=fs:raise ValueError('Incomplete faction plan')
    prior=fiscal_audit(s);grain_audit(s);n=deepcopy(s);l=n.fiscal
    carry={};local={};off={};remitted={}
    for f in sorted(fs):
        carry[f]=p['carryover'][f]
        if not integer(carry[f],0,s.treasury[f]) or not integer(p['local_release_pct'][f],0,100):raise ValueError('Invalid carry or local release')
        remitted[f]=s.treasury[f]-carry[f]
        # Occupation alone does not convey entitlement to annual production.
        entitled={t for t in connected(s,f) if s.ownership[t]==f and open_tile(s,f,t)}
        local[f]=sum(s.economy['revenue'][t] for t in entitled)*p['local_release_pct'][f]//100
        sector_plan=p['offmap'][f]
        for k,row in sector_plan.items():
            if k not in s.physical_supply['reserves'] or s.physical_supply['reserves'][k]['owner']!=f or set(row)!={'ceiling','release'} or not integer(row['ceiling']) or not integer(row['release'],0,row['ceiling']):
                raise ValueError('Invalid sector appropriation')
        if sum(v['ceiling'] for v in sector_plan.values())>l['policy']['offmap_tokens'][f]:raise ValueError('Exceeds conditional faction ceiling')
        off[f]=sum(v['release'] for v in sector_plan.values())
        if off[f] and not open_tile(s,f,s.economy['seats'][f]):raise ValueError('Offmap appropriation seat unavailable')
    harvest=p['harvest']
    for source,row in harvest.items():
        if set(row)!={'owner','ceiling_kg','release_kg','month'} or row['owner'] not in fs or not integer(row['ceiling_kg']) or not integer(row['release_kg'],0,row['ceiling_kg']) or not integer(row['month'],1,6):
            raise ValueError('Invalid harvest authorization')
        if source in s.physical_supply['reserves']:
            if s.physical_supply['reserves'][source]['owner']!=row['owner']:raise ValueError('Foreign reserve')
        elif source not in s.control or s.ownership[source]!=row['owner']:
            raise ValueError('Unknown or foreign production site')
    archive=deepcopy(l.get('archive',[]))
    archive.append({'year':y,'summary':prior,'carryover':carry,'remitted':remitted,'periods':deepcopy(l['periods']),'policy':deepcopy(l['policy']),'plan':deepcopy(l.get('plan')),'local':deepcopy(l['local']),'offmap':deepcopy(l['offmap'])})
    total={f:carry[f]+local[f]+off[f] for f in fs}
    n.treasury=dict(total)
    l.update({'year':n.calendar.year,'appropriated':total,'local':local,'offmap':off,'carryover':carry,'sp_days':dict.fromkeys(fs,0),'maintenance_paid':dict.fromkeys(fs,0),'recruitment_paid':dict.fromkeys(fs,0),'periods':[],'archive':archive,'plan':deepcopy(p)})
    n.physical_supply.setdefault('harvest_log',[])
    n.history.append((n.calendar.year,'annual_renewal',{'local':local,'offmap':off,'carryover':carry,'remitted':remitted}))
    cumulative(n);grain_audit(n);return n

def release(s,source):
    if s.calendar.season!='campaign' or s.calendar.phase!='subsistence' or s.order or s.fiscal['year']!=s.calendar.year:raise ValueError('Release before monthly initiative')
    p=s.fiscal.get('plan')
    if not p or source not in p['harvest']:raise ValueError('No authorized harvest')
    row=p['harvest'][source];y=s.calendar.year
    if row['month']!=s.calendar.month or any(x['year']==y and x['source']==source for x in s.physical_supply['harvest_log']):raise ValueError('Wrong month or already released')
    n=deepcopy(s);l=n.physical_supply;kg=row['release_kg'];f=row['owner']
    if source in l['reserves']:
        if l['reserves'][source]['owner']!=f:raise ValueError('Foreign reserve')
        l['reserves'][source]['kg']+=kg
    else:
        if kg and (n.ownership[source]!=f or not open_tile(n,f,source) or source not in connected(n,f)):raise ValueError('Production site inaccessible')
        l['stores'][source]+=kg
    record={'year':y,'source':source,'owner':f,'month':row['month'],'ceiling_kg':row['ceiling_kg'],'kg':kg}
    l['harvest_log'].append(record);n.history.append((y,n.calendar.month,'harvest_release',record))
    grain_audit(n);return n

def cumulative(s):
    l=s.fiscal;current=fiscal_audit(s);out={}
    for f in s.controllers:
        fresh=l['local'][f]+l['offmap'][f];maintenance=current[f]['maintenance'];recruitment=current[f]['recruitment'];remitted=0
        prev=0
        for row in l.get('archive',[]):
            a=row['summary'][f]
            assert a['appropriated']==prev+row['local'][f]+row['offmap'][f]
            assert a['remaining']==row['carryover'][f]+row['remitted'][f]
            fresh+=row['local'][f]+row['offmap'][f];maintenance+=a['maintenance'];recruitment+=a['recruitment'];remitted+=row['remitted'][f]
            prev=row['carryover'][f]
        assert current[f]['appropriated']==prev+l['local'][f]+l['offmap'][f]
        assert fresh==maintenance+recruitment+remitted+current[f]['remaining']
        out[f]={'new_appropriations':fresh,'maintenance':maintenance,'recruitment':recruitment,'remitted':remitted,'remaining':current[f]['remaining']}
    return out
