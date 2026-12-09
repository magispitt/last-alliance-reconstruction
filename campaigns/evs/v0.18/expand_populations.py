"""SA1693 population and local authority overlay. No demographic quantities inferred.
Rebuild from v0.15 source generator, keeping its geometry, fiscal ledger and assets.
"""
import collections, heapq, math, csv, json
from refine_frontiers import build as previous, read, write
from generate_claims import weights

# Evidence and interpolation are separate: these are bounded scenario decisions.
REALMS={'Lindon':('Lindon west of the Ered Luin; connected coastal/woodland hinterland', 'https://tolkiengateway.net/wiki/Lindon',14),
'Eregion':('Eregion near Khazad-dum; connected foothills and woodland, not future Imladris','https://tolkiengateway.net/wiki/Eregion',10),
'Lorinand':('Silvan realm of Lorinand; woodland beside the Anduin/Celebrant','https://tolkiengateway.net/wiki/Galadhrim',8),
'Khazad-dum':('Durin’s Folk in central Misty Mountain halls; mountain influence not surface settlement','https://tolkiengateway.net/wiki/Moria',8),
'Blue Mountains Dwarves':('Surviving Blue Mountain communities after migration to Khazad-dum','https://tolkiengateway.net/wiki/Durin%27s_Folk',5),
'Native Eriador Men':('Scattered Middle Men near Evendim, North Downs and Weather Hills; local communities, not Arnor','https://tolkiengateway.net/wiki/Middle_Men',16),
'Northmen':('Scattered villages between Grey Mountains and Greenwood and upper Anduin; Dwarf alliance','https://tolkiengateway.net/wiki/Alliance_of_Dwarves_and_Men',14),
'Dunlending ancestors':('Pre-Numenorean forest dwellers of Enedwaith; not a later unified Dunland','https://tolkiengateway.net/wiki/Dunlendings',9),
'Men of Eryn Vorn':('Pre-Numenorean shoreland woodland communities; faction split is scenario assumption','https://tolkiengateway.net/wiki/Dunlendish',8),
'White Mountains and Calenardhon':('Men of the Mountains and nearby valleys; no later Oathbreakers state','https://tolkiengateway.net/wiki/Oathbreakers',9),
'Western coastal Men':('Indigenous communities and fisherfolk in future Gondor; not later Gondorian sovereignty','https://tolkiengateway.net/wiki/Pre-N%C3%BAmen%C3%BAreans',10),
'Lower Anduin Men':('Indigenous future Gondor communities along the river; exact territorial grouping conjectural','https://tolkiengateway.net/wiki/Pre-N%C3%BAmen%C3%BAreans',9),
'Men of Anorien and Ithilien':('Native communities in future Gondor; exclude mountain core of Mordor','https://tolkiengateway.net/wiki/Pre-N%C3%BAmen%C3%BAreans',8),
'Bruinen valley local inhabitants':('Dispersed Eriador Middle Men; Bruinen grouping is a scenario proxy','https://tolkiengateway.net/wiki/Middle_Men',6),
'Mordor':('Sauron’s established realm; only adjoining mapped interior/rim sectors','https://tolkiengateway.net/wiki/Mordor',5),
'Dorwinion':('Local source population near inland sea; exact SA1693 political organisation unknown','https://tolkiengateway.net/wiki/Rh%C3%BBn',5)}
LOCAL={'Forodwaith':('Ancient northern people attested through later Lossoth; seasonal range, not kingdom','https://tolkiengateway.net/wiki/Forodwaith_%28people%29'),
'Druedain':('Drúedain of western coastal mountains and forests; source-sector range is speculative','https://tolkiengateway.net/wiki/Dr%C3%BAedain'),
'Fangorn Ents':('Ents of Fangorn; forest habitat, not ordinary human polity','https://tolkiengateway.net/wiki/Ents'),
'Entwives of the gardens and Dagorlad':('Gardens east of Anduin before destruction in Last Alliance; extent conjectural','https://tolkiengateway.net/wiki/Entwives')}
DW={'Khazad-dum','Blue Mountains Dwarves'}; ELF={'Lindon','Eregion','Lorinand'}
SHARED={'NE12':'Northern mountain peoples (Dwarves / Orcs)','NE09':'Iron Hills peoples (Dwarves / Orcs)','GO06':'Calenardhon local communities','GO07':'White Mountains local communities','KD04':'Mountain peoples (affiliation uncertain)'}

