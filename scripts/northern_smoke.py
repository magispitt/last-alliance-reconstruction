"""Exercise actual roster columns on a deliberately fictional supply network.
This is not historical Gundabad geography or an adopted starting state.
"""
import argparse
import json
import math
from pathlib import Path
import scenario_loader as loader
import campaign_session as session
core=session.core


def run(catalog):
    war=next(w for w in catalog['wars'] if w['id']=='EVS_expanded_playable')
    names=('Greenwood','Northmen','Rhun')
    rows=[c for c in war['columns'] if c['faction'] in names]
    assert len(rows)==16 and sum(c['models'] for c in rows)==130880
    demand={f:sum(sum(n*c['food_rates'][k] for k,n in c['units'].items())*30 for c in rows if c['faction']==f) for f in names}
    assert demand=={'Greenwood':1764060,'Northmen':218880,'Rhun':3782880}
    good=demand['Greenwood']+demand['Northmen']; evil=demand['Rhun']
    hexes={'g_home':{'controller':'Greenwood'}}; edges={}; depots={}; placements={}
    factions={f:dict(cash=next(x['annual_income'] for x in war['factions'] if x['faction']==f)) for f in names}
    for f in names[:2]: factions[f].update(supply=[x for x in names[:2] if x!=f],transit=[x for x in names[:2] if x!=f],enemies=['Rhun'])
    factions['Rhun']['enemies']=list(names[:2])
    orders=[]
    for tag,owner,food,allies in [('G','Northmen',good,names[:2]),('E','Rhun',evil,('Rhun',))]:
        path=[tag+str(i) for i in range(6)]
        for h in path: hexes[h]={'controller':owner}
        for a,b in zip(path,path[1:]): edges[core.edge(a,b)]=dict(mp=2,summer=1,winter=.5,fee=.09501567,days=1)
        m=math.ceil(food/core.MODULE)
        depots[tag+'src']=dict(owner=owner,hex=path[0],modules=m,stock=0,market=food)
        depots[tag+'front']=dict(owner=owner,hex=path[-1],modules=math.ceil(2*food/core.MODULE),stock=food,market=0)
        ids=[c['id'] for c in rows if c['faction'] in allies]
        for c in rows:
            if c['id'] in ids: placements[c['id']]=dict(hex=path[-1],home='g_home' if c['faction']=='Greenwood' else path[0],status='active')
        orders.extend([dict(action='supply_policy',args=dict(depot=tag+'src',faction=owner,buy_to=food)),dict(action='supply_policy',args=dict(depot=tag+'front',faction=owner,target=2*food,armies=ids))])
    s=loader.build(catalog,dict(war=war['id'],year=1693,month=3,hexes=hexes,edges=edges,factions=factions,depots=depots,placements=placements))
    r=session.preview(s,12,orders)
    assert len(r)==12 and all(x['phase']=='closed' for x in r)
    assert all(a['coverage']==100 for x in r for a in x['armies'].values())
    assert all(sum(a['models'] for a in x['armies'].values())==130880 for x in r)
    # Actual repeated transactions preserve stock and models across annual tax and winter.
    for i in range(12): s=session.step(s,orders if i==0 else ())
    assert s['ledger']['consumed']==12*(good+evil)
    assert s['ledger']['procured']==12*(good+evil)
    assert session.audit(s)==s['conservation']
    return dict(classification='SYNTHETIC NETWORK / EXACT SOURCE ROSTERS / NOT HISTORICAL DEPLOYMENT',columns=len(rows),models=130880,monthly_food=demand,months=12,total_consumed=s['ledger']['consumed'],total_procured=s['ledger']['procured'],final_cash={f:x['cash'] for f,x in s['factions'].items()},final_stock={k:x['stock'] for k,x in s['depots'].items()})


if __name__=='__main__':
    p=argparse.ArgumentParser(); p.add_argument('catalog',type=Path); a=p.parse_args(); print(json.dumps(run(json.loads(a.catalog.read_text())),indent=2))
