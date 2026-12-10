"""Deterministic v21 changes to a pristine v20 geography opening. No third-party inputs."""
import collections as co,csv,json,math
from pathlib import Path
ROOT=Path(__file__).resolve().parent
read=lambda n:json.loads((ROOT/n).read_text(encoding='utf-8'))
def write(n,d): (ROOT/n).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def run():
 b=read('extended_board.json');g=read('extended_geometry.json');c=read('territorial_claims.json');s=read('geography_campaign_state.json');econ=read('economic_view.json');C=c['cells'];before={h:r.copy() for h,r in C.items()};H={x['id']:x for x in b['hexes']};over=c['terrain_overrides'];sc=b['summary']['scale'];off=b['summary']['display_offset'];P={x['id']:(x['x']*sc[0]+off[0],x['y']*sc[1]+off[1]) for x in g['hexes']};adj=co.defaultdict(set)
 for a,z in g['geometric_contacts']:adj[a].add(z);adj[z].add(a)
 T=lambda h:over.get(h,H[h]['terrain_candidate']);prevterrain={h:T(h) for h in C};protected={v['home'] for v in s['armies'].values()}|{v['hex'] for v in s['depots'].values()}|{v['hex'] for v in s['fortresses'].values()}|set(s['campaign_objectives'].values()); log=[]; reasons=co.Counter()
 def terrain(h,t,why):
  if T(h)==t:return
  log.append([h,'terrain',T(h),t,why]);reasons[why]+=1;over[h]=t
  if h in s['hexes']:s['hexes'][h]['terrain']=t
 def affiliate(h,f,why):
  r=C[h];old=r['faction'];assert h not in protected and r['status']!='disputed'
  if old==f:return
  log.append([h,'affiliation',old,f,why]);reasons[why]+=1;r['faction']=f;r['status']='local_authority' if s['factions'][f].get('local_authority') else 'claim';r['revision_reason']=why
  # retain original population group and basis, rather than rewriting census
  if h in s['hexes']:
   z=s['hexes'][h];z['owner']=z['controller']=f;z['population_status']=r['status'];z['basis']='v0.21 geographic affiliation proxy'
 def nearest(p):
  # spatial buckets with sufficient neighborhood for hex spacing, sorted tie break
  ix,iy=(int(v//20) for v in p);a=[h for i in range(ix-1,ix+2) for j in range(iy-1,iy+2) for h in buckets.get((i,j),[])];return min(a,key=lambda h:(math.dist(P[h],p),h))
 buckets=co.defaultdict(list)
 for h,p in P.items():buckets[tuple(int(v//20) for v in p)].append(h)
 # Northern strip consists of seam/fallback cells on the top row west of actual contiguous land.
 retired={h:C[h].copy() for h in sorted(C) if P[h][1]<25 and P[h][0]<450 and H[h]['reason'] in ('GIS border seam correction','regional fallback; no mapped polygon at centre') and h not in protected and C[h]['status']!='disputed'}
 for h in retired:terrain(h,'water','Unsupported northern seam strip removed; coastline still approximate');del C[h];s['hexes'].pop(h,None)
 s['edges']={k:v for k,v in s['edges'].items() if not set(k.split('|'))&retired.keys()};s['review_links']={k:v for k,v in s['review_links'].items() if not set(k.split('|'))&retired.keys()} if isinstance(s['review_links'],dict) else [v for v in s['review_links'] if not any(h in str(v) for h in retired)]
 for h in sorted(C):
  if P[h][1]<55 and T(h)=='open' and H[h]['reason'] in ('GIS border seam correction','regional fallback; no mapped polygon at centre'):terrain(h,'tundra','Northern fallback climate strip corrected')
 # Harnen: terminate at first water after traversing the inherited connector. No new ford or delta cells.
 old_review=read('v20_river_review.json');old_line=old_review[0]['points'];pts=[old_line[0]];hit=None
 for a,z in zip(old_line,old_line[1:]):
  n=math.ceil(math.dist(a,z)*4)
  for i in range(1,n+1):
   p=[a[j]+(z[j]-a[j])*i/n for j in (0,1)]
   if T(nearest(p))=='water':hit=[round(v,4) for v in p];break
  if hit:pts.append(hit);break
  pts.append(z)
 assert hit
 r=read('map_rivers.json');gl=next(v for v in r if v['name']=='Glanduin');mit=next(v for v in r if v['name']=='Mitheithel');junction=mit['points'][-1];assert junction==next(v for v in r if v['name']=='Gwathló')['points'][0]
 review=[dict(name='Harnen',kind='Review connection',points=pts,basis='Clip approximate outlet at first coastal water; no crossing back onto land'),dict(name='Glanduin',kind='Review connection',points=[gl['points'][-1],junction],basis='Connect through Swanfleet to mapped Mitheithel/Gwathlo junction; approximate display only')];write('v21_river_review.json',review)
 # Harad: replace regional fallback open/desert blocks with continuous coastal/river proximity. Preserve mapped terrain, hills, forests, and other biome types.
 harnen=next(v for v in r if v['name']=='Harnen')['points']+pts
 coast=[P[h] for h in H if T(h)=='water' and P[h][1]>1000 and P[h][0]<1000 and any(z in C for z in adj[h])]
 for h in sorted(C):
  x,y=P[h];f=C[h]['faction'];reason=H[h]['reason']
  if f not in ('Harad','Native coastal Men of future Umbar','Khand','Harondor Men') or y<1050 or T(h) not in ('open','desert') or reason not in ('GIS border seam correction','regional fallback; no mapped polygon at centre'):continue
  cd=min((math.dist(P[h],p) for p in coast),default=999);rd=min(math.dist(P[h],p) for p in harnen);threshold=31+8*math.sin(y/63)+5*math.cos(x/47)
  terrain(h,'open' if cd<threshold or rd<18 else 'desert','Harad fallback replaced by continuous coastal and Harnen proximity model')
 # Wetland at Swanfleet: 2-hex-wide localized transition where existing lowland and no protected locations.
 for h in sorted(C):
  if h in protected or C[h]['status']=='disputed' or T(h)!='open':continue
  if min(math.dist(P[h],(gl['points'][-1][0]+(junction[0]-gl['points'][-1][0])*i/8,gl['points'][-1][1]+(junction[1]-gl['points'][-1][1])*i/8)) for i in range(9))<=6:terrain(h,'wetland','Swanfleet localized marsh proxy')
 # Merge zero-resource local actors; preserve existing northern mountain authorities and disputed claims.
 for h in sorted(C):
  if C[h]['faction']=='Northern Waste communities':
   f='Forodwaith';affiliate(h,f,'Northern Waste and Forodwaith unified as sparse local ranges')
  elif C[h]['faction']=='White Mountains local communities':
   ns=co.Counter(C[z]['faction'] for z in adj[h] if z in before and C[z]['faction'] in ('Dunlending ancestors','Independent Calenardhon communities'));f=max(('Dunlending ancestors','Independent Calenardhon communities'),key=lambda f:(ns[f],f));affiliate(h,f,'Misplaced southern Misty Mountains local authority merged into neighboring Men')
 for f in ('Northern Waste communities','White Mountains local communities'):
  assert s['factions'][f]['cash']==s['factions'][f]['income']==0 and not any(f in (a['faction'],) for a in s['armies'].values());assert not any(r['faction']==f or r.get('alternate')==f for r in C.values());del s['factions'][f];c['seeds'].pop(f,None)
 # Drúedain: retain Andrast and wooded/mountain western cores; trim the broad plains, assigning only local claims, not source people.
 mountain=[P[h] for h in C if T(h)=='mountain' and 310<=P[h][0]<=980 and 700<=P[h][1]<=1010];western=[h for h in C if C[h]['faction']=='Druedain'];east_anchor=next(P[p['hex']] for p in b['named_points'] if p['name'].startswith('Tiauar-in-Dr'))
 neighbors={f:[P[h] for h,r0 in before.items() if r0['faction']==f] for f in ('Dunlending ancestors','Western coastal Men','White Mountains and Calenardhon')}
 for h in sorted(western):
  x,y=P[h];md=min(math.dist(P[h],p) for p in mountain)
  if h not in protected and T(h)=='open' and y<900 and md>24 and math.dist(P[h],(362,990))>65:
   f=min(neighbors,key=lambda f:(min(math.dist(P[h],p) for p in neighbors[f]),f));affiliate(h,f,'Western Druedain open lowland fringe returned to neighboring Men; population association retained')
 for h in sorted(C):
  x,y=P[h];f=C[h]['faction'];t=T(h)
  if h in protected or C[h]['status']=='disputed' or f not in ('White Mountains and Calenardhon','Men of Anorien and Ithilien','Western coastal Men','Independent Calenardhon communities'):continue
  md=min(math.dist(P[h],p) for p in mountain) if 615<x<985 and 690<y<850 else 999
  east=math.dist(P[h],east_anchor)<=34 and t in ('forest','hills','open','mountain')
  scattered=md<=9 and t in ('forest','hills','mountain') and any(math.dist(P[h],p)<=31 for p in [(680,749),(755,778),(830,798)])
  if east or scattered:affiliate(h,'Druedain','Provisional Druedain eastern forest or scattered White Mountains range')
 c['geographic_identity']={'Calenardhon allies':'Men of Calenardhon','Independent Calenardhon communities':'Men of Calenardhon'}
 # Preserve the distinct political actors and all military sites. Recalculate only terrain component of existing movement edges.
 cost={'open':2,'forest':3,'hills':3,'wetland':4,'desert':3,'tundra':3,'desolation':3,'mountain':6};changed_edges=0
 for k,e in s['edges'].items():
  a,z=k.split('|');delta=max(cost[s['hexes'][h]['terrain']] for h in (a,z))-max(cost[prevterrain[h]] for h in (a,z));e['mp']+=delta;changed_edges+=bool(delta)
 c['v21_retired_land']=retired;c['v21_water']=sorted(retired);c['classification']='PROVISIONAL SA1693 POLITICAL AND PHYSICAL GEOGRAPHY v0.21';c['method']+=' v0.21 owner-approved river, terrain and local affiliation refinements.';c['summary']['status']=dict(co.Counter(v['status'] for v in C.values()));c['summary']['claims']=dict(co.Counter(v['faction'] for v in C.values()));c['summary']['factions']=len(c['summary']['claims']);c['summary']['terrain_overrides']=len(over)
 s['geography_revision']='v0.21';s['scenario_name']='Geography-based EVS opening v0.21 (experimental)';s['scenario_notes'].append('v0.21 provisional climate, river and local affiliation corrections; original military/fiscal inventories and source population associations retained. Calenardhon political actors remain distinct.')
 agg=co.defaultdict(lambda:[0.,0.,0.]);prior=co.defaultdict(lambda:[0.,0.,0.]);umbar=set(c['v20_water'])
 def key(h,claims,new):return 'Northern seam water — source allocation review' if new and h in retired else 'Umbar water — source allocation review' if h in umbar else 'Outside classified land' if h not in claims else 'Disputed frontier' if claims[h]['status']=='disputed' else claims[h]['faction']
 with (ROOT/'economic_review/hex_economy.csv').open(encoding='utf-8-sig') as f:
  for r0 in csv.DictReader(f):
   if r0['mode']!='weighted':continue
   h=r0['hex'];vals=[float(r0[k]) for k in ('quantified_tax','quantified_pop','quantified_grain')]
   for claims,tally,new in ((before,prior,False),(C,agg,True)):
    for i,v in enumerate(vals):tally[key(h,claims,new)][i]+=v
 for i in range(3):assert math.isclose(sum(v[i] for v in agg.values()),sum(v[i] for v in prior.values()),abs_tol=.001)
 with (ROOT/'economic_review/affiliation_economy_v21.csv').open('w',encoding='utf-8',newline='') as f:
  w=csv.writer(f);w.writerow(['affiliation','v20_fiscal_potential','v21_fiscal_potential','v20_resident_proxy','v21_resident_proxy','v20_grain_proxy','v21_grain_proxy']);
  for k in sorted(set(agg)|set(prior)):w.writerow([k]+[round(v,4) for i in range(3) for v in (prior[k][i],agg[k][i])])
 econ['affiliation_v21']={k:{'tax':round(v[0],2),'pop':round(v[1],2),'grain':round(v[2],2)} for k,v in sorted(agg.items())};summary=dict(reasons=dict(reasons),retired_land=len(retired),land_affiliations=len(C),playable_hexes=len(s['hexes']),actors=len(s['factions']),disputes=sum(v['status']=='disputed' for v in C.values()),changed_mp_edges=changed_edges,removed_edges=len(read('geography_campaign_state.json')['edges'])-len(s['edges']),druedain_before=len(western),druedain_after=sum(v['faction']=='Druedain' for v in C.values()),forodwaith_after=sum(v['faction']=='Forodwaith' for v in C.values()),north_water_review=agg['Northern seam water — source allocation review'],river_mouth=hit)
 c['v21_revision']=summary;write('territorial_claims.json',c);write('geography_campaign_state.json',s);write('economic_view.json',econ);write('v21_geography_summary.json',summary)
 with (ROOT/'geography_changes_v21.csv').open('w',encoding='utf-8',newline='') as f:w=csv.writer(f);w.writerow(['hex','layer','before','after','reason']);w.writerows(log)
 print(json.dumps(summary,indent=2))
if __name__=='__main__':run()
