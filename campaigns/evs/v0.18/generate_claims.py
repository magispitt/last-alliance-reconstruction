"""Provisional geographical claims, independent of fiscal sectors and military control.
Standard library only. Run from the game directory. No save files are modified.
"""
import collections, heapq, json, math
from pathlib import Path
ROOT=Path(__file__).resolve().parent
# Existing source place names are geographical anchors, not new settlements.
EXTRA={
'Lindon':['Forlindon','Forlond','Harlond'],
'Eregion':['Eregion','Ost-in-Edhil'],
'Greenwood':['Mirkwood'],
'Lorinand':['Cerin Amroth','E Naith'],
'Khazad-dum':['Caradhras','Celebdil'],
'Northern mountain Orcs':['Ered Mithrin'],
'Iron Hills Orcs':['Withered Heath'],
'Iron Hills':['Iron Hills'],
'Blue Mountains Dwarves':['Ered Luin'],
'Northmen':['Carrock','Gladden Fields'],
'Native Eriador Men':['Eriador','Emyn Uiel','Ettenmoors','South Downs'],
'Men of Eryn Vorn':['Eryn Vorn','Minhiriath'],
'Dunlending ancestors':['Enedwaith'],
'White Mountains and Calenardhon':['Ered Nimrais','Lamedon'],
'Western coastal Men':['Anfalas','Pinnath Gelin'],
'Lower Anduin Men':['Lebenin','Dor-en-Ernil'],
'Men of Anorien and Ithilien':['Henneth Arnen'],
'Dorwinion':['Dorwinion'],
'Mordor':['Gorgoroth','Nurn','Mordor'],
'Rhun':['Rhun'], 'Khand':['Khand'], 'Harad':['Harnen','Haradwaith'],
'Harondor Men':['Harondor'], 'Native coastal Men of future Umbar':['Umbar'],
'Bruinen valley local inhabitants':['Rivendell'],
}
# Terrain affinity for political influence, NOT army movement or biological claims.
BASE={'open':1.0,'forest':1.8,'hills':1.35,'wetland':2.3,'mountain':6.5,'tundra':3.7,'desert':2.4,'desolation':4.0}
ELF={'open':1.2,'forest':.65,'hills':1.45,'wetland':1.8,'mountain':6.8,'tundra':4.5,'desert':5.0,'desolation':6.0}
DWARF={'open':2.5,'forest':3.0,'hills':.8,'wetland':4.0,'mountain':.75,'tundra':2.1,'desert':4.0,'desolation':2.2}
ORC={'open':2.5,'forest':2.2,'hills':.95,'wetland':3.5,'mountain':.7,'tundra':1.6,'desert':3.0,'desolation':.9}
DESERT={**BASE,'desert':1.65,'hills':1.2,'wetland':1.9}
MORDOR={**BASE,'desolation':.65,'mountain':4.0,'hills':1.0,'desert':1.4,'forest':2.7}

def weights(f):
    if f in ('Greenwood','Lorinand'): return {**ELF,'open':2.8}
    if f in ('Lindon','Eregion'): return ELF
    if f in ('Khazad-dum','Blue Mountains Dwarves','Iron Hills','Northern Longbeards'): return DWARF
    if f in ('Northern mountain Orcs','Iron Hills Orcs'): return ORC
    if f=='Mordor': return MORDOR
    if f in ('Harad','Khand','Native coastal Men of future Umbar','Rhun'): return DESERT
    if f=='Men of Eryn Vorn':return {**BASE,'forest':.8}
    return BASE

