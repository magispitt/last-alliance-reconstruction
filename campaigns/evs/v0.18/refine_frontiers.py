"""v0.15 corrections to v0.14. All claims remain fictional scenario hypotheses.
No economic, roster, movement graph or existing save changes.
"""
import collections, heapq, math, json
from refine_geography import build as previous, read, write, interp, RIM, inside
from generate_claims import opening

UM='Native coastal Men of future Umbar'; A='Men of Anorien and Ithilien'; L='Lower Anduin Men'; ORC='Northern mountain Orcs'; M='Mordor'
# Approximate outer (western) foot of the Ephel Duath, traced from mapped mountain cells.
# The actual mountain terrain takes precedence over this interpolated guide.
WEST=[(688,1000),(715,1003),(735,1005),(765,1013),(795,1017),(825,1016),(850,1027),(880,1027),(910,1030),(935,1036),(960,1040),(980,1060),(1005,1090)]
SOUTH=[(1030,970),(1070,990),(1140,1000),(1210,1002),(1260,995),(1300,975),(1350,950),(1400,913),(1450,882),(1480,875)]
NORTH=[(990,713),(1050,710),(1100,714),(1170,707),(1240,704),(1320,699),(1400,687)]

def build(board,base,rivers):
    c,s=previous(board,base,rivers); C=c['cells'];H={h['id']:h for h in board['hexes']};adj=collections.defaultdict(list)
    for e in board['candidate_contacts']:
        a,b=e['a'],e['b'];
        if a in C and b in C:adj[a].append((b,e));adj[b].append((a,e))
    fixed={h:r['faction'] for h,r in C.items() if r['status']=='anchored'}; changed=collections.Counter();changes={}
    def assign(h,f,why,force=False):
        if h in fixed and fixed[h]!=f and not force:return
        r=C[h]; status='anchored' if h in fixed else 'claim' if f else 'wilderness'
        if r['faction']==f and r['status']==status:return
        C[h]=dict(faction=f,status=status,alternate=None,score=None,revision_reason=why);changed[why]+=1;changes[h]=why
    # The disconnected polar patch was generated from a poor provisional sector centre,
    # not a known settlement. Transfer the existing home/depot to mapped Grey Mountains
    # foothills with a registered land route; remove its disconnected satellite claim.
    old='I2026-C108-R004'; new='I2026-C124-R016'
    assert fixed[old]==ORC and C[new]['faction']==ORC and new in s['hexes'] and new not in fixed
    assert any(new in k.split('|') for k in s['edges'])
    island={old};q=[old]
    for h in q:
        for v,_ in adj[h]:
            if v not in island and C[v]['faction']==ORC:island.add(v);q.append(v)
    assert new not in island
    armies=[];depots=[]
    for k,a in s['armies'].items():
        if a['home']==old:
            assert a['faction']==ORC and a['hex']==old and a['status']=='inactive';a['home']=a['hex']=new;armies.append(k)
    for k,p in s['depots'].items():
        if p['hex']==old:assert p['owner']==ORC;p['hex']=new;depots.append(k)
    assert not any(p['hex']==old for p in s['fortresses'].values())
    fixed.pop(old);fixed[new]=ORC
    for h in island:assign(h,None,'remove polar Orc exclave')
    assign(new,ORC,'Grey Mountains foothill staging')
    for a in c['seeds'][ORC]:
        if a['hex']==old:a['hex']=new;a['basis']='relocated trial home/depot at Grey Mountains foothills'
    c['relocations'].append(dict(faction=ORC,old=old,new=new,armies=armies,depots=depots))
    # Umbar coastal tip: use per-latitude coastal proximity, not a rectangle.
    west={}
    for h in C:
        x,y=H[h]['x_px'],H[h]['y_px']
        if y>=1280:west[int(y/19)]=min(x,west.get(int(y/19),math.inf))
    for h,r in list(C.items()):
        x,y=H[h]['x_px'],H[h]['y_px'];
        if y>=1345 and x<=west.get(int(y/19),-999)+115 and x<940 and r['faction'] in (None,'Harad',UM):assign(h,UM,'Umbar southern coastal continuation')
    # The west edge of Mordor should follow the actual mountain belt: keep mountain
    # hexes, cede exterior lowlands and forest (Ithilien), no new passes.
    for h,r in list(C.items()):
        x,y=H[h]['x_px'],H[h]['y_px'];t=H[h]['terrain_candidate']; f=r['faction']
        if 690<=y<=1005 and 970<=x<=1120:
            foot=interp(WEST,y)
            if t=='mountain' and abs(x-foot)<=65 and (x>=foot-12) and y>=710:
                assign(h,M,'Ephel Duath mountain belt')
            elif x<foot and t!='mountain' and f in (M,A,L,None,'Harad'):
                if y<=817 and x>=970:assign(h,A,'Ithilien western foothill and forest')
                elif 817<y<=interp([(970,918),(1000,922),(1040,915)],x):assign(h,L,'lower Anduin east bank to mountain foot')
        # Southern and northern rim continuation where the mapped mountains extend
        # just outside the v14 enclosing polygon. Existing protected sites win.
        if t=='mountain' and 1030<=x<=1480 and abs(y-interp(SOUTH,x))<=34 and f in (M,None,'Harad','Khand','Harondor Men'):assign(h,M,'southern Mordor mountain rim')
        if t=='mountain' and 990<=x<=1400 and abs(y-interp(NORTH,x))<=28 and f in (M,None,'Rhun','Khand'):assign(h,M,'northern Mordor mountain rim')
        # Lebenin and lower Anduin plain. Limit to coastal plain and original lower
        # Anduin economic sectors, and do not swallow White Mountains settlements.
        if 800<=x<=1030 and 810<=y<=935 and y<=interp([(800,943),(900,932),(1040,915)],x) and x<interp(WEST,y) and t not in ('mountain','desolation') and f in (None,L,M) and (x>=900 or H[h].get('sector_candidate') in ('GO04','GO10','GO05','GO08')):
            assign(h,L,'lower Anduin plain and foothills')
    # Resolve a small detached Harad patch at the Poros. Follow the registered
    # river rather than leaving an isolated colour patch north of Harondor.
    poros=next(r['points'] for r in rivers if r.get('name')=='Poros')+[(864,950),(820,950)]
    for h,r in list(C.items()):
        x,y=H[h]['x_px'],H[h]['y_px'];t=H[h]['terrain_candidate']
        if 900<=x<=1030 and 810<=y<=975 and x<interp(WEST,y) and t not in ('mountain','desolation') and r['faction'] in (None,'Harad',L,'Harondor Men'):
            f=L if y<=interp(poros,x) else 'Harondor Men'
            assign(h,f,'Poros boundary continuity')
    # Fill only the frontier south/east of the encircling ridge, between the existing
    # southern realms. Prefer the actual source sector when present but do not change
    # fiscal assignment. Leave genuine northern wilderness alone.
    allowed={h for h,r in C.items() if 1000<=H[h]['x_px'] and 870<=H[h]['y_px'] and (H[h]['y_px']>=980 or H[h]['x_px']>=1400) and r['faction'] in (None,M,'Harad','Khand')}
    d={};q=[]
    for h in sorted(allowed):
        f=C[h]['faction']
        if f in (M,'Harad','Khand') and C[h]['status']!='disputed':d[h,f]=0;heapq.heappush(q,(0,h,f))
    winners={}
    while q:
        cost,h,f=heapq.heappop(q)
        if cost!=d[h,f]:continue
        if C[h]['faction'] is None or C[h]['status']=='disputed':winners.setdefault(h,(cost,f))
        for v,e in adj[h]:
            if v not in allowed or v in fixed or (C[v]['faction'] not in (None,f) and C[v]['status']!='disputed'):continue
            x,y=H[v]['x_px'],H[v]['y_px'];t=H[v]['terrain_candidate'];sec=str(H[v].get('sector_candidate') or '')
            if f==M and not (t=='mountain' and 1030<=x<=1480 and abs(y-interp(SOUTH,x))<=45):continue
            w=1+(1 if t=='mountain' else 0)+.8*e.get('river_intersections',0)
            if sec.startswith({'Mordor':'MO','Harad':'HA','Khand':'KH'}[f]):w*=.65
            nd=cost+w
            if nd<d.get((v,f),math.inf):d[v,f]=nd;heapq.heappush(q,(nd,v,f))
    for h,(cost,f) in winners.items():assign(h,f,'southern frontier gap closure')
    # No movement changes; original source terrain remains intact.
    for h,v in s['hexes'].items():
        r=C[h]; f=r['faction'] if r['status'] in ('claim','anchored') else None
        v['controller']=v['owner']=f;v['basis']='geographical_claims_trial' if f else 'geographical_frontier_trial'
    c['classification']='PROVISIONAL SA1693 CLAIMS v0.15 — geographic refinements, not canon or tax rights';c['method']+=' v0.15 coastal and mountain frontier corrections and explicit north Orc site relocation.'
    c['frontier_revision_counts']=dict(changed);c['summary']['status']=dict(collections.Counter(r['status'] for r in C.values()));c['summary']['claims']=dict(collections.Counter(r['faction'] for r in C.values() if r['faction']))
    s['scenario_name']='Geography-based EVS opening v0.15 (experimental)';s['scenario_notes'].append('v0.15 coastal, Ithilien/lower Anduin and mountain frontier corrections; northern mountain Orcs staging relocated to Grey Mountains foothills. No new routes, treasury, stock or roster changes.')
    return c,s

if __name__=='__main__':
    c,s=build(read('extended_board.json'),read('full_campaign_state.json'),read('map_rivers.json'));write('territorial_claims.json',c);write('geography_campaign_state.json',s);print(json.dumps({'changes':c['frontier_revision_counts'],'relocations':c['relocations'],'summary':c['summary']},indent=2))