def build(board,base,rivers):
 c,s=previous(board,base,rivers); C=c['cells']; H={h['id']:h for h in board['hexes']}; adj=collections.defaultdict(list);changes=[]
 for e in board['candidate_contacts']:
  a,b=e['a'],e['b']
  if a in C and b in C:adj[a].append((b,e));adj[b].append((a,e))
 def terrain(h):return c['terrain_overrides'].get(h,H[h]['terrain_candidate'])
 def change(h,f,status,pop,why,url):
  old=C[h].copy(); C[h].update(faction=f,status=status,population=pop,population_basis=why,population_source=url)
  changes.append(dict(hex=h,old_status=old['status'],old_faction=old['faction'],new_status=status,new_faction=f,population=pop,sector=H[h].get('sector_candidate'),terrain=terrain(h),reason=why,source=url))
 # Preserve every old claim and disputed frontier. Add explicit population context.
 for h,r in C.items():
  if r['status'] in ('claim','anchored'):r.update(population=r['faction'],population_basis='existing v0.15 claim proxy; not a census')
  elif r['status']=='disputed':r.update(population='Competing local affiliations',population_basis='existing disputed frontier; no exclusive authority')
 # Bounded, connected expansions only where earlier source associates same people.
 for f,(why,url,limit) in sorted(REALMS.items()):
  def eligible(h):
   if C[h]['status']!='wilderness' or H[h].get('owner_candidate')!=f:return False
   t=terrain(h)
   if t in ('tundra','desert','desolation'):return False
   if f in DW:return t in ('mountain','hills')
   if f in ELF:return t in ('forest','open','hills','wetland')
   if f=='Mordor':return t in ('mountain','hills') # no westward lowland capture
   if f=='White Mountains and Calenardhon':return t in ('mountain','hills','forest')
   return t in ('open','forest','hills','wetland')
  d={h:0 for h,r in C.items() if r['faction']==f and r['status'] in ('claim','anchored')};q=[(0,h) for h in d];heapq.heapify(q); new=[];w=weights(f)
  while q:
   cost,h=heapq.heappop(q)
   if cost!=d[h]:continue
   if C[h]['status']=='wilderness':new.append(h)
   for v,e in adj[h]:
    if not eligible(v):continue
    nd=cost+w[terrain(v)]+e.get('river_intersections',0)*(2.3 if e['status']=='river_crossing_review' else .7)
    if nd<=limit and nd<d.get(v,math.inf):d[v]=nd;heapq.heappush(q,(nd,v))
  for h in sorted(new):change(h,f,'claim',f,why+'; bounded connected expansion of matching source sector',url)
 # Four neutral peoples already present in conditional roster catalogue. Give local
 # authority without new resources, military units or unified kingdom assertions.
 for f,(why,url) in LOCAL.items():
  eligible={h for h,r in C.items() if r['status']=='wilderness' and H[h].get('owner_candidate')==f}
  if f=='Forodwaith': sites={h for h in eligible if terrain(h) in ('tundra','open','hills','forest','wetland')}
  elif f=='Fangorn Ents':sites={h for h in eligible if terrain(h)=='forest'}
  elif f.startswith('Entwives'):sites={h for h in eligible if terrain(h) in ('open','forest','hills','wetland')}
  else:
   # Woodland and hills, plus adjacent open glens, not whole coastal plains.
   sites={h for h in eligible if terrain(h) in ('forest','hills')}; frontier=set(sites)
   for _ in range(2):
    frontier={v for h in frontier for v,e in adj[h] if v in eligible-sites and terrain(v) in ('open','forest','hills','wetland')};sites|=frontier
  for h in sorted(sites):change(h,f,'local_authority',f,why,url)
  if sites & set(s['hexes']):s['factions'][f]=dict(cash=0,income=0,transit=[],supply=[],enemies=[],local_authority=True)
 # Do not turn evidence of habitation into an arbitrary border or assert empty land.
 for h,r in sorted(C.items()):
  if r['status']!='wilderness':continue
  p=H[h].get('owner_candidate'); sec=H[h].get('sector_candidate');t=terrain(h)
  if p=='Rhun' and (t=='tundra' or h in c['cold_frontier'] or H[h]['y_px']<245):
   change(h,None,'population_unknown',None,'Northern/eastern climate frontier; Rhun source proxy does not establish Easterling settlement here','https://tolkiengateway.net/wiki/Rh%C3%BBn')
  elif p in REALMS or p in LOCAL or p=='Rhun':
   why,url= (REALMS[p][:2] if p in REALMS else LOCAL[p] if p in LOCAL else ('Eastern peoples broadly attested; no exact SA1693 borders','https://tolkiengateway.net/wiki/Rh%C3%BBn'))
   change(h,None,'population_associated',p,why+'; source association only, no exclusive territorial authority',url)
  elif sec in SHARED:
   change(h,None,'population_associated',SHARED[sec],'Existing shared source sector; no defensible division of local authority',None)
  else:change(h,None,'population_unknown',None,'No defensible specific population assignment in source; not evidence of uninhabited land',None)
 for h,v in s['hexes'].items():
  r=C[h];f=r['faction'] if r['status'] in ('claim','anchored','local_authority') else None
  if f is not None: assert f in s['factions']
  v['owner']=v['controller']=f;v['basis']='local authority proxy' if r['status']=='local_authority' else 'geographical_claims_trial' if f else 'geographical_frontier_trial'
  v['population_status']=r['status'];v['population_group']=r.get('population')
 c['classification']='PROVISIONAL SA1693 POLITICAL AND POPULATION GEOGRAPHY v0.16';c['method']+=' v0.16 bounded source-supported expansion, local authorities and population associations.'
 c['summary']['status']=dict(collections.Counter(r['status'] for r in C.values()));c['summary']['claims']=dict(collections.Counter(r['faction'] for r in C.values() if r['faction']));c['summary']['factions']=len(c['summary']['claims']);c['population_revision_counts']={f:dict(collections.Counter(r['new_status'] for r in changes if r['population']==f)) for f in sorted({r['population'] for r in changes if r['population']})}
 s['scenario_name']='Geography-based EVS opening v0.16 (experimental)';s['scenario_notes'].append('v0.16: local neutral authorities and source-supported inhabited ranges; unaligned/unknown land remains under old unassigned access rule, no new tax, stocks or units. No automatic local market or new settlement.')
 return c,s,changes

if __name__=='__main__':
 c,s,changes=build(read('extended_board.json'),read('full_campaign_state.json'),read('map_rivers.json'));write('territorial_claims.json',c);write('geography_campaign_state.json',s)
 with open('territory_changes.csv','w',newline='',encoding='utf-8-sig') as f:
  w=csv.DictWriter(f,fieldnames=list(changes[0]));w.writeheader();w.writerows(changes)
 print(json.dumps(c['summary'],indent=2));print(json.dumps(c['population_revision_counts'],indent=2))
