"""Opt-in ME1990/LB exchange. SP and physical personnel are separate.
No new geography, SP conversion, casualty rates, or strategic rules adopted.
"""
from copy import deepcopy
from me1990_banners import require, integer
from me1990_battles import begin, resolve, active_units

def check_setting(s, setting):
    if (setting.get('schema') != 'EVS strategic setting gate v1'
        or not isinstance(setting.get('settingId'), str)
        or not setting['startYear'] <= s.calendar.year <= setting['endYear']):
        raise ValueError('Wrong strategic setting or epoch')

def begin_lb(s, actor, battle_id, dest, setting):
    check_setting(s, setting)
    # Use existing full-field reservation; distinguish this resolver in the
    # returned copy without changing the original ME1990 battle engine.
    n = begin(s, actor, battle_id, dest, 'ABSTRACT')
    n.pending_battle['resolver'] = 'LB'
    n.pending_battle['settingId'] = setting['settingId']
    snapshot(n, actor, setting)
    return n

def snapshot(s, actor, setting):
    check_setting(s, setting)
    require(s, actor, 'battle')
    b = s.pending_battle
    if not b or b['resolver'] != 'LB' or b.get('settingId') != setting['settingId']:
        raise ValueError('No matching LB contact')
    if (active_units(s, b['attackers'] + b['defenders']) != b['snapshot']
        or any(s.banners[k].tile != t for k, t in b['positions'].items())):
        raise ValueError('Stale strategic reservation')
    allowed = {r['faction']: r['earliestYear'] for r in setting['factions']}
    units = []
    for u, sp in sorted(b['committed'].items()):
        k, strength = b['snapshot'][u]
        banner = s.banners[k]
        if (sp != strength or banner.faction not in allowed
            or s.calendar.year < allowed[banner.faction]):
            raise ValueError('Unsupported faction, era or commitment')
        units.append(dict(unitId=u, bannerId=k, faction=banner.faction,
                          tile=banner.tile, side=0 if k in b['attackers'] else 1, sp=sp))
    return dict(schema='ME1990-LB-contact-v1', settingId=setting['settingId'],
                year=s.calendar.year, month=s.calendar.month, battleId=b['id'],
                actor=actor, destination=b['dest'], resolver='LB', units=units)

def apply_result(s, actor, setting, result):
    before = snapshot(s, actor, setting)
    if result.get('schema') != 'ME1990-LB-result-v1' or result.get('snapshot') != before:
        raise ValueError('Result does not match current strategic reservation')
    if not isinstance(result.get('spReason'), str) or not result['spReason'].strip():
        raise ValueError('Explicit SP adjudication required')
    outcomes = result['outcomes']
    ready = result['readyByUnit']
    ids = {u['unitId'] for u in before['units']}
    if set(outcomes) != ids or set(ready) != ids:
        raise ValueError('Exact unit results required')
    if any(not integer(ready[u]) or (outcomes[u]['survivors'] > 0 and ready[u] == 0) for u in ids):
        raise ValueError('Active SP needs assessed ready personnel')
    n = resolve(s, actor, before['battleId'], outcomes, result['winner'], result['retreats'])
    receipt = dict(schema='ME1990-LB-receipt-v1', snapshot=before,
                   result=deepcopy(result), applied=True,
                   post=dict(banners={k:dict(tile=b.tile, units=deepcopy(b.units))
                                     for k,b in n.banners.items()},
                             control=deepcopy(n.control),
                             permanent=deepcopy(n.permanent_losses),
                             temporary=deepcopy(n.temporary_removals)))
    return n, receipt