def generate(board,state):
    H={c['id']:c for c in board['hexes']}; land={k:c for k,c in H.items() if c['status'] in ('candidate','provisional') and c['terrain_candidate'] in BASE}
    fixed={}
    for a in state['armies'].values(): fixed[a['home']]=a['faction']
    for collection in ('depots','fortresses'):
        for p in state[collection].values():
            assert p['hex'] not in fixed or fixed[p['hex']]==p['owner']
            fixed[p['hex']]=p['owner']
    assert set(fixed)<=set(land)
    adj=collections.defaultdict(list)
    for e in board['candidate_contacts']:
        a,b=e['a'],e['b']
        if a not in land or b not in land:continue
        # Existing GIS river intersections; later road observations deliberately ignored.
        r=e.get('river_intersections',0); barrier=(2.3 if e['status']=='river_crossing_review' else .7)*r
        adj[a].append((b,barrier));adj[b].append((a,barrier))
    old=collections.Counter(h['controller'] for h in state['hexes'].values() if h['controller'])
    seeds=collections.defaultdict(dict)
    for h,f in fixed.items(): seeds[f][h]='existing scenario home/depot/fortress'
    for f,names in EXTRA.items():
        for name in names:
            candidates=[p for p in board['named_points'] if p['name']==name and p['status']!='outside_raster' and p['hex'] in land and fixed.get(p['hex'],f)==f]
            # Multiple records (e.g. Ered Luin): use nearest existing anchor.
            if not candidates:continue
            def dist(p):
                c=land[p['hex']];return min(math.hypot(c['x_px']-land[h]['x_px'],c['y_px']-land[h]['y_px']) for h in seeds[f])
            p=min(candidates,key=dist);h=p['hex']
            if h not in seeds[f]:seeds[f][h]='geographic anchor: '+name
    ranks=collections.defaultdict(list); budgets={}
    for f in sorted(state['factions']):
        w=weights(f);n=len(seeds[f]);area=old[f]
        # Old area is only a scale prior, never a clipping boundary. Finite reach
        # leaves unclaimed land. Geographic anchors can have overlapping influence.
        typical=1.1 if f not in ('Harad','Khand','Rhun','Native coastal Men of future Umbar') else 1.5
        reach=max(3.5,1.65*math.sqrt(area/(math.pi*max(1,n)))*typical)
        if f in ('Greenwood','Lorinand'):reach*=1.15
        if f=='Mordor':reach*=1.08
        if f=='Men of Anorien and Ithilien':reach*=1.6
        if f=='White Mountains and Calenardhon':reach*=1.25
        if f in ('Rhun','Khand'):reach*=.87
        budgets[f]=round(reach,3)
        d={h:0.0 for h in seeds[f]};q=[(0.0,h) for h in d];heapq.heapify(q)
        while q:
            cost,h=heapq.heappop(q)
            if cost!=d[h]:continue
            ranks[h].append((cost/reach,f))
            for v,r in adj[h]:
                if v in fixed and fixed[v]!=f:continue
                # Mean endpoint terrain cost; no roads assumed and no random jitter.
                nd=cost+(w[land[h]['terrain_candidate']]+w[land[v]['terrain_candidate']])/2+r
                # Mordor's mountain rim limits outward influence. The broad source
                # Mordor sector is a soft prior, not a clipping boundary.
                if f=='Mordor' and not str(land[v].get('sector_candidate') or '').startswith('MO'):nd+=.65
                if nd<=reach and nd<d.get(v,math.inf):d[v]=nd;heapq.heappush(q,(nd,v))
    cells={};counts=collections.Counter();claimed=collections.Counter()
    for h in H:
        if h not in land:continue
        r=sorted(ranks[h]);f=None;alt=None;status='wilderness';score=None
        if h in fixed:f=fixed[h];status='anchored';score=0
        elif r:
            score,f=r[0];status='claim'
            if len(r)>1 and r[1][0]-score<=.10:status='disputed';alt=r[1][1]
        cells[h]=dict(faction=f,status=status,alternate=alt,score=round(score,3) if score is not None else None)
        counts[status]+=1
        if f:claimed[f]+=1
    # Each assigned cell is reachable from at least one seed under its own influence metric;
    # competing claims can nevertheless create small disconnected exclaves.
    return dict(classification='PROVISIONAL SA1693 GEOGRAPHICAL CLAIMS; NOT MILITARY CONTROL OR TAX RIGHTS',method='Deterministic finite terrain-weighted multi-source expansion; old controlled area sets reach scale only. River crossings penalized; no Third Age roads, no random jitter. Close competing scores disputed. Unreached land wilderness.',cells=cells,seeds={f:[dict(hex=h,basis=v) for h,v in sorted(ss.items())] for f,ss in seeds.items()},reach=budgets,summary=dict(status=dict(counts),old_control=dict(old),claims=dict(claimed),protected=len(fixed),seeds=sum(map(len,seeds.values())),factions=len(seeds)))

def opening(state,claims):
    """Optional opening only; never call on a campaign in progress."""
    import copy
    assert state['phase']=='closed' and not state.get('conservation') and not state['ledger']['consumed'] and not state['ledger']['procured']
    s=copy.deepcopy(state)
    for h,v in s['hexes'].items():
        r=claims['cells'].get(h); f=r['faction'] if r and r['status'] in ('anchored','claim') else None
        v['owner']=v['controller']=f;v['basis']='geographical_claims_trial' if f else 'geographical_frontier_trial'
    s['scenario_name']='Geography-based full EVS opening (experimental)'
    s['scenario_notes'].append('Provisional geography-based territorial assignment. No changes to fiscal sectors, roster, opening stocks, or route graph. Disputed claims and wilderness have no controller; unassigned land access follows existing trial rules.')
    import campaign_session as session
    session.core.validate(s);session.audit(s)
    return s

if __name__=='__main__':
    b=json.loads((ROOT/'extended_board.json').read_text());s=json.loads((ROOT/'full_campaign_state.json').read_text());r=generate(b,s)
    (ROOT/'territorial_claims.json').write_text(json.dumps(r,separators=(',',':'))+'\n');print(json.dumps(r['summary'],indent=2)); (ROOT/'geography_campaign_state.json').write_text(json.dumps(opening(s,r),separators=(',',':'))+'\n')
