"""Persistent battle transaction, ME1990 pp.26–30,51–56 inspired.
Outcome inputs are campaign SP, not tabletop points or physical headcounts.
No combat algorithm, hero outcomes, recovery schedule or siege capture yet.
"""
from copy import deepcopy
from me1990_banners import require,advance,integer,edge,reconcile_sieges

FORTS={'capital','city','fortress'}

def groups(s,actor,dest):
    require(s,actor,'battle')
    if s.pending_battle: raise ValueError('Battle reserved')
    attackers=sorted(k for k,v in s.contacts.items() if v==dest)
    if not attackers or any(k not in s.owned() for k in attackers): raise ValueError('No legal contact')
    factions={s.banners[k].faction for k in attackers}
    if len(factions)!=1: raise ValueError('Mixed attacker factions unsupported')
    faction=next(iter(factions))
    defenders=sorted(k for k,b in s.banners.items() if b.tile==dest and b.strength>0 and b.faction!=faction)
    if len({s.banners[k].faction for k in defenders})>1: raise ValueError('Mixed defender factions unsupported')
    if any(s.controllers[s.banners[k].faction]==actor for k in defenders): raise ValueError('Friendly coalition battle unsupported')
    return attackers,defenders,faction

def active_units(s,ids):
    return {u:(k,v) for k in ids for u,v in s.banners[k].units.items() if v>0}

def begin(s,actor,battle_id,dest,resolver,commitments=None):
    attackers,defenders,faction=groups(s,actor,dest)
    if not isinstance(battle_id,str) or not battle_id.strip() or battle_id in s.battle_results: raise ValueError('Invalid or reused battle ID')
    if resolver not in ('WOTR','SBG','ABSTRACT'): raise ValueError('Unknown resolver')
    if not defenders: raise ValueError('No defending banner; use empty contact disposition')
    units=active_units(s,attackers+defenders)
    if resolver=='SBG':
        if dest in s.skirmished: raise ValueError('One preliminary skirmish per contact per player turn')
        if not commitments or not set(commitments)<=set(units) or any(not integer(v,1,units[u][1]) for u,v in commitments.items()): raise ValueError('Invalid detachment')
        if not any(units[u][0] in attackers for u in commitments) or not any(units[u][0] in defenders for u in commitments): raise ValueError('Both sides must commit')
    else:
        if commitments is not None: raise ValueError('Field battle commits all active units')
        commitments={u:v for u,(_,v) in units.items()}
    n=deepcopy(s)
    n.pending_battle={'id':battle_id,'dest':dest,'resolver':resolver,'attacker_faction':faction,'attackers':attackers,'defenders':defenders,
                      'committed':dict(commitments),'snapshot':units,'positions':{k:s.banners[k].tile for k in attackers+defenders}}
    return n

def finish_contact(n,b,win):
    dest=b['dest']; faction=b['attacker_faction']
    for k in b['attackers']:
        n.contacts.pop(k,None)
        if win and n.banners[k].strength>0:
            if n.settlements[dest] in FORTS and n.control[dest]!=faction:
                n.siege_contacts[k]=dest
            else:
                n.banners[k].tile=dest
    if win and any(n.banners[k].strength>0 for k in b['attackers']) and not any(k in n.siege_contacts for k in b['attackers']):
        n.control[dest]=faction

def resolve(s,actor,battle_id,outcomes,winner,retreats=None):
    require(s,actor,'battle')
    b=s.pending_battle
    if battle_id in s.battle_results or not b or b['id']!=battle_id: raise ValueError('Unknown or already resolved battle')
    if winner not in ('attacker','defender','draw'): raise ValueError('Invalid outcome')
    if set(outcomes)!=set(b['committed']): raise ValueError('Exact committed unit IDs required')
    if active_units(s,b['attackers']+b['defenders'])!=b['snapshot'] or any(s.banners[k].tile!=v for k,v in b['positions'].items()): raise ValueError('Stale reservation')
    retreats={} if retreats is None else retreats
    n=deepcopy(s)
    for u,row in outcomes.items():
        if set(row)!= {'survivors','permanent','temporary'} or any(not integer(v) for v in row.values()) or sum(row.values())!=b['committed'][u]: raise ValueError('Unreconciled casualty result')
        k,initial=b['snapshot'][u]
        n.banners[k].units[u]=initial-row['permanent']-row['temporary']
        n.permanent_losses[u]=n.permanent_losses.get(u,0)+row['permanent']
        n.temporary_removals[u]=n.temporary_removals.get(u,0)+row['temporary']
    if b['resolver']=='SBG':
        if retreats: raise ValueError('Skirmish cannot move whole banners')
        n.skirmished.add(b['dest'])
        for k in b['attackers']:
            if not n.banners[k].strength: n.contacts.pop(k,None)
    else:
        live_a=[k for k in b['attackers'] if n.banners[k].strength>0]
        live_d=[k for k in b['defenders'] if n.banners[k].strength>0]
        if winner=='attacker' and not live_a or winner=='defender' and not live_d: raise ValueError('Winner has no active survivors')
        # Attackers remained at their origin during contact. Defeated/drawn defenders withdraw.
        required=set(live_d) if winner in ('attacker','draw') else set()
        if set(retreats)!=required: raise ValueError('Exact surviving defender retreat orders required')
        for k,d in retreats.items():
            f=n.banners[k].faction
            if d in n.sieges or n.routes.get(edge(b['dest'],d)) not in ('land','river_crossing') or n.control.get(d)!=f: raise ValueError('Retreat requires friendly adjacent open route')
            if any(x.tile==d and x.faction!=f and x.strength>0 for x in n.banners.values()): raise ValueError('Retreat into hostile occupied tile')
            n.banners[k].tile=d
        finish_contact(n,b,winner=='attacker')
    n.battle_results[battle_id]={'reservation':deepcopy(b),'outcomes':deepcopy(outcomes),'winner':winner,'retreats':deepcopy(retreats)}
    n.pending_battle=None
    reconcile_sieges(n)
    n.history.append((n.calendar.year,n.calendar.month,actor,'battle',battle_id))
    return n

def empty_contact(s,actor,dest):
    attackers,defenders,faction=groups(s,actor,dest)
    if defenders: raise ValueError('Defending banners must be resolved')
    n=deepcopy(s)
    finish_contact(n,{'dest':dest,'attackers':attackers,'attacker_faction':faction},True)
    n.history.append((n.calendar.year,n.calendar.month,actor,'battle',{'empty_contact':dest}))
    return n

def close_battle_phase(s,actor):
    require(s,actor,'battle')
    if s.pending_battle or s.contacts: raise ValueError('Unresolved battle contacts')
    return advance(deepcopy(s),{'battle_phase':'complete'})

def withdraw_siege_contacts(s,actor):
    require(s,actor,'siege')
    if not s.siege_contacts: raise ValueError('No siege contacts')
    now=(s.calendar.year,s.calendar.month)
    if any(s.controllers[x['attacker']]==actor and x['last_action']!=now for x in s.sieges.values()):
        raise ValueError('Resolve existing siege decisions before withdrawing new contacts')
    n=deepcopy(s);ids=sorted(n.siege_contacts);n.siege_contacts.clear()
    return advance(n,{'siege_withdrawn':ids})
