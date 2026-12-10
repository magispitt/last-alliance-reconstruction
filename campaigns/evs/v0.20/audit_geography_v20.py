#!/usr/bin/env python3
"""Deterministic, source-graded S.A.1693 geographic overlay on pristine EVS v0.19.
No third-party artwork required; the Umbar control points are manually read from
Christopher Tolkien's published general map's southern detail, not GIS survey data.
"""
import collections as co, csv, json, math
from pathlib import Path
ROOT=Path(__file__).resolve().parent
read=lambda n:json.loads((ROOT/n).read_text(encoding='utf-8'))
def write(n,v): (ROOT/n).write_text(json.dumps(v,separators=(',',':'),ensure_ascii=True)+'\n',encoding='utf-8')
# https://tolkiengateway.net/wiki/Far_Harad ; crop of Christopher Tolkien's 1954 map,
# displayed at 512 x 512. Approx. 50 miles / 38 reference pixels, 9.30 board px / 12mi.
# Local fit only: pin the existing Umbar source anchor at the city (346,252).
# Water line simplified to the hex resolution; no global coast shift or new land.
UMBAR=[(198,250),(224,269),(249,260),(266,245),(278,233),(295,239),(310,235),(319,229),(322,231),(310,243),(320,248),(339,249),(340,252),(330,257),(314,265),(292,265),(274,274),(257,276),(237,285),(215,300),(195,305)]
SCALE=(9.30/12)/(38/50)
COST={'open':2,'forest':3,'hills':3,'wetland':4,'desert':3,'tundra':3,'desolation':3,'mountain':6}

def inside(x,y,poly):
    hit=False
    for (a,b),(c,d) in zip(poly,poly[1:]+poly[:1]):
        if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a:hit=not hit
    return hit

