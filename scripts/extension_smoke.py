"""Validate merged board geometry and move an actual column across its GIS/raster seam.
Trial routes, stocks and controls only. No historical starting-state assertion.
"""
import argparse,collections,heapq,json,math
from pathlib import Path
import campaign_session as session
import scenario_loader as loader


def exercise(board,geometry,catalog):
    cells={r['id']:r for r in board['hexes']}; ids={r['id'] for r in geometry['hexes']}
    contacts={tuple(sorted(p)) for p in geometry['geometric_contacts']}
    assert len(cells)==len(ids)==31128 and set(cells)==ids
    assert len(contacts)==len(geometry['geometric_contacts'])==92571
    assert not board['edges'] and not geometry['edges']
    edges={**board['strict_ordinary_edges'],**board['minor_ford_trial_edges']}
    assert all(tuple(k.split('|')) in contacts for k in edges)
    seam=sum(k.startswith('EXT') and '|I2026' in k for k in edges)
    assert seam==251
    f='Rhun'; k='EVS-Rhun-04'; a=next(a for a in board['army_crosswalk'] if a['id']==k);start=a['registered_hex']
    owned={h:dict(controller=f,owner=f,terrain=c['terrain_candidate']) for h,c in cells.items() if c['owner_candidate']==f and c['politics_status']=='sector_proxy' and c['terrain_candidate'] not in ('water','mountain',None)}
    es={k:e for k,e in edges.items() if set(k.split('|'))<=set(owned)}
    adj=collections.defaultdict(list)
    for key,e in es.items():
        x,y=key.split('|');adj[x].append((y,e['mp']));adj[y].append((x,e['mp']))
    best={start:0};todo=[(0,start,(start,))];path=None
    while todo:
        cost,h,p=heapq.heappop(todo)
        if cost!=best[h]:continue
        if h.startswith('I2026'):path=p;break
        for z,w in adj[h]:
            if cost+w<best.get(z,math.inf):best[z]=cost+w;heapq.heappush(todo,(cost+w,z,p+(z,)))
    assert path and len(path)==7
    target=path[-1];war=next(w for w in catalog['wars'] if w['id']=='EVS_expanded_playable');r=next(c for c in war['columns'] if c['id']==k)
    food=30*sum(n*r['food_rates'][p] for p,n in r['units'].items());m=math.ceil(food/100000)
    setup=dict(war=war['id'],year=1693,month=3,hexes=owned,edges=es,factions={f:dict(cash=10000000)},depots={d:dict(owner=f,hex=h,modules=m,stock=food,market=0) for d,h in [('origin',start),('destination',target)]},placements={k:dict(hex=start,home=start,status='active')})
    s=loader.build(catalog,setup,geometry);s=session.step(s,[dict(action='standing_march',args=dict(k=k,destination=target))]);a=s['armies'][k]
    assert a['hex']==target and a['consumed']==a['required']==food and session.core.count(a)==r['models'];session.audit(s)
    return dict(classification='ACTUAL ROSTER ON PROVISIONAL GEOGRAPHY; TRIAL STOCKS AND CONTROL',hexes=len(cells),contacts=len(contacts),trial_seam_edges=seam,army=k,models=r['models'],path=list(path),distance_miles=12*(len(path)-1),movement_points=best[target],food_consumed=food,coverage=100,final_hex=a['hex'])


if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--dir',type=Path,default=Path(__file__).resolve().parent);a=p.parse_args()
    result=exercise(*(json.loads((a.dir/k).read_text()) for k in ('extended_board.json','extended_geometry.json','northern_subset.json')))
    (a.dir/'seam_smoke_report.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
