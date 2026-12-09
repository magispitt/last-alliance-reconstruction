"""v0.17: user-approved northern frontier and enclave repairs.
A provisional SA1693 scenario reconstruction, not a canonical survey.
Regenerate from the immutable bundled source board and v0.16 generator.
"""
import collections, heapq, csv, json, math
from expand_populations import build as previous, read, write, REALMS, LOCAL
from refine_geography import interp
M='Mordor'; O='Northern mountain Orcs'; E='Entwives of the gardens and Dagorlad'
# Approximate northern foot of the Ered Lithui traced from registered mountain
# terrain (display coordinates). One half-cell allowance retains ridge cells.
ASH=[(930,710),(970,710),(990,729),(1010,720),(1030,720),(1050,725),(1070,720),(1090,720),(1110,720),(1130,725),(1150,725),(1170,725),(1190,725),(1210,720),(1230,715),(1250,715),(1270,720),(1290,715),(1310,711),(1330,711),(1350,711),(1370,711),(1390,711),(1410,711)]
GREY=[(730,165),(770,185),(800,197),(830,194),(860,191),(890,191),(920,191),(950,187),(980,187),(1010,181),(1040,180),(1070,180),(1100,183),(1130,180)]

def revise(board,c,s,geometry):
 C=c['cells']; H={h['id']:h for h in board['hexes']}; adj=collections.defaultdict(list); geom=collections.defaultdict(list); changes=[]
 for a,b in geometry['geometric_contacts']:
  geom[a].append(b);geom[b].append(a)
 for e in board['candidate_contacts']:
  a,b=e['a'],e['b']
  if a in C and b in C:adj[a].append((b,e));adj[b].append((a,e))
 protected={a['home'] for a in s['armies'].values()}|{a['hex'] for a in s['depots'].values()}|{a['hex'] for a in s['fortresses'].values()}|{h for h,r in C.items() if r['status']=='anchored'}
 def terrain(h):return c['terrain_overrides'].get(h,H[h]['terrain_candidate'])
 def change(h,f,status,pop,reason,source=None):
  assert h not in protected
  old=C[h].copy();C[h].update(faction=f,status=status,population=pop,population_basis=reason,population_source=source,alternate=None,score=None,revision_reason=reason)
  changes.append(dict(hex=h,old_faction=old['faction'],old_status=old['status'],new_faction=f,new_status=status,old_population=old.get('population'),new_population=pop,terrain=terrain(h),source_sector=H[h].get('sector_candidate'),reason=reason,source=source))
 # The stricter ridge trace exposes one old muster site on the northern
 # apron. Reposition only that inactive site to the registered southern gate
 # approach, keeping all assets and economic accounts intact.
 old='I2026-C126-R073'; new='I2026-C126-R076'
 assert old in protected and new not in protected and C[new]['faction']==M and new in s['hexes']
 assert any(new in k.split('|') for k in s['edges'])
 moved=[];depots=[]
 for k,a in s['armies'].items():
  if a['home']==old:
   assert a['faction']==M and a['hex']==old and a['status']=='inactive';a['home']=a['hex']=new;moved.append(k)
 for k,p in s['depots'].items():
  if p['hex']==old:assert p['owner']==M;p['hex']=new;depots.append(k)
 assert not any(p['hex']==old for p in s['fortresses'].values())
 protected.remove(old)
 change(old,M,'claim',M,'Former gate apron muster site released before northern boundary correction')
 change(new,M,'anchored',M,'Repositioned trial muster site at southern Morannon approach; no new settlement asserted')
 protected.add(new)
 for a in c['seeds'][M]:
  if a['hex']==old:a.update(hex=new,basis='relocated trial gate approach home/depot')
 c['relocations'].append(dict(faction=M,old=old,new=new,armies=moved,depots=depots))
 # Do not conflate Sauron's reach with territorial control. Dagorlad is outside
 # the Black Gate; Entwife garden associations are retained from the source.
 removed=[]
 for h,r in sorted(C.items()):
  if r['faction']!=M or r['status'] not in ('claim','anchored'):continue
  x,y=H[h]['x_px'],H[h]['y_px']
  if 930<=x<=1410 and y<interp(ASH,x)-4.7:
   removed.append(h)
 for h in removed:
  sec=H[h].get('sector_candidate');p=H[h].get('owner_candidate');t=terrain(h)
  if (sec in ('NE05','NE13') or p==E) and t in ('open','forest','hills','wetland'):
   change(h,E,'local_authority',E,'North of the Ered Lithui: restore source-associated Entwife gardens before their later destruction; exact range provisional','https://tolkiengateway.net/wiki/Entwives')
  elif p in REALMS and p!=M:
   change(h,None,'population_associated',p,'North of the Ered Lithui: retain neighbouring source population association without asserting exclusive control',REALMS[p][1])
  else:
   change(h,None,'population_unknown',None,'North of the Ered Lithui: remove Mordor claim outside the mountain rim; no exclusive replacement supported','https://tolkiengateway.net/wiki/Ered_Lithui')
 # Northern mountain Orcs (including the existing Moria-list dragon inventory).
 # Only previously unassigned land, continuous from existing claims, bounded by
 # mountain proximity and a finite terrain-weighted reach. No displacement of
 # Forodwaith, Longbeards, Greenwood, Iron Hills or disputed territory.
 def eligible(h):
  r=C[h];x,y=H[h]['x_px'],H[h]['y_px'];t=terrain(h)
  if h in protected or r['faction'] is not None or r['status']=='disputed':return False
  if not 730<=x<=1130 or not 110<=y<=230:return False
  ridge=interp(GREY,x)
  if not ridge-45<=y<=ridge+25:return False
  if r.get('population') not in (None,'Northern mountain peoples (Dwarves / Orcs)',O):return False
  return t in ('mountain','hills','tundra','open','forest')
 costs={'mountain':.75,'hills':1.1,'tundra':2.7,'open':3.5,'forest':4}
 dist={h:0 for h,r in C.items() if r['faction']==O and r['status'] in ('claim','anchored')};q=[(0,h) for h in dist];heapq.heapify(q);expanded=[]
 while q:
  d,h=heapq.heappop(q)
  if d!=dist[h]:continue
  if eligible(h):expanded.append(h)
  for v,e in adj[h]:
   if not eligible(v):continue
   nd=d+costs[terrain(v)]+.8*e.get('river_intersections',0)
   if nd<=32 and nd<dist.get(v,math.inf):dist[v]=nd;heapq.heappush(q,(nd,v))
 for h in sorted(expanded):
  pop=C[h].get('population') or O
  change(h,O,'claim',pop,'Connected northern Orc influence in Grey Mountains and adjoining foothills/tundra; shared population association retained where present; no separate dragon realm','The Peoples of Middle-earth, X, Of Dwarves and Men')
 # Close only genuinely enclosed unassigned land components. Never fill water,
 # disputed claims, external frontier openings or distinct population groups.
 rem={h for h,r in C.items() if r['faction'] is None and r['status']!='disputed'};holes=[];skipped=[]
 while rem:
  h=min(rem);rem.remove(h);part=[h];boundary=set();exterior=False
  for u in part:
   for v in geom[u]:
    if v in rem:rem.remove(v);part.append(v)
    elif v not in C:exterior=True
    elif C[v]['faction'] is not None and C[v]['status']!='disputed':boundary.add(C[v]['faction'])
    elif C[v]['status']=='disputed':exterior=True
  if exterior or len(boundary)!=1 or len(part)>30:continue
  f=next(iter(boundary));
  if f==M and any(h in removed for h in part):continue
  bad=[h for h in part if C[h].get('population') not in (None,f)]
  if bad or any(h in protected for h in part):skipped.append(dict(faction=f,hexes=part,reason='Distinct population or protected site'));continue
  holes.append(dict(faction=f,hexes=part))
  for h in sorted(part):change(h,f,'local_authority' if f in LOCAL else 'claim',C[h].get('population') or f,'Enclosed small land pocket within a single surrounding territory; jurisdiction proxy, not proof of permanent habitation')
 for h,v in s['hexes'].items():
  r=C[h];f=r['faction'] if r['status'] in ('claim','anchored','local_authority') else None
  if f is not None:assert f in s['factions']
  v.update(owner=f,controller=f,basis='local authority proxy' if r['status']=='local_authority' else 'geographical_claims_trial' if f else 'geographical_frontier_trial',population_status=r['status'],population_group=r.get('population'))
 c['classification']='PROVISIONAL SA1693 POLITICAL AND POPULATION GEOGRAPHY v0.17';c['method']+=' v0.17 Ash Mountains northern foot, connected Grey Mountains Orc reach, enclosed gap repairs.'
 c['summary']['status']=dict(collections.Counter(r['status'] for r in C.values()));c['summary']['claims']=dict(collections.Counter(r['faction'] for r in C.values() if r['faction']));c['summary']['factions']=len(c['summary']['claims'])
 c['v17_revision']=dict(mordor_removed=len(removed),orc_expanded=len(expanded),holes=holes,skipped_holes=skipped,changed_unique=len({r['hex'] for r in changes}),mordor_destinations=dict(collections.Counter(C[h]['faction'] or C[h]['status'] for h in removed)),orc_terrain=dict(collections.Counter(terrain(h) for h in expanded)))
 s['scenario_name']='Geography-based EVS opening v0.17 (experimental)';s['scenario_notes'].append('v0.17: restrict northern Mordor to the Ash Mountains, restore source-associated Entwife garden territory, expand connected northern Orc claims (including existing dragon roster), close small enclosed gaps; no extra resources, forces, routes or fiscal rights.')
 return c,s,changes

def build(board,base,rivers,geometry):
 c,s,_=previous(board,base,rivers);return revise(board,c,s,geometry)

if __name__=='__main__':
 c,s,changes=build(read('extended_board.json'),read('full_campaign_state.json'),read('map_rivers.json'),read('extended_geometry.json'));write('territorial_claims.json',c);write('geography_campaign_state.json',s)
 with open('territory_changes_v17.csv','w',newline='',encoding='utf-8-sig') as f:
  w=csv.DictWriter(f,fieldnames=list(changes[0]));w.writeheader();w.writerows(changes)
 print(json.dumps(c['v17_revision'],indent=2));print(c['summary']['status'])