def run():
    b=read('extended_board.json');g=read('extended_geometry.json');c=read('territorial_claims.json');s=read('geography_campaign_state.json');econ=read('economic_view.json')
    assert 'v0.19' in s['scenario_name'] and 'v20_revision' not in c
    H={h['id']:h for h in b['hexes']};G={h['id']:h for h in g['hexes']};C=c['cells'];sc=b['summary']['scale'];off=b['summary']['display_offset'];xy=lambda h:(G[h]['x']*sc[0]+off[0],G[h]['y']*sc[1]+off[1]);adj=co.defaultdict(set)
    for a,z in g['geometric_contacts']:adj[a].add(z);adj[z].add(a)
    before={h:v.copy() for h,v in C.items()};old_terrain={h:v['terrain'] for h,v in s['hexes'].items()};changes=[];over=c['terrain_overrides'];protected={a['home'] for a in s['armies'].values()}|{a['hex'] for col in ('depots','fortresses') for a in s[col].values()}|set(s['campaign_objectives'].values())
    umbar=next(p['hex'] for p in b['named_points'] if p['name']=='Umbar');ax,ay=xy(umbar)
    harbor={h for h in C if inside((xy(h)[0]-ax)/SCALE+346,(xy(h)[1]-ay)/SCALE+252,UMBAR)}
    # The tapering harbor is narrower than a full hex at its head. Snap one
    # adjacent hex to water so the retained haven site is actually coastal.
    options=[h for h in adj[umbar] if h not in protected and h in C and xy(h)[0]<ax and adj[h]&harbor]
    assert options
    harbor.add(min(options,key=lambda h:(abs(xy(h)[1]-ay),h)))
    assert not (harbor&protected) and umbar not in harbor
    assert all(C[h]['faction']=='Native coastal Men of future Umbar' and C[h]['status']!='disputed' for h in harbor)
    start=min(harbor);seen={start};q=[start]
    for h in q:
        for v in sorted(adj[h]&harbor-seen):seen.add(v);q.append(v)
    assert seen==harbor and adj[umbar]&harbor
    # Removed land affiliations retained in a separate ledger; not erased from
    # the original economic/source distribution. No troop/home/stock relocation.
    retired={h:C[h] for h in sorted(harbor)}
    for h in sorted(harbor):
        changes.append(dict(hex=h,old_terrain=old_terrain[h],new_terrain='water',old_affiliation=C[h]['faction'],new_affiliation='',reason='Local harbor trace pinned to existing Umbar source anchor; approximate 1954-map geometry'))
        del C[h];del s['hexes'][h];over[h]='water'
    old_edge_count=len(s['edges']);s['edges']={k:v for k,v in s['edges'].items() if not set(k.split('|'))&harbor};removed_edges=old_edge_count-len(s['edges'])
    old_review_count=len(s.get('review_links',{}));s['review_links']={k:v for k,v in s.get('review_links',{}).items() if not set(k.split('|'))&harbor};removed_review=old_review_count-len(s['review_links'])
    # Reuse earlier source-graded woodland restoration candidates, not all of
    # the primeval forest. Terrain changes apply to this scenario only.
    woods=set();gardens=set()
    with (ROOT/'economic_review/terrain_review.csv').open(encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            h=r['hex']
            if r['candidate']=='garden land-use' and h in C:gardens.add(h)
            if r['candidate']!='forest' or h not in s['hexes'] or s['hexes'][h]['terrain']!='open':continue
            woods.add(h);over[h]='forest';s['hexes'][h]['terrain']='forest'
            changes.append(dict(hex=h,old_terrain='open',new_terrain='forest',old_affiliation=C[h]['faction'],new_affiliation=C[h]['faction'],reason='Adopt bounded v18 surviving woodland sensitivity; exact 1693 forest extent conjectural'))
    mp_edges=0
    for k,e in s['edges'].items():
        a,z=k.split('|');delta=max(COST[s['hexes'][h]['terrain']] for h in (a,z))-max(COST[old_terrain[h]] for h in (a,z))
        if delta:e['mp']+=delta;mp_edges+=1
    for k,v in s.get('review_links',{}).items():
        for h in v.get('terrain',{}):
            if h in woods:v['terrain'][h]='forest'
    # Only title-obscured cells with independently recorded GIS land membership
    # are restored as non-routable, low-confidence northern display claims.
    # No new markets, routes, residents, or operational control.
    north={h for h,v in H.items() if v['status']=='excluded' and v.get('gis_cell') and xy(h)[1]<100}
    for h in sorted(north):
        assert h not in C and h not in s['hexes']
        C[h]=dict(faction='Northern Waste communities',status='local_authority',alternate=None,score=None,population=None,population_basis='GIS land membership and northern location; unknown inhabitants; original raster title obscures terrain',population_source=None,revision_reason='v0.20 title-mask land recovery; provisional cold-zone terrain, display affiliation only; no legal routes')
        over[h]='tundra'
        changes.append(dict(hex=h,old_terrain='masked',new_terrain='tundra (review)',old_affiliation='',new_affiliation=C[h]['faction'],reason='Independent GIS land membership beneath title; regional tundra assumption; not playable'))
    # Two coastal objectives were snapped into water and could not be occupied.
    # Snap to nearest adjacent playable hex of the appropriate realm. Preserve
    # original raw named points and record a separate objective/display override.
    points={};connected={h for k in s['edges'] for h in k.split('|')}
    for name,f in [('Lond Daer','Mainland Numenoreans'),('Mithlond','Lindon')]:
        old=s['campaign_objectives'][name];assert old not in s['hexes']
        candidates=[h for h in adj[old] if h in connected and s['hexes'][h]['controller']==f]
        assert candidates
        new=min(candidates,key=lambda h:(math.dist(xy(h),xy(old)),h));s['campaign_objectives'][name]=new
        points[name]=dict(original=old,hex=new,faction=f,reason='Adjacent coastal land objective; retain original GIS source anchor separately')
    c['classification']='PROVISIONAL SA1693 POLITICAL AND PHYSICAL GEOGRAPHY v0.20';c['method']+=' v0.20 bounded coastal correction, Second Age woodland, title-mask review land and playable coastal objectives.'
    c['summary']['status']=dict(co.Counter(r['status'] for r in C.values()));c['summary']['claims']=dict(co.Counter(r['faction'] for r in C.values()));c['summary']['factions']=len(c['summary']['claims']);c['summary']['terrain_overrides']=len(over)
    c['v20_review_land']=sorted(north);c['v20_water']=sorted(harbor);c['v20_retired_land']=retired;c['v20_gardens']=sorted(gardens);c['v20_place_overrides']=points
    s['scenario_name']='Geography-based EVS opening v0.20 (experimental)';s['geography_revision']='v0.20';s['scenario_notes'].append('v0.20: approximate Umbar harbor and closed water routes; bounded Second Age woodland restoration; coastal objective snap; northern title-mask land is display only, no new routes. Existing fiscal and military ledgers unchanged; displaced fiscal proxies remain unallocated.')
    # Named streams such as Celduin, Carnen, Isen, Entwash and Lhûn are
    # major reference features even if the imported GIS calls them 'Stream'.
    # Harnen's GIS centreline terminates inland. Its mouth is present on the
    # 1980 and 1954 published maps. The following approximate display connector
    # joins the existing trace to the visible coastal estuary; do not adopt
    # its precise course or crossings as movement rules.
    review_rivers=[dict(name='Harnen',kind='Review connection',points=[[988.48,1106.65],[970,1104],[952,1098],[925,1094],[905,1083],[888,1075],[873,1075]],basis='Existing GIS endpoint to visible estuary; published map establishes coastal outlet, not this exact course')]
    write('v20_river_review.json',review_rivers)
    # Reconcile spatial research only, including explicit displaced-water bucket.
    agg=co.defaultdict(lambda:[0.,0.,0.]);prior=co.defaultdict(lambda:[0.,0.,0.])
    with (ROOT/'economic_review/hex_economy.csv').open(encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            if r['mode']!='weighted':continue
            h=r['hex'];vals=[float(r[k]) for k in ('quantified_tax','quantified_pop','quantified_grain')]
            for claims,tally,new in ((before,prior,False),(C,agg,True)):
                k='Umbar water — source allocation review' if new and h in harbor else 'Outside classified land' if h not in claims else 'Disputed frontier' if claims[h]['status']=='disputed' else claims[h]['faction']
                for i,v in enumerate(vals):tally[k][i]+=v
    for i in range(3):assert math.isclose(sum(v[i] for v in agg.values()),sum(v[i] for v in prior.values()),rel_tol=1e-10,abs_tol=.001)
    with (ROOT/'economic_review/affiliation_economy_v20.csv').open('w',encoding='utf-8',newline='') as f:
        w=csv.writer(f);w.writerow(['affiliation','v19_fiscal_potential','v20_fiscal_potential','v19_resident_proxy','v20_resident_proxy','v19_grain_proxy','v20_grain_proxy']);
        for k in sorted(set(agg)|set(prior)):w.writerow([k]+[round(v,4) for i in range(3) for v in (prior[k][i],agg[k][i])])
    econ['affiliation_v20']={k:{'tax':round(v[0],2),'pop':round(v[1],2),'grain':round(v[2],2)} for k,v in sorted(agg.items())};econ['v20_water_review']=sorted(harbor);econ['v20_garden_land_use']=sorted(gardens)
    summary=dict(water_hexes=len(harbor),forest_hexes=len(woods),title_mask_land=len(north),garden_land_use_hexes=len(gardens),removed_land_edges=removed_edges,removed_review_links=removed_review,forest_mp_edges=mp_edges,coastal_objectives=points,land_affiliations=len(C),playable_hexes=len(s['hexes']),disputed=sum(v['status']=='disputed' for v in C.values()),unknown_masked=len([h for h,v in H.items() if v['status']=='excluded' and h not in north]),review_river_connectors=len(review_rivers),fiscal_water_review=agg['Umbar water — source allocation review'][0],population_water_review=agg['Umbar water — source allocation review'][1],grain_water_review=agg['Umbar water — source allocation review'][2],total_fiscal_proxy=sum(v[0] for v in agg.values()),harbor_method='Local manual trace of 1954 published map crop; scaled by visible scale bar and pinned at existing Umbar source point. No independently validated global registration; no extra peninsula land beyond current lattice.')
    c['v20_revision']=summary;write('territorial_claims.json',c);write('geography_campaign_state.json',s);write('economic_view.json',econ);write('v20_geography_summary.json',summary)
    with (ROOT/'geography_changes_v20.csv').open('w',encoding='utf-8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(changes[0]));w.writeheader();w.writerows(changes)
    print(json.dumps(summary,indent=2))
if __name__=='__main__':run()
