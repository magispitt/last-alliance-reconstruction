"""Recurring, explicitly chosen depot links. No implied route or new resources."""
import math
from fractions import Fraction
import campaign_tools as tools
core=tools.core
check=core.check


def policy(s,link,faction,source,destination,quantity,target,reserve=0,priority=0,max_days=120):
    check(s['phase']=='orders' and isinstance(link,str) and link and faction in s['factions'],'Invalid relay policy')
    check(source!=destination and source in s['depots'] and destination in s['depots'],'Unknown relay endpoint')
    check(all(core.integer(n) for n in (quantity,target,reserve,priority,max_days)) and quantity>0 and target>0,'Invalid relay quantities')
    check(all(core.access(s,faction,s['depots'][k]['owner'],'supply') for k in (source,destination)),'No depot permission')
    s.setdefault('relay_policies',{})[link]=dict(faction=faction,source=source,destination=destination,quantity=quantity,target=target,reserve=reserve,priority=priority,max_days=max_days)


def cancel(s,link):
    check(s['phase']=='orders','Orders closed');s.setdefault('relay_policies',{}).pop(link,None)


def plan(s,reservations):
    """One pass per month: only on-hand cargo is forwarded, never future receipts.
    Deterministic priorities; destination incoming and all source issues share limits.
    Existing food-policy reserves protect the assigned army demand.
    """
    notes=[];policies=s.get('relay_policies',{})
    for link,p in sorted(policies.items(),key=lambda pair:(pair[1]['priority'],pair[0])):
        f=p['faction'];src=p['source'];dst=p['destination'];a=s['depots'][src];b=s['depots'][dst]
        record=dict(relay=link,source=src,destination=dst,dispatched=0)
        notes.append(record)
        if not all(core.access(s,f,d['owner'],'supply') and core.access(s,f,s['hexes'][d['hex']]['controller'],'supply') for d in (a,b)):
            record['warning']='Access lost';continue
        incoming=sum(x['q'] for x in s['shipments'] if x['dst']==dst)
        missing=max(0,p['target']-b['stock']-incoming)
        q=min(p['quantity'],missing,tools.destination_room(s,dst),max(0,a['stock']-max(p['reserve'],reservations.get(src,0))),a['modules']*core.MODULE-a['used'])
        if q<=0:
            record['unfilled']=missing;continue
        path,cost=tools.shortest(s,f,a['hex'],b['hex'])
        if path is not None and tools.route_days(s,path)>p['max_days']:
            path,_=tools.shortest(s,f,a['hex'],b['hex'],metric='time')
            if path is not None:cost=sum((Fraction(str(core.edge_field(s,x,y,'fee'))) for x,y in zip(path,path[1:])),Fraction(0))
        if path is None or tools.route_days(s,path)>p['max_days']:
            record['warning']='No eligible route within travel limit';record['unfilled']=missing;continue
        if cost:q=min(q,math.floor(Fraction(s['factions'][f]['cash'])/cost))
        if q>0:
            core.dispatch(s,f,src,dst,q,path)
            record.update(dispatched=q,fee=core.fee(s,path,q),days=tools.route_days(s,path),path=path)
        record['unfilled']=missing-q
    return notes


ACTIONS={'relay_policy':policy,'cancel_relay':cancel}
