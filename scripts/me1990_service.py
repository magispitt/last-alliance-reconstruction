"""Explicit seasonal service transitions. No historical standing/levy share or loss rate.
Reserve SP retain unit identity and home, cannot fight or pay active military upkeep.
"""
from copy import deepcopy
from decimal import Decimal as D
from me1990_banners import integer,require,restricted,reconcile_sieges
from me1990_winter import check,connected
from me1990_physical_supply import audit as grain_audit,open_tile
from me1990_fiscal import audit as fiscal_audit,ceil

def units(s):
    return {u:(k,v) for k,b in s.banners.items() for u,v in b.units.items()}

def initialize_service(s,policy):
    if s.service or not s.physical_supply or not s.fiscal or s.history or s.order or s.calendar.season!='campaign' or s.calendar.month!=1:
        raise ValueError('Initialize service at campaign opening')
    if policy.get('classification')!='GAMEPLAY_ASSUMPTION':raise ValueError('Explicit service assumption required')
    us=units(s)
    if not set(policy['levy_homes'])<=set(us):raise ValueError('Unknown levy unit')
    for u,t in policy['levy_homes'].items():
        b=s.banners[us[u][0]]
        if s.control.get(t)!=b.faction or s.settlements[t]=='none':raise ValueError('Invalid levy home')
    n=deepcopy(s);n.service={'policy':deepcopy(policy),'reserves':dict.fromkeys(policy['levy_homes'],0),'initial_sp':sum(v for k,v in us.values()),'initial_recruited':s.recruited_sp,'initial_permanent':sum(s.permanent_losses.values()),'initial_temporary':sum(s.temporary_removals.values())}
    audit(n);return n

def audit(s):
    l=s.service;us=units(s)
    active=sum(v for k,v in us.values());reserve=sum(l['reserves'].values())
    permanent=sum(s.permanent_losses.values())-l['initial_permanent']
    temporary=sum(s.temporary_removals.values())-l['initial_temporary']
    recruited=s.recruited_sp-l['initial_recruited']
    assert all(integer(v) for v in l['reserves'].values())
    assert set(l['reserves'])<=set(us) and active+reserve+permanent+temporary==l['initial_sp']+recruited
    return {'active':active,'reserve':reserve,'permanent':permanent,'temporary':temporary,'recruited':recruited,'initial':l['initial_sp']}

def phase(s,actor):
    if not s.service:raise ValueError('Service mode required')
    if s.calendar.season=='campaign':require(s,actor,'subsistence')
    else:
        check(s,'winter_quarters')
        if actor not in s.controllers.values():raise ValueError('Unknown actor')
    if s.pending_battle or s.contacts or s.siege_contacts:raise ValueError('Unresolved contact')

def change(s,actor,orders,recall=False):
    phase(s,actor)
    if recall and s.calendar.season!='campaign':raise ValueError('Recall only before campaigning subsistence')
    n=deepcopy(s);l=n.service;us=units(n)
    for u,v in sorted(orders.items()):
        if u not in l['reserves'] or not integer(v,1):raise ValueError('Not an authorized levy')
        k,active=us[u];b=n.banners[k];home=l['policy']['levy_homes'][u]
        if n.controllers[b.faction]!=actor or b.tile!=home or restricted(n,k) or not open_tile(n,b.faction,home) or home not in connected(n,b.faction):
            raise ValueError('Service change requires safe connected home and controlled banner')
        if recall:
            if v>l['reserves'][u]:raise ValueError('Recall exceeds reserve')
            l['reserves'][u]-=v;b.units[u]+=v
        else:
            if v>active:raise ValueError('Discharge exceeds active')
            b.units[u]-=v;l['reserves'][u]+=v
    audit(n);n.history.append((n.calendar.year,n.calendar.month,actor,'recall' if recall else 'demobilize',dict(orders)))
    return n

def shortages(s,actor):
    """Period demand by location and faction; no inferred losses."""
    phase(s,actor);days=s.physical_supply['policy']['month_days' if s.calendar.season=='campaign' else 'winter_days']
    food={};fiscal={}
    for f in s.controllers:
        if s.controllers[f]!=actor:continue
        bs=[b for b in s.banners.values() if b.faction==f and b.strength]
        for b in bs:
            key=(f,b.tile)
            food[key]=food.get(key,0)+b.strength*days*s.physical_supply['policy']['kg_per_sp_day']
        l=s.fiscal;cost=ceil(D(l['sp_days'][f]+sum(b.strength for b in bs)*days)*D(l['policy']['annual_token_cost_per_sp'][f])/365)-l['maintenance_paid'][f]
        fiscal[f]=max(0,cost-s.treasury[f])
    deficits={}
    for (f,t),v in food.items():
        deficits[t]=deficits.get(t,0)+max(0,v-(s.physical_supply['stores'][t] if s.control[t]==f else 0))
    return {'grain_kg':deficits,'fiscal_tokens':fiscal}

def adjudicate_shortfall(s,actor,losses,reason):
    """Referee-authorized pre-period removals only, not a starvation formula.
    Requires a genuine shortfall; losses must affect an unfunded location/faction.
    Remaining obligations still require normal payment.
    """
    before=shortages(s,actor)
    if not any(before['grain_kg'].values()) and not any(before['fiscal_tokens'].values()):raise ValueError('No shortfall to adjudicate')
    if not isinstance(reason,str) or not reason.strip() or not losses:raise ValueError('Explicit nonempty outcome and reason required')
    n=deepcopy(s);us=units(n)
    for u,row in sorted(losses.items()):
        if u not in us or set(row)!= {'permanent','temporary'} or not all(integer(v) for v in row.values()):raise ValueError('Invalid explicit outcome')
        k,v=us[u];b=n.banners[k];lost=sum(row.values())
        if n.controllers[b.faction]!=actor or not 0<lost<=v or not (before['grain_kg'].get(b.tile,0) or before['fiscal_tokens'].get(b.faction,0)):
            raise ValueError('Outcome must address controlled shortfall')
        b.units[u]-=lost
        n.permanent_losses[u]=n.permanent_losses.get(u,0)+row['permanent']
        n.temporary_removals[u]=n.temporary_removals.get(u,0)+row['temporary']
    reconcile_sieges(n);audit(n)
    n.history.append((n.calendar.year,n.calendar.month,actor,'external_shortfall_outcome',{'reason':reason,'losses':deepcopy(losses),'before':before,'after':shortages(n,actor)}))
    return n
