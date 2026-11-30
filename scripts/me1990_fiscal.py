"""Annual military appropriation and maintenance, conditional fiscal proxy.
Not actual cash, taxes, wages or historical army organization. Integer 100-tGVE tokens.
"""
from copy import deepcopy
from decimal import Decimal as D, ROUND_CEILING
from me1990_banners import integer
from me1990_winter import connected

def ceil(v):return int(v.to_integral_value(rounding=ROUND_CEILING))

def initialize_fiscal(s,p):
    if s.fiscal or not s.economy or not s.physical_supply or s.history or s.calendar.season!='campaign' or s.calendar.month!=1 or s.order:
        raise ValueError('Requires new physical campaign with initialized economy')
    fs=set(s.controllers)
    if any(s.treasury.values()) or p.get('classification')!='GAMEPLAY_ASSUMPTION' or p.get('case') not in ('roman','english'):
        raise ValueError('Explicit fiscal policy and zero prior treasury required')
    for k in ('offmap_tokens','annual_token_cost_per_sp','offmap_release_pct'):
        if set(p[k])!=fs:raise ValueError('Missing faction policy')
    for f in fs:
        if not integer(p['offmap_tokens'][f]) or not integer(p['offmap_release_pct'][f],0,100):raise ValueError('Invalid appropriation')
        rate=D(p['annual_token_cost_per_sp'][f])
        if not rate.is_finite() or rate<=0:raise ValueError('Invalid rate')
    n=deepcopy(s)
    local={f:sum(s.economy['revenue'][t] for t in connected(s,f)) for f in fs}
    off={f:p['offmap_tokens'][f]*p['offmap_release_pct'][f]//100 for f in fs}
    initial={f:local[f]+off[f] for f in fs}
    n.treasury=dict(initial)
    n.fiscal={'year':s.calendar.year,'policy':deepcopy(p),'appropriated':initial,'local':local,'offmap':off,
              'sp_days':dict.fromkeys(fs,0),'maintenance_paid':dict.fromkeys(fs,0),'recruitment_paid':dict.fromkeys(fs,0),'periods':[]}
    audit(n);return n

def audit(s):
    l=s.fiscal
    for f in s.controllers:
        assert all(integer(x) for x in (s.treasury[f],l['maintenance_paid'][f],l['recruitment_paid'][f],l['sp_days'][f]))
        assert s.treasury[f]+l['maintenance_paid'][f]+l['recruitment_paid'][f]==l['appropriated'][f]
    return {f:{'appropriated':l['appropriated'][f],'maintenance':l['maintenance_paid'][f],'recruitment':l['recruitment_paid'][f],'remaining':s.treasury[f],'sp_days':l['sp_days'][f]} for f in s.controllers}

def charge(n,actor,days):
    """Internal call on copied state; same transaction as physical period payment."""
    l=n.fiscal
    if n.calendar.year!=l['year']:raise ValueError('New year appropriation not implemented')
    key=(n.calendar.year,n.calendar.season,n.calendar.month,actor)
    if key in l['periods']:raise ValueError('Duplicate maintenance period')
    if not integer(days,1):raise ValueError('Invalid days')
    for f in sorted(n.controllers):
        if n.controllers[f]!=actor:continue
        sp=sum(b.strength for b in n.banners.values() if b.faction==f)
        total=l['sp_days'][f]+sp*days
        due=ceil(D(total)*D(l['policy']['annual_token_cost_per_sp'][f])/365)
        delta=due-l['maintenance_paid'][f]
        if delta>n.treasury[f]:raise ValueError('Fiscal maintenance shortfall: '+f)
        l['sp_days'][f]=total;l['maintenance_paid'][f]=due;n.treasury[f]-=delta
    l['periods'].append(key);audit(n)
