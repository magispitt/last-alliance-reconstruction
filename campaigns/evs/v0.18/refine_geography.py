"""v0.14 explicit, reproducible geographic revisions of the provisional SA1693 trial.
Original board, fiscal ledger and legacy starting state remain unchanged. No live saves read.
Coordinates are in the existing registered display coordinate system, not real-world GIS.
"""
import collections, copy, json, math, heapq
from pathlib import Path
from generate_claims import generate, opening, BASE
ROOT=Path(__file__).resolve().parent
read=lambda n:json.loads((ROOT/n).read_text(encoding='utf-8'))
def write(n,v): (ROOT/n).write_text(json.dumps(v,separators=(',',':'))+'\n',encoding='utf-8')

def interp(line,x):
    points=sorted(map(tuple,line))
    if x<=points[0][0]:return points[0][1]
    if x>=points[-1][0]:return points[-1][1]
    for (a,b),(c,d) in zip(points,points[1:]):
        if a<=x<=c:return b+(d-b)*(x-a)/(c-a) if c!=a else b

def inside(x,y,poly):
    result=False
    for (a,b),(c,d) in zip(poly,poly[1:]+poly[:1]):
        if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a:result=not result
    return result

def distline(x,y,pts):
    best=math.inf
    for (a,b),(c,d) in zip(pts,pts[1:]):
        z=(c-a)**2+(d-b)**2; t=max(0,min(1,((x-a)*(c-a)+(y-b)*(d-b))/z)) if z else 0
        best=min(best,math.hypot(x-a-t*(c-a),y-b-t*(d-b)))
    return best

# Manually traced from terrain centres of the registered Ered Lithui / Ephel Dúath
# rim. The eastern gap is closed as a scenario boundary, not an asserted mountain chain.
RIM=[(1000,688),(1040,682),(1060,710),(1170,707),(1285,705),(1399,693),(1435,720),(1450,809),(1455,867),(1402,888),(1344,928),(1290,979),(1245,1000),(1150,1011),(1080,1004),(1030,985),(1010,949),(1008,877),(994,807),(984,749)]
# Approximate eastern continuation of the northern raster tundra edge, not a canon latitude.
CLIMATE=[(1450,222),(1534,223),(1640,219),(1730,230),(1828,242)]

