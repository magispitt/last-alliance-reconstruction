"""EVS v23: merge playable actors and clean northern affiliations; pristine v22 only.
Administrative/geographic assignments are gameplay hypotheses, not a census.
"""
from pathlib import Path
import collections as co, csv, json, math, heapq, copy
R=Path(__file__).resolve().parent
read=lambda n:json.loads((R/n).read_text(encoding='utf-8'))
def write(n,v): (R/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
D='Longbeard Dwarves'; O='Northern Orcs'; N='Northmen'; E='Native Eriador Men'; RH='Rhun'; F='Forodwaith'; CA='Independent Calenardhon communities'; A='Men of Anorien and Ithilien'; CEN='Central Anduin frontier Men'
M={'Khazad-dum':D,'Northern Longbeards':D,'Iron Hills':D,'Northern mountain Orcs':O,'Iron Hills Orcs':O,'Independent Rhovanion Men':N,'Bruinen valley local inhabitants':E}
remap=lambda f:M.get(f,f)
def run():
 s=read('geography_campaign_state.json');c=read('territorial_claims.json');b=read('extended_board.json');g=read('extended_geometry.json');econ=read('economic_view.json');assert c['classification'].endswith('v0.22') and s['phase']=='closed';C=c['cells'];old=copy.deepcopy(C);orig=copy.deepcopy(s['factions']);H={h['id']:h for h in b['hexes']};T=lambda h:c['terrain_overrides'].get(h,H[h]['terrain_candidate']);adj=co.defaultdict(list)
 for a,z in g['geometric_contacts']:
  if a in C and z in C:adj[a].append(z);adj[z].append(a)
 for h in adj:adj[h].sort()
 def parts(ks):
  rem=set(ks);out=[]
  while rem:
   q=[min(rem)];rem.remove(q[0]);
   for h in q:
    for z in adj[h]:
     if z in rem:rem.remove(z);q.append(z)
   out.append(q)
  return sorted(out,key=lambda q:(-len(q),min(q)))
 def components(f):return parts(h for h,r in C.items() if remap(r['faction'])==f and r['status']!='disputed')
 protected={v['home'] for v in s['armies'].values()}|{v['hex'] for v in s['depots'].values()}|{v['hex'] for v in s['fortresses'].values()}|set(s['campaign_objectives'].values())|{h for h,r in C.items() if r['status']=='anchored'}
 log=[]
 def setclaim(h,f,why,allow_protected=False):
  assert C[h]['status']!='disputed' and (allow_protected or h not in protected)
  prev=C[h]['faction']; C[h].update(faction=f,revision_reason=why);C[h].pop('geographic_identity',None)
  if not allow_protected:C[h]['status']='claim'
  if h in s['hexes']:s['hexes'][h].update(owner=f,controller=f,basis='v0.23 provisional regional affiliation',population_status=C[h]['status'])
  log.append([h,prev,f,why])
 def majority(q,eligible=None):
  votes=co.Counter(remap(C[z]['faction']) for h in q for z in adj[h] if z not in q and C[z]['status']!='disputed' and (eligible is None or remap(C[z]['faction']) in eligible));assert votes
  return min(votes,key=lambda f:(-votes[f],f))
 before={f:[len(q) for q in components(f)] for f in (D,O,N)}
 assert before=={D:[358,62,26,13,3,2],O:[198,9],N:[1050,361,10,5,2,1]},before
 # Eliminate small unanchored claims before merging actors. Northern hills are
 # regional proxies, not named strongholds. Prefer mountain peoples on ridges.
 for q in components(D):
  if len(q)<=3:
   # Orc neighbors preferred for northern ridge; human/elf foothill for southern isolated peaks.
   eligible={O} if any(remap(C[z]['faction'])==O for h in q for z in adj[h] if C[z]['status']!='disputed') else {N,'Greenwood'}
   f=majority(q,eligible)
   for h in q:setclaim(h,f,'Remove unsupported isolated Dwarf range; neighboring affiliation, source population retained')
 for q in components(N):
  if len(q)<=10:
   f=majority(q,{D,O,E})
   for h in q:setclaim(h,f,'Absorb unanchored Northmen enclave; resident association unchanged')
 # Move four regional Orc columns + depot to existing mapped Withered Heath
 # desolation refuge; no additional fort or route; all assets retained.
 eastern=components(O)[-1];assert len(eastern)==9
 oldhome='I2026-C161-R018';newhome='I2026-C135-R017';assert oldhome in eastern and newhome in s['hexes'] and C[newhome]['faction']=='Iron Hills Orcs' and s['hexes'][newhome]['terrain']=='desolation' and any(newhome in k.split('|') for k in s['edges'])
 moved=[]
 for k,a in s['armies'].items():
  if a['home']==oldhome:
   assert a['status']=='inactive' and a['hex']==oldhome;a['home']=a['hex']=newhome;moved.append(k)
 assert len(moved)==4 and s['depots']['home-16']['hex']==oldhome;s['depots']['home-16']['hex']=newhome
 assert oldhome not in s['campaign_objectives'].values() and not any(v['hex']==oldhome for v in s['fortresses'].values())
 for h in eastern:
  f=majority([h],{F,RH,N}) if any(remap(C[z]['faction']) in {F,RH,N} and C[z]['status']!='disputed' for z in adj[h]) else majority(eastern,{F,RH,N})
  setclaim(h,f,'Retire unsupported eastern Orc enclave after moving its assets',allow_protected=(h==oldhome))
  if h==oldhome:C[h]['status']='claim';s['hexes'][h]['population_status']='claim'
 C[newhome]['status']='anchored';s['hexes'][newhome]['population_status']='anchored';protected.discard(oldhome);protected.add(newhome)
 # Grey Mountains: connect genuine high ridge/foothill segments if short routes
 # exist without appropriating farmland, occupied Orc territory or disputed land.
 corridors=[]
 for _ in range(3):
  ps=components(D);main=set(ps[0]);candidates=[]
  for q in ps[1:]:
   if len(q)<12 or not all(H[h]['y_px']<300 for h in q):continue
   targets=set(q);queue=[];best={}
   for h in sorted(main):
    if H[h]['y_px']<300:heapq.heappush(queue,(0,0,h,()));best[h]=(0,0)
   while queue:
    cost,n,h,path=heapq.heappop(queue)
    if best[h]!=(cost,n):continue
    if h in targets:
     if path:candidates.append((cost,n,path));break
     break
    for z in adj[h]:
     if C[z]['status']=='disputed' or H[z]['y_px']>=300:continue
     f=remap(C[z]['faction']);extra=f!=D
     if extra and (z in protected or T(z) not in ('mountain','hills') or f not in (N,F)):continue
     nc=cost+(1 if T(z)=='mountain' else 2) if extra else cost;nn=n+int(extra)
     if nc>12 or nn>8 or (nc,nn)>=best.get(z,(1e9,1e9)):continue
     best[z]=(nc,nn);heapq.heappush(queue,(nc,nn,z,path+(z,) if extra else path))
  if not candidates:break
  _,_,path=min(candidates)
  for h in path:setclaim(h,D,'Connect existing Longbeard Grey Mountains range via short mapped highland corridor');C[h]['range_uncertainty']='Provisional mountain affiliation; no settlement asserted'
  corridors.extend(path)
 # The single ridge closure separates a cold northern range formerly attached
 # through the narrow neck. Its tundra geography favors Forodwaith affiliation,
 # not a new isolated Northmen polity. Preserve any underlying human population.
 for q in components(N):
  if len(q)<60 and sum(T(h)=='tundra' for h in q)>=.8*len(q) and not any(h in protected for h in q):
   for h in q:setclaim(h,F,'Cold northern range separated by ridge correction; Forodwaith geographic proxy')
 # Central Anduin is a neutral accounting placeholder. North component goes to
 # neutral Calenardhon, southern component to neutral Anorien/Ithilien (militia
 # home). Split cash and income by cell count, exact integer remainder south.
 cp=components(CEN);assert [len(q) for q in cp]==[32,13]
 central={h:(A if len(q)==32 else CA) for q in cp for h in q};assert len(central)==45
 for h,f in sorted(central.items()):setclaim(h,f,'Central Anduin local authority retired; neutral neighboring successor',allow_protected=h in protected)
 # Aggregate cash/income, preserve local army IDs and profile keys, use successor
 # allegiance (Northmen/Eriador join Good as explicit scenario choice). Old neutral
 # local commands gain same alliance access, not additional material assets.
 new={}
 for f,v in orig.items():
  if f==CEN:continue
  target=remap(f)
  if target not in new:new[target]={'cash':0,'income':0,'transit':[],'supply':[],'enemies':[]}
  w=new[target];w['cash']+=v['cash'];w['income']+=v['income']
  for k in ('transit','supply','enemies'):w[k].extend(remap(x) for x in v[k] if x!=CEN)
  for k,x in v.items():
   if k not in ('cash','income','transit','supply','enemies','local_authority'):assert k not in w or w[k]==x;w[k]=x
  if target==f and v.get('local_authority'):w['local_authority']=True
 allocations={}
 for k in ('cash','income'):
  n=orig[CEN][k]*13//45;new[CA][k]+=n;new[A][k]+=orig[CEN][k]-n;allocations[k]={CA:n,A:orig[CEN][k]-n}
 for f,v in new.items():
  for k in ('transit','supply','enemies'):v[k]=sorted(set(v[k])-{f});assert set(v[k])<=set(new)
  assert not (set(v['enemies']) & (set(v['supply'])|set(v['transit'])))
 s['factions']=new
 for h,r in C.items():
  for k in ('faction','alternate'):
   if r.get(k)==CEN:r[k]=central.get(h,A)
   elif k in r:r[k]=remap(r[k])
  # Existing geographic aliases only for unaffected factions; source population preserved.
  if r.get('geographic_identity') in M:r['geographic_identity']=remap(r['geographic_identity'])
 for h,v in s['hexes'].items():
  for k in ('owner','controller'):
   v[k]=central.get(h,A) if v[k]==CEN else remap(v[k])
 for a in s['armies'].values():a['faction']=central[a['home']] if a['faction']==CEN else remap(a['faction'])
 for k in ('depots','fortresses'):
  for a in s[k].values():a['owner']=central[a['hex']] if a['owner']==CEN else remap(a['owner'])
 for a in s['reserve_rosters'].values():assert a['faction'] not in M and a['faction']!=CEN
 for e in s['edges'].values():
  if 'blocked_for' in e:e['blocked_for']=sorted(set(remap(x) for x in e['blocked_for'] if x!=CEN))
 # Historical seeds, without dangling authority IDs. Preserve source provenance.
 seeds=co.defaultdict(list)
 for f,vs in c['seeds'].items():
  for v in vs:
   if v['hex']==oldhome and f=='Iron Hills Orcs':continue
   target=central.get(v['hex'],A) if f==CEN else remap(f);seeds[target].append(v)
 seeds[O].append({'hex':newhome,'basis':'v0.23 relocated four eastern Orc columns and depot to existing Withered Heath anchor; provisional refuge'})
 c['seeds']=dict(seeds);c['geographic_identity']={k:v for k,v in c['geographic_identity'].items() if k not in M and k!=CEN};c['classification']='PROVISIONAL SA1693 POLITICAL AND PHYSICAL GEOGRAPHY v0.23';c['method']+=' v0.23 playable faction mergers, removal of unsupported enclaves, and regional Orc relocation.'
 c['summary']['status']=dict(co.Counter(r['status'] for r in C.values()));c['summary']['claims']=dict(co.Counter(r['faction'] for r in C.values()));c['summary']['factions']=len(c['summary']['claims'])
 s['geography_revision']='v0.23';s['scenario_name']='Geography-based EVS opening v0.23 (experimental)';s['scenario_notes'].append('v0.23 political mergers; Good Northmen and Eriador include previously independent communities by provisional allegiance decision. Central Anduin neutral assets transferred; four Orc columns relocated to Withered Heath. No recensus or new resources.')
 # Default supply orders for new scenario only; old scenarios and catalog remain
 # independently usable. Army and depot IDs unchanged.
 orders=read('full_opening/opening_orders.json')
 for o in orders:
  a=o['args'];a['faction']=s['depots'][a['depot']]['owner']
 write('opening_orders_v23.json',orders)
 sides={x['faction']:x['side'] for x in read('evs_catalog_runtime.json')['wars'][0]['factions']};sides={f:sides.get(f,'Neutral') for f in new};sides[D]='Good';sides[O]='Evil';s['faction_sides']=sides
 # Reaggregate spatial fiscal sensitivity separately from conserved live ledgers.
 agg=co.defaultdict(lambda:[0.,0.,0.]);geo=co.defaultdict(lambda:[0.,0.,0.]);prior=co.defaultdict(lambda:[0.,0.,0.]);umbar=set(c['v20_water']);retired=set(c['v21_water'])
 def key(h,claims):return 'Northern seam water — source allocation review' if h in retired else 'Umbar water — source allocation review' if h in umbar else 'Outside classified land' if h not in claims else 'Disputed frontier' if claims[h]['status']=='disputed' else claims[h]['faction']
 with (R/'economic_review/hex_economy.csv').open(encoding='utf-8-sig') as f:
  for r in csv.DictReader(f):
   if r['mode']!='weighted':continue
   h=r['hex'];v=[float(r[k]) for k in ('quantified_tax','quantified_pop','quantified_grain')];a=key(h,C);z=(C[h].get('geographic_identity') or c['geographic_identity'].get(a,a)) if h in C and C[h]['status']!='disputed' else a
   for k,tally in ((a,agg),(key(h,old),prior),(z,geo)):
    for i,x in enumerate(v):tally[k][i]+=x
 for i in range(3):assert math.isclose(sum(v[i] for v in agg.values()),sum(v[i] for v in prior.values()),abs_tol=.001)
 for name,data in [('affiliation',agg),('geographic',geo)]:
  econ[name+'_v23']={k:dict(zip(('tax','pop','grain'),[round(x,2) for x in v])) for k,v in sorted(data.items())}
  with (R/f'economic_review/{name}_economy_v23.csv').open('w',encoding='utf-8',newline='') as f:
   w=csv.writer(f);w.writerow([name,'fiscal_potential','resident_proxy','grain_proxy']);w.writerows([k]+[round(x,4) for x in v] for k,v in sorted(data.items()))
 # Live ledger shown separately: not retroactively rewritten historical research.
 econ['live_v23']={f:{'income':v['income'],'cash':v['cash'],'models':sum(sum(a['units'].values()) for a in s['armies'].values() if a['faction']==f),'annual_upkeep':360*sum(sum(n*(s['rates'][p] or 0) for p,n in a['units'].items())+a.get('engine_food',0) for a in s['armies'].values() if a['faction']==f)} for f,v in new.items()}
 # Every remapped claim recorded, including disputed claimant ID migration.
 logged={row[0] for row in log}
 for h,r in sorted(C.items()):
  if old[h]['faction']!=r['faction'] and h not in logged:log.append([h,old[h]['faction'],r['faction'],'Political actor merger (same geographical people)'])
 summary={'actors_before':len(orig),'actors_after':len(new),'components_before':before,'components_after':{f:[len(q) for q in components(f)] for f in (D,O,N)},'changed_primary_claims':sum(old[h]['faction']!=r['faction'] for h,r in C.items()),'ridge_corridor_hexes':corridors,'orc_relocation':{'from':oldhome,'to':newhome,'armies':moved,'depot':'home-16'},'central_allocations':allocations,'central_hexes':dict(co.Counter(central.values())),'disputes':sum(r['status']=='disputed' for r in C.values()),'land_affiliations':len(C),'playable_land':len(s['hexes']),'mergers':M,'alignments':sides}
 c['v23_revision']=summary
 write('territorial_claims.json',c);write('geography_campaign_state.json',s);write('economic_view.json',econ);write('v23_geography_summary.json',summary)
 with (R/'geography_changes_v23.csv').open('w',encoding='utf-8',newline='') as f:w=csv.writer(f);w.writerow(['hex','before','after','reason']);w.writerows(log)
 print(json.dumps(summary,indent=2))
if __name__=='__main__':run()
