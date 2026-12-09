"""Deterministic v0.19 opening revision, run against pristine EVS v0.18.
Existing live saves are never read. This is a scenario reconstruction, not canon.
"""
from pathlib import Path
import collections as co, csv, heapq, json, math, hashlib, sys
from refine_geography import interp, inside, RIM
from refine_frontiers import WEST, SOUTH
from refine_northern_frontiers import ASH
ROOT=Path(__file__).resolve().parent
M='Mordor'; E='Entwives of the gardens and Dagorlad'; F='Forodwaith'; U='Native coastal Men of future Umbar'
R='Independent Rhovanion Men'; C='Independent Calenardhon communities'; N='Northern Waste communities'; D='Northern mountain communities'; I='Iron Hills communities'; W='White Mountains local communities'; X='Independent mountain communities'
NEW={R,C,N,D,I,W,X}
SHARED={'Northern mountain peoples (Dwarves / Orcs)':D,'Iron Hills peoples (Dwarves / Orcs)':I,'Calenardhon local communities':C,'White Mountains local communities':W,'Mountain peoples (affiliation uncertain)':X}
def read(name):return json.loads((ROOT/name).read_text(encoding='utf-8'))
def write(name,obj):(ROOT/name).write_text(json.dumps(obj,separators=(',',':'),ensure_ascii=True)+'\n',encoding='utf-8')
def run():
 b=read('extended_board.json'); g=read('extended_geometry.json'); c=read('territorial_claims.json'); s=read('geography_campaign_state.json'); H={h['id']:h for h in b['hexes']}; cells=c['cells']; old={h:r.copy() for h,r in cells.items()}; original_factions={f:v.copy() for f,v in s['factions'].items()}
 assert c['classification'].endswith('v0.17'), 'Use pristine v0.18 geography (v0.17 claims).'
 assert len(cells)==25497
 adj=co.defaultdict(list)
 for a,z in g['geometric_contacts']:
  if a in cells and z in cells:adj[a].append(z);adj[z].append(a)
 river={tuple(sorted((e['a'],e['b']))):e.get('river_intersections',0) for e in b['candidate_contacts'] if e.get('river_intersections')}
 protected={a['home'] for a in s['armies'].values()}|{a['hex'] for a in s['depots'].values()}|{a['hex'] for a in s['fortresses'].values()}|{h for h,r in cells.items() if r['status']=='anchored'}
 def xy(h):return H[h]['x_px'],H[h]['y_px']
 def terrain(h):return c['terrain_overrides'].get(h,H[h]['terrain_candidate'])
 def assign(h,f,reason,local=True):
  assert h not in protected
  r=cells[h]; p=r.get('population');r.update(faction=f,status='local_authority' if local else 'claim',alternate=None,score=None,population=p if p else None,population_basis=r.get('population_basis','')+'; v0.19 affiliation is a jurisdiction proxy, not a census',revision_reason=reason)
 # Derive the western and southern outer mountain feet from actual registered
 # mountain centres; the interpolated earlier traces only select the relevant belt.
 rim_mountains=set()
 for h in cells:
  x,y=xy(h)
  if terrain(h)!='mountain':continue
  if (990<=x<=1410 and abs(y-interp(ASH,x))<=18) or (700<=y<=995 and abs(x-interp(WEST,y))<=23) or (1030<=x<=1480 and abs(y-interp(SOUTH,x))<=25):rim_mountains.add(h)
 # A continuous outer envelope from row/column mountain extrema. Avoid detached
 # mountains west of Ephel Duath and outside the previously traced rim.
 for h in rim_mountains:
  if h not in protected and cells[h]['status']!='disputed' and cells[h]['faction'] in (None,M,'Rhun','Khand','Harad','Harondor Men','Lower Anduin Men','Men of Anorien and Ithilien'):
   if cells[h]['faction']!=M:assign(h,M,'Mapped Ered Lithui / Ephel Duath rim mountain',False)
 def exterior(h):
  x,y=xy(h)
  if h in rim_mountains:return False
  if x<975:return True
  # Close the open eastern side between the registered ridge endpoints.
  # This is a scenario frontier, not an extra mountain chain.
  if 705<=y<=890 and x>interp([(705,1398),(875,1446),(890,1433)],y)+5:return True
  if 975<=x<=1410 and y<interp(ASH,x)-4.7:return True
  if 700<=y<=995 and x<interp(WEST,y)-7:return True
  if 1030<=x<=1480 and y>interp(SOUTH,x)+7:return True
  return False
 for h,r in sorted(cells.items()):
  if r['faction']==M and r['status']!='disputed' and exterior(h):
   if h in protected:raise ValueError('Protected Mordor site outside rim: '+h)
   x,y=xy(h);f=R if y<interp(ASH,x) else ('Rhun' if y<810 else 'Khand') if x>1390 else 'Men of Anorien and Ithilien' if y<820 else 'Lower Anduin Men' if x<1050 and y<935 else 'Harondor Men' if x<1110 else 'Harad'
   assign(h,f,'Exterior of Mordor mountain rim; local territorial proxy')
 # Preserve all prior disputed boundaries, including both candidate affiliations.
 # The gap closures are local authorities rather than extensions of central taxation.
 for h,r in sorted(cells.items()):
  if r['faction'] or r['status']=='disputed':continue
  x,y=xy(h); t=terrain(h);p=r.get('population'); sec=H[h].get('sector_candidate');source=H[h].get('owner_candidate')
  if y<150 and (t=='tundra' or h in c['cold_frontier'] or t=='open'):
   f=F if x<735 else N;why='Northern cold-zone seasonal range, retaining prior source population association; exact inhabitants unverified'
  elif p in SHARED:f=SHARED[p];why='Preserve shared source populations as neutral local authority'
  elif p in original_factions and p!=M and not (p=='Rhun' and t=='tundra'):f=p;why='Restore existing source population affiliation'
  elif (t=='tundra' or h in c['cold_frontier']) and y<245:
   f=F if x<735 else N;why='Northern cold-zone seasonal range; exact inhabitants unverified'
  elif 735<=x<=1480 and y<240 and t in ('mountain','hills'):f=D if x<1130 else I;why='Shared northern mountain/foothill communities; no exclusive Dwarf or Orc census'
  elif 760<=x<=950 and 535<=y<=735:f=C if x<885 else 'Central Anduin frontier Men';why='Anduin and Calenardhon local communities west of garden lands'
  elif 950<=x<=1450 and 500<=y<=730:f=R;why='Independent Rhovanion/ Dagorlad communities outside Mordor and Entwife gardens'
  elif p==M and not exterior(h) and inside(x,y,RIM):f=M;why='Interior source-associated Mordor land'
  elif p==M:f=R if y<725 else 'Men of Anorien and Ithilien' if x<1030 and y<820 else 'Lower Anduin Men' if x<1050 and y<935 else 'Harad';why='Source Mordor affiliation outside realm, retain population evidence but no Sauron claim'
  elif source in original_factions and source not in (M,E,'Greenwood','Rhun') and not (source==F and y>300):f=source;why='Existing regional source association; provisional local authority'
  else:continue
  assign(h,f,why,local=f!=M)
 # Remaining gaps follow weighted nearest existing local range. Penalise crossing
 # watercourses and inappropriate habitats; do not expand Mordor or garden realm.
 costs={}; q=[]
 for h,r in sorted(cells.items()):
  f=r['faction']
  if f and f not in (M,E) and r['status']!='disputed':costs[h]=(0,f);heapq.heappush(q,(0,f,h))
 def allowed(f,h):
  x,y=xy(h);t=terrain(h)
  if f=='Rhun' and (t=='tundra' or h in c['cold_frontier']):return False
  if f in (F,N) and y>260:return False
  if f in (D,I) and y>330:return False
  if f in ('Fangorn Ents','Greenwood','Lorinand') and t not in ('forest','hills'):return False
  if f in ('Khazad-dum','Blue Mountains Dwarves','Northern Longbeards','Iron Hills','Iron Hills Orcs','Northern mountain Orcs') and t not in ('mountain','hills','tundra'):return False
  return True
 while q:
  dist,f,h=heapq.heappop(q)
  if costs[h]!=(dist,f):continue
  for z in adj[h]:
   if cells[z]['faction'] or cells[z]['status']=='disputed' or not allowed(f,z):continue
   t=terrain(z); w=1.0+(1.2 if t=='mountain' else .3 if t=='hills' else .6 if t=='wetland' else 0)+.65*river.get(tuple(sorted((h,z))),0)
   if H[z].get('owner_candidate')==f:w*=.55
   v=(dist+w,f)
   if v<costs.get(z,(math.inf,'')):costs[z]=v;heapq.heappush(q,(v[0],f,z))
 for h,r in sorted(cells.items()):
  if r['faction'] or r['status']=='disputed':continue
  if h in costs:f=costs[h][1];why='Connected terrain/river-weighted regional affiliation'
  else:
   x,y=xy(h);f=(F if x<735 else N) if y<245 else X if terrain(h)=='mountain' else R if x>=900 and y<740 else 'Native Eriador Men' if y<600 else 'Western coastal Men' if x<900 else 'Harad';why='Isolated classified land; broad regional local authority, no settlement asserted'
  assign(h,f,why)
 # Preserve the population evidence exactly, including unknowns; no residents invented.
 for h,r in cells.items():
  if r['status']=='disputed':assert r['faction'] and r['alternate']
  else:assert r['faction']
  if r['faction'] not in s['factions']:
   assert r['faction'] in NEW;s['factions'][r['faction']]=dict(cash=0,income=0,transit=[],supply=[],enemies=[],local_authority=True)
 for h,v in s['hexes'].items():
  r=cells[h];f=None if r['status']=='disputed' else r['faction'];v.update(owner=f,controller=f,basis='v0.19 local authority proxy' if r['status']=='local_authority' else 'geographical_claims_trial' if f else 'geographical_frontier_trial',population_status=r['status'],population_group=r.get('population'))
 for h in protected:assert cells[h]==old[h]
 for f,v in original_factions.items():assert s['factions'][f]==v
 changes=[dict(hex=h,old_faction=old[h]['faction'],old_status=old[h]['status'],new_faction=r['faction'],new_status=r['status'],population=r.get('population'),reason=r.get('revision_reason')) for h,r in sorted(cells.items()) if r!=old[h]]
 c['classification']='PROVISIONAL SA1693 POLITICAL AND POPULATION GEOGRAPHY v0.19';c['method']+=' v0.19 complete provisional local affiliation, protected disputed frontiers, mapped Mordor rim; no invented census or tax rights.'
 c['summary']['status']=dict(co.Counter(r['status'] for r in cells.values()));c['summary']['claims']=dict(co.Counter(r['faction'] for r in cells.values()));c['summary']['factions']=len(c['summary']['claims']);c['v19_revision']={'changed_hexes':len(changes),'previously_unassigned':sum(r['faction'] is None for r in old.values()),'unaffiliated':sum(r['faction'] is None for r in cells.values()),'new_local_actors':sorted(set(s['factions'])-set(original_factions)),'mordor_removed':sum(old[h]['faction']==M and r['faction']!=M for h,r in cells.items()),'mordor_added':sum(old[h]['faction']!=M and r['faction']==M for h,r in cells.items()),'umbar':'Existing source haven is inland on approximate extended coastline; retain source anchor and military home. Harbor coastline not sufficiently registered to redraw.'}
 s['scenario_name']='Geography-based EVS opening v0.19 (experimental)';s['scenario_notes'].append('v0.19: complete classified land affiliation, neutral local authorities, protected disputed frontiers, Mordor mountain rim. No added population, revenue, troops, supplies or routes. Existing saves untouched. Umbar coastline pending verified registration.')
 # Reaggregate existing weighted per-hex estimates by affiliation (not collectible tax).
 agg=co.defaultdict(lambda:[0.,0.,0.]); prior=co.defaultdict(lambda:[0.,0.,0.]); n=0
 with (ROOT/'economic_review/hex_economy.csv').open(encoding='utf-8-sig') as f:
  for r in csv.DictReader(f):
   if r['mode']!='weighted':continue
   h=r['hex'];vals=[float(r[k]) for k in ('quantified_tax','quantified_pop','quantified_grain')];n+=1
   def category(a):return 'Outside classified land' if h not in a else 'Disputed frontier' if a[h]['status']=='disputed' else a[h]['faction'] or 'Unassigned land'
   for a,tally in ((old,prior),(cells,agg)):
    f=category(a)
    for i,v in enumerate(vals):tally[f][i]+=v
 for i in range(3):assert math.isclose(sum(v[i] for v in agg.values()),sum(v[i] for v in prior.values()),rel_tol=1e-10,abs_tol=.001)
 with (ROOT/'economic_review/affiliation_economy_v19.csv').open('w',encoding='utf-8',newline='') as f:
  w=csv.writer(f);w.writerow(['affiliation','old_fiscal_potential','new_fiscal_potential','old_resident_proxy','new_resident_proxy','old_grain_proxy','new_grain_proxy']);
  for k in sorted(set(agg)|set(prior)):w.writerow([k]+[round(v,4) for i in range(3) for v in (prior[k][i],agg[k][i])])
 econ=read('economic_view.json');econ['affiliation_v19']={k:{'tax':round(v[0],2),'pop':round(v[1],2),'grain':round(v[2],2)} for k,v in sorted(agg.items())};write('economic_view.json',econ)
 with (ROOT/'territory_changes_v19.csv').open('w',encoding='utf-8',newline='') as f:
  w=csv.DictWriter(f,fieldnames=list(changes[0]));w.writeheader();w.writerows(changes)
 write('territorial_claims.json',c);write('geography_campaign_state.json',s);write('v19_revision_summary.json',c['v19_revision']|{'claims':c['summary']['claims'],'status':c['summary']['status'],'weighted_rows':n,'weighted_fiscal_total':sum(v[0] for v in agg.values()),'prior_unassigned_fiscal':prior['Unassigned land'][0],'disputed_fiscal':agg['Disputed frontier'][0]})
 print(json.dumps(c['v19_revision'],indent=2));print(c['summary']['status']);print('prior unassigned fiscal',prior['Unassigned land'][0], 'disputed',agg['Disputed frontier'][0])
if __name__=='__main__':run()
