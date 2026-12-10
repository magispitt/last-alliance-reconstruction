"""EVS v24: owner-approved Mannish consolidation and northern frontier audit.
Run once on pristine v23; range boundaries are scenario proxies, not canonical surveys.
"""
from pathlib import Path
import collections as co, csv, json, math, copy
R=Path(__file__).resolve().parent
read=lambda n:json.loads((R/n).read_text(encoding='utf-8'))
def write(n,v): (R/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
D='Longbeard Dwarves'; E='Native Eriador Men'; F='Forodwaith'; A='Men of Anorien and Ithilien'; W='White Mountains and Calenardhon'; N='Northmen'; CA='Independent Calenardhon communities'; S='Native Men of the Southern Westlands'; M='Men of Minhiriath and Enedwaith'
MERGE={f:S for f in (A,'Lower Anduin Men','Western coastal Men','Harondor Men',CA)}|{f:M for f in ('Dunlending ancestors','Men of Eryn Vorn')}
remap=lambda f:MERGE.get(f,f)
def run():
 s=read('geography_campaign_state.json');c=read('territorial_claims.json');b=read('extended_board.json');g=read('extended_geometry.json');econ=read('economic_view.json');assert c['classification'].endswith('v0.23') and s['phase']=='closed';C=c['cells'];old=copy.deepcopy(C);orig=copy.deepcopy(s['factions']);H={h['id']:h for h in b['hexes']};T=lambda h:c['terrain_overrides'].get(h,H[h]['terrain_candidate']);adj=co.defaultdict(list)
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
 def components(f):return parts(h for h,r in C.items() if r['faction']==f and r['status']!='disputed')
 protected={v['home'] for v in s['armies'].values()}|{v['hex'] for v in s['depots'].values()}|{v['hex'] for v in s['fortresses'].values()}|set(s['campaign_objectives'].values())|{h for h,r in C.items() if r['status']=='anchored'}
 log=[]
 def setclaim(h,f,why,uncertain=False):
  assert C[h]['status']!='disputed' and h not in protected
  prev=C[h]['faction'];C[h].update(faction=f,revision_reason=why,status='claim');C[h].pop('geographic_identity',None)
  if uncertain:C[h]['range_uncertainty']='Provisional highland or frontier range; no settlement or exclusive historical sovereignty asserted'
  if h in s['hexes']:s['hexes'][h].update(owner=f,controller=f,basis='v0.24 provisional regional affiliation',population_status='claim')
  log.append([h,prev,f,why])
 # All tiny detached Anorien components are unanchored along the north side of Mordor.
 # Do not expand Mordor beyond the mountain rim to fill a gap.
 ai=components(A);assert [len(q) for q in ai]==[148,2,2,1,1]
 for q in ai[1:]:
  assert not set(q)&protected
  assert any(C[z]['faction']==N for h in q for z in adj[h]);
  for h in q:setclaim(h,N,'Remove unsupported detached Anorien claim north of Mordor; preserve original resident association')
 # Two hostile White Mountains cells between neutral Anorien and Calenardhon.
 enclaves=[]
 for q in components(W):
  if len(q)==2 and not set(q)&protected and any(C[z]['faction']==A for h in q for z in adj[h]):
   for h in q:setclaim(h,A,'Remove unanchored White Mountains enclave between southern neutral communities')
   enclaves.extend(q)
 assert len(enclaves)==2
 # Audit mapped mountain groups; contiguous mapped mountain groups bordering
 # existing Longbeard highlands are provisional mountain ranges. Leave isolated
 # western hills/peaks (Eriador, Eregion) unless connected to the ridge. No
 # unsupported terrain edits or claim that every peak is inhabited.
 mountain_audit=[]
 for f in (E,'Eregion',CA):
  candidates={h for h,r in C.items() if r['faction']==f and r['status']!='disputed' and T(h)=='mountain'}
  for q in parts(candidates):
   near=any(C[z]['faction']==D and T(z)=='mountain' for h in q for z in adj[h]);
   # The Calenardhon group is primarily the detached southern foothill/Fangorn
   # sector; retain it unless at least 3 direct mapped ridge contacts support it.
   contacts=sum(C[z]['faction']==D and T(z)=='mountain' for h in q for z in adj[h]);
   chosen=near and (f!=CA or contacts>=3) and not set(q)&protected
   mountain_audit.append({'faction':f,'hexes':len(q),'centroid':[round(sum(H[h][k] for h in q)/len(q),1) for k in ('x_px','y_px')],'longbeard_mountain_contacts':contacts,'decision':'reaffiliate as uncertain Longbeard range' if chosen else 'retain; isolated/foothill or insufficient connection'})
   if chosen:
    for h in q:setclaim(h,D,'Mapped highland component contiguous to Longbeard mountain range; source population retained',True)
 # Northern frontier: manually chosen, reviewable approximate trace anchored
 # south of Forochel coast, near transition to cold terrain and north flank
 # of mapped Angmar highlands. No change to mapped terrain itself.
 trace=[(330,165),(385,155),(440,150),(490,146),(540,149),(580,157),(620,165),(660,178),(700,190),(740,210),(770,222)]
 def line(x):
  for (a,y),(z,v) in zip(trace,trace[1:]):
   if a<=x<=z:return y+(v-y)*(x-a)/(z-a)
  return None
 front=[]
 for h,r in sorted(C.items()):
  if r['faction'] not in (E,F) or r['status']=='disputed' or h in protected:continue
  x,y=H[h]['x_px'],H[h]['y_px'];cut=line(x)
  if cut is None or not 130<=y<=235 or T(h) not in ('open','forest','wetland','hills'):continue
  f=F if y<cut else E
  if f!=r['faction']:setclaim(h,f,'Provisional Eriador–Forodwaith frontier following southern cold-zone transition and Angmar foothills',True);front.append(h)
 # Consolidate neutral southern regional proxies without forcing neutrality to end.
 # Harondor remains a named neutral regional command inside the common umbrella.
 # Preserve shared Calenardhon geographic label, showing Good/Neutral separately
 # in political control rather than implying one allegiance for all inhabitants.
 new={};sides={}
 for f,v in orig.items():
  target=remap(f)
  if target not in new:new[target]={'cash':0,'income':0,'transit':[],'supply':[],'enemies':[]};sides[target]=s['faction_sides'][f]
  assert sides[target]==s['faction_sides'][f]
  w=new[target];w['cash']+=v['cash'];w['income']+=v['income']
  for k in ('transit','supply','enemies'):w[k].extend(remap(x) for x in v[k])
  for k,x in v.items():
   if k not in ('cash','income','transit','supply','enemies','local_authority'):assert k not in w or w[k]==x;w[k]=x
  if target==f and v.get('local_authority'):w['local_authority']=True
 for f,v in new.items():
  for k in ('transit','supply','enemies'):v[k]=sorted(set(v[k])-{f});assert set(v[k])<=set(new)
  assert not (set(v['enemies']) & (set(v['supply'])|set(v['transit'])))
 s['factions']=new;s['faction_sides']=sides
 for h,r in C.items():
  before=r['faction'];
  for k in ('faction','alternate'):
   if k in r:r[k]=remap(r[k])
  if before in MERGE:
   # Preserve the regional provenance separately from political faction.
   r['v24_regional_command']=before
   r.pop('geographic_identity',None)
 for h,v in s['hexes'].items():
  for k in ('owner','controller'):v[k]=remap(v[k])
 for a in s['armies'].values():a['faction']=remap(a['faction'])
 for k in ('depots','fortresses'):
  for a in s[k].values():a['owner']=remap(a['owner'])
 for a in s['reserve_rosters'].values():a['faction']=remap(a['faction'])
 for e in s['edges'].values():
  if 'blocked_for' in e:e['blocked_for']=sorted(set(remap(x) for x in e['blocked_for']))
 seeds=co.defaultdict(list)
 for f,vs in c['seeds'].items():seeds[remap(f)].extend(vs)
 c['seeds']=dict(seeds);c['geographic_identity']={k:v for k,v in c['geographic_identity'].items() if k not in MERGE};c['classification']='PROVISIONAL SA1693 POLITICAL AND PHYSICAL GEOGRAPHY v0.24';c['method']+=' v0.24 mountain range audit, provisional northern boundary, and Mannish political consolidation.'
 c['summary']['status']=dict(co.Counter(r['status'] for r in C.values()));c['summary']['claims']=dict(co.Counter(r['faction'] for r in C.values()));c['summary']['factions']=len(c['summary']['claims'])
 s['geography_revision']='v0.24';s['scenario_name']='Geography-based EVS opening v0.24 (experimental)';s['scenario_notes'].append('v0.24: southern neutral umbrella and hostile Minhiriath/Enedwaith faction; regional armies and resources retained. Dorwinion remains neutral. Provisional cold-zone frontier and mountain range affiliations. No new population or resource estimates.')
 orders=read('opening_orders_v23.json')
 for o in orders:o['args']['faction']=s['depots'][o['args']['depot']]['owner']
 write('opening_orders_v24.json',orders)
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
  econ[name+'_v24']={k:dict(zip(('tax','pop','grain'),[round(x,2) for x in v])) for k,v in sorted(data.items())}
  with (R/f'economic_review/{name}_economy_v24.csv').open('w',encoding='utf-8',newline='') as f:
   w=csv.writer(f);w.writerow([name,'fiscal_potential','resident_proxy','grain_proxy']);w.writerows([k]+[round(x,4) for x in v] for k,v in sorted(data.items()))
 econ['live_v24']={f:{'income':v['income'],'cash':v['cash'],'models':sum(sum(a['units'].values()) for a in s['armies'].values() if a['faction']==f),'annual_upkeep':360*sum(sum(n*(s['rates'][p] or 0) for p,n in a['units'].items())+a.get('engine_food',0) for a in s['armies'].values() if a['faction']==f)} for f,v in new.items()}
 logged={row[0] for row in log}
 for h,r in sorted(C.items()):
  if old[h]['faction']!=r['faction'] and h not in logged:log.append([h,old[h]['faction'],r['faction'],'Political faction merger; original source population and regional army commands retained'])
 summary={'actors_before':len(orig),'actors_after':len(new),'mergers':MERGE,'alignments':sides,'changed_primary_claims':sum(old[h]['faction']!=r['faction'] for h,r in C.items()),'anorien_enclave_hexes':sum(map(len,ai[1:])),'white_mountain_enclave_hexes':len(enclaves),'mountain_audit':mountain_audit,'frontier_trace_display_px':trace,'frontier_changed_hexes':len(front),'frontier_transfers':dict(co.Counter(old[h]['faction']+' → '+C[h]['faction'] for h in front)),'disputes':sum(r['status']=='disputed' for r in C.values()),'land_affiliations':len(C),'playable_land':len(s['hexes']),'components':{f:[len(q) for q in components(f)] for f in (D,E,F,M,S,'Dorwinion')},'consolidated_ledgers':{f:econ['live_v24'][f] for f in (M,S)}}
 c['v24_revision']=summary
 write('territorial_claims.json',c);write('geography_campaign_state.json',s);write('economic_view.json',econ);write('v24_geography_summary.json',summary)
 with (R/'geography_changes_v24.csv').open('w',encoding='utf-8',newline='') as f:
  w=csv.writer(f);w.writerow(['hex','before','after','reason']);w.writerows([h,a,C[h]['faction'],reason] for h,a,z,reason in log)
 print(json.dumps(summary,indent=2))
if __name__=='__main__':run()