def build(board, original, rivers):
    board=copy.deepcopy(board); s=copy.deepcopy(original)
    H={c['id']:c for c in board['hexes']}; land={h:c for h,c in H.items() if c['status'] in ('candidate','provisional') and c.get('terrain_candidate') in BASE}
    fixed={a['home']:a['faction'] for a in s['armies'].values()}
    fixed.update({a['hex']:a['owner'] for col in ('depots','fortresses') for a in s[col].values()})
    cold=set(); edits={}
    for h,c in land.items():
        x,y=c['x_px'],c['y_px']; t=c['terrain_candidate']
        if t=='tundra' or (x>=1450 and y<=interp(CLIMATE,x)):
            cold.add(h)
            if t in ('open','desert') and ((h.startswith('EXT') and 'fallback' in c.get('reason','')) or c.get('reason')=='GIS border seam correction'):
                edits[h]='tundra';c['terrain_candidate']='tundra'
    # Cold mapped hills remain hills (uplands), but Rhûn cannot expand into them.
    # Move the provisional northern Rhûn staging site, not existing live campaigns.
    moves=[]
    for old,f in list(fixed.items()):
        if f!='Rhun' or old not in cold:continue
        c=land[old]; options=[h for h,d in land.items() if h not in cold and h in s['hexes'] and h not in fixed and d.get('sector_candidate')==c.get('sector_candidate') and d['terrain_candidate'] in ('open','hills')]
        # Connectivity via ordinary map graph; candidate must have at least one edge.
        connected={h for k in s['edges'] for h in k.split('|')}
        options=[h for h in options if h in connected]
        new=min(options,key=lambda h:(math.hypot(land[h]['x_px']-c['x_px'],land[h]['y_px']-c['y_px']),h))
        moved=[]
        for k,a in s['armies'].items():
            if a['home']==old and a['faction']==f:
                assert a['hex']==old and a['status']=='inactive';a['home']=a['hex']=new;moved.append(k)
        depots=[]
        for k,p in s['depots'].items():
            if p['hex']==old and p['owner']==f:p['hex']=new;depots.append(k)
        assert not any(p['hex']==old for p in s['fortresses'].values())
        fixed.pop(old);fixed[new]=f
        moves.append(dict(faction=f,old=old,new=new,armies=moved,depots=depots))
    # Claims are regenerated from unchanged economic priors and revised climate.
    claims=generate(board,s);C=claims['cells']; fixed={h:r['faction'] for h,r in C.items() if r['status']=='anchored'}
    adj=collections.defaultdict(list)
    for e in board['candidate_contacts']:
        a,b=e['a'],e['b']
        if a in land and b in land:adj[a].append((b,e));adj[b].append((a,e))
    count=collections.Counter(); changes={}
    def setclaim(h,f,reason):
        if h in fixed and fixed[h]!=f:return
        old=C[h]
        if old['faction']==f and old['status'] in ('claim','anchored'):return
        C[h]=dict(faction=f,status='anchored' if h in fixed else 'claim' if f else 'wilderness',alternate=None,score=None,revision_reason=reason)
        count[reason]+=1;changes[h]=reason
    # All geographical limits are trial claims, not evidence of a single government.
    def named(name):return next(r['points'] for r in rivers if r.get('name')==name)
    poros=named('Poros');harnen=named('Harnen');lower=max([r['points'] for r in rivers if r.get('name')=='Anduin'],key=lambda ps:max(y for x,y in ps));lower=lower+[(853,948)] if lower[-1][1]>lower[0][1] else [(853,948)]+lower
    # Existing river endpoints are incomplete near the coast; use visible estuary and
    # mouth locations on the registered terrain for short approximate continuations.
    pcurve=poros+[(864,950),(820,950)]; hcurve=harnen+[(900,1080),(840,1070)]
    harondor_east=[(920,1018),(950,1020),(980,1048),(1005,1128),(1040,1100),(1080,1035),(1110,990)]
    for h,c in land.items():
        x,y=c['x_px'],c['y_px'];t=c['terrain_candidate'];sec=str(c.get('sector_candidate') or '')
        if h in cold and C[h]['faction']=='Rhun':setclaim(h,None,'northern cold frontier')
        if inside(x,y,RIM):setclaim(h,'Mordor','Mordor mountain rim and enclosed basin')
        # Forest core + embedded terrain of Greenwood, but not adjacent unrelated forest.
        if sec.startswith('GW'):setclaim(h,'Greenwood','Greenwood forest-core continuity')
        # Harondor: south of Poros, north of Harnen, east of the coastal estuary,
        # and west of the Ephel Dúath. Later names identify geography only.
        if 820<=x<=interp(harondor_east,y) and interp(pcurve,x)+2<y<interp(hcurve,x)-2 and t!='mountain' and not inside(x,y,RIM):
            setclaim(h,'Harondor Men','Poros–Harnen interfluve')
        # Lower Anduin: the actual river corridor + coast near its mouth, while
        # Anórien/Ithilien retains upstream eastern-bank and protected sites.
        if 810<=x<=1005 and 805<=y<=980 and t not in ('mountain','desolation') and distline(x,y,lower)<=32 and y<=interp(pcurve,x)+1:
            setclaim(h,'Lower Anduin Men','lower Anduin river corridor')
        if sec in ('GO04','GO10') and t not in ('mountain','desolation') and y<=interp(pcurve,x)+1 and (C[h]['faction'] in (None,'Lower Anduin Men','Harondor Men') or C[h]['status']=='disputed'):
            setclaim(h,'Lower Anduin Men','lower Anduin coastal hinterland')
    # Coastal Umbar: extend west-coast region from the actual source haven; retain
    # the separate colony/home sites. Coastal distance proxy from westernmost land
    # in each ~20px latitude band, not a manufactured new port.
    west={}
    for h,c in land.items():
        x,y=c['x_px'],c['y_px']
        if y>=1105:west[int(y/20)]=min(x,west.get(int(y/20),math.inf))
    for h,c in land.items():
        x,y=c['x_px'],c['y_px'];sec=str(c.get('sector_candidate') or '')
        if 1145<=y<=1365 and x<=west.get(int(y/20),-999)+65 and x<960 and (sec.startswith('UM') or C[h]['faction'] in (None,'Harad','Native coastal Men of future Umbar')):
            setclaim(h,'Native coastal Men of future Umbar','Umbar western coastal hinterland')
    # Southern/eastern extension: weighted competing growth over unclaimed cells.
    # Seed from the existing contiguous claims; no takeover of any other people.
    # Geographic east/south domain only; leave cold north, western wilds and disputed land.
    group=('Harad','Khand','Rhun'); d={}; q=[]
    def admissible(h,f):
        c=land[h];x,y=c['x_px'],c['y_px']; sec=str(c.get('sector_candidate') or '')
        if h in cold or h in fixed and fixed[h]!=f:return False
        if f=='Harad':return y>=1090 or (y>=1030 and x>=1100 and not sec.startswith('KH'))
        if f=='Khand':return x>=1370 and y>=790 and (y<1190 or sec.startswith('KH'))
        return x>=1310 and y<930 and y>=interp(CLIMATE,x) if x>=1450 else x>=1310 and y<930 and h not in cold
    for h,r in C.items():
        f=r['faction']
        if f in group and r['status'] in ('claim','anchored') and admissible(h,f):d[(h,f)]=0;heapq.heappush(q,(0,h,f))
    winners={}
    while q:
        cost,h,f=heapq.heappop(q)
        if cost!=d[(h,f)]:continue
        if C[h]['faction'] is None and h not in fixed:
            if h not in winners:winners[h]=(cost,f)
        for v,e in adj[h]:
            if not admissible(v,f) or C[v]['faction'] not in (None,f) or C[v]['status']=='disputed':continue
            t=land[v]['terrain_candidate']; w={'open':1,'desert':1 if f=='Harad' else 1.8,'hills':1.25,'forest':2,'wetland':2,'desolation':2.5,'mountain':6,'tundra':10}[t]
            sec=str(land[v].get('sector_candidate') or ''); prefix={'Harad':'HA','Khand':'KH','Rhun':'RH'}[f]
            if sec.startswith(prefix):w*=.7
            nd=cost+w+1.1*e.get('river_intersections',0)
            if nd<d.get((v,f),math.inf):d[(v,f)]=nd;heapq.heappush(q,(nd,v,f))
    for h,(cost,f) in winners.items():setclaim(h,f,'southern/eastern frontier extension')
    # Fill genuinely enclosed gaps in Mordor/Greenwood; retain water, protected sites,
    # rival claims and frontier gaps. No random perturbation.
    for _ in range(4):
        edits2=[]
        for h,r in C.items():
            if h in fixed or r['faction'] not in (None,'Mordor','Greenwood') or r['status']=='anchored':continue
            ns=[C[v]['faction'] for v,e in adj[h]]
            if len(ns)>=4:
                for f in ('Mordor','Greenwood'):
                    if ns.count(f)>=len(ns)-1 and r['faction'] in (None,f):edits2.append((h,f));break
        if not edits2:break
        for h,f in edits2:setclaim(h,f,'enclosed realm gap')
    claims['classification']='PROVISIONAL SA1693 CLAIMS v0.14 — user geography corrections; not canon or tax rights'
    claims['method']+=' Revised climate, river-basin, forest-core, mountain-rim and coastal constraints; extended eastern/southern claims. No economic reallocations.'
    claims['terrain_overrides']=edits;claims['cold_frontier']=sorted(cold);claims['relocations']=moves;claims['revision_counts']=dict(count)
    claims['summary']['status']=dict(collections.Counter(r['status'] for r in C.values()));claims['summary']['claims']=dict(collections.Counter(r['faction'] for r in C.values() if r['faction']));claims['summary']['terrain_overrides']=len(edits)
    # Climate and ordinary movement cost changes apply only to new geography start.
    for h,t in edits.items():
        if h in s['hexes']:s['hexes'][h]['terrain']=t
    affected=0
    for key,e in s['edges'].items():
        a,b=key.split('|')
        if a not in edits and b not in edits:continue
        ta,tb=original['hexes'][a]['terrain'],original['hexes'][b]['terrain'];cost={'open':2,'forest':3,'hills':3,'wetland':4,'desert':3,'tundra':3,'desolation':3,'mountain':6}
        delta=max(cost[s['hexes'][a]['terrain']],cost[s['hexes'][b]['terrain']])-max(cost[ta],cost[tb]);e['mp']+=delta;e['winter']=min(e['winter'],.5);affected+=1
    geo=opening(s,claims);geo['scenario_name']='Geography-based EVS opening v0.14 (experimental)';geo['scenario_notes'].append('v0.14: northern cold frontier, river-basin and forest/mountain realm revisions; northern Rhun staging shifted south of cold frontier. Opening stocks and fiscal ledger unchanged. Terrain amendments affect winter and MP on incident trial routes only. Legacy openings and live saves unchanged.')
    claims['summary']['affected_edges']=affected
    return claims,geo

if __name__=='__main__':
    c,s=build(read('extended_board.json'),read('full_campaign_state.json'),read('map_rivers.json'));write('territorial_claims.json',c);write('geography_campaign_state.json',s);print(json.dumps({k:c[k] for k in ('revision_counts','relocations','summary')},indent=2))
