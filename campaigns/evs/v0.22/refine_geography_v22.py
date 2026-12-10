"""Owner-approved v22 regional consolidation. Run once on pristine v21.
Affiliation proxies are not a census, surveyed borders, or automatic tax rights.
"""
from pathlib import Path
import collections as co, csv, json, math
ROOT=Path(__file__).resolve().parent
read=lambda n:json.loads((ROOT/n).read_text(encoding='utf-8'))
def write(n,d): (ROOT/n).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
N='Northmen'; R='Independent Rhovanion Men'; F='Forodwaith'; E='Native Eriador Men'; B='Bruinen valley local inhabitants'; D='Northern Longbeards'; K='Khazad-dum'; I='Iron Hills'; O='Northern mountain Orcs'; J='Iron Hills Orcs'; RH='Rhun'; W='White Mountains and Calenardhon'; DU='Dunlending ancestors'; CA='Independent Calenardhon communities'; G='Greenwood'; LOCAL={'Northern mountain communities','Iron Hills communities','Independent mountain communities'}
IDENTITY={R:N,B:E,D:'Longbeard Dwarves',K:'Longbeard Dwarves',I:'Longbeard Dwarves',O:'Northern Orcs',J:'Northern Orcs',W:'Men of the White Mountains',DU:'Men of Enedwaith and Dunland','Calenardhon allies':'Men of Calenardhon',CA:'Men of Calenardhon'}
def run():
 b=read('extended_board.json');g=read('extended_geometry.json');c=read('territorial_claims.json');s=read('geography_campaign_state.json');econ=read('economic_view.json');assert c['classification'].endswith('v0.21');C=c['cells'];old={h:r.copy() for h,r in C.items()};H={x['id']:x for x in b['hexes']};sc=b['summary']['scale'];off=b['summary']['display_offset'];P={x['id']:(x['x']*sc[0]+off[0],x['y']*sc[1]+off[1]) for x in g['hexes']};T=lambda h:c['terrain_overrides'].get(h,H[h]['terrain_candidate']);adj=co.defaultdict(list)
 for a,z in g['geometric_contacts']:
  if a in C and z in C:adj[a].append(z);adj[z].append(a)
 protected={v['home'] for v in s['armies'].values()}|{v['hex'] for v in s['depots'].values()}|{v['hex'] for v in s['fortresses'].values()}|set(s['campaign_objectives'].values())|{h for h,r in C.items() if r['status']=='anchored'};log=[]; reasons=co.Counter()
 def allowed(h):return h not in protected and C[h]['status']!='disputed'
 def affiliate(h,f,why):
  assert allowed(h) and f in s['factions'];r=C[h];previous=r['faction']
  if previous==f:return
  log.append([h,'affiliation',previous,f,why]);reasons[why]+=1;r.update(faction=f,status='local_authority' if s['factions'][f].get('local_authority') else 'claim',revision_reason=why)
  if h in s['hexes']:s['hexes'][h].update(owner=f,controller=f,population_status=r['status'],basis='v0.22 provisional geographic affiliation')
 def parts(ks):
  rem=set(ks);out=[]
  while rem:
   h=min(rem);rem.remove(h);q=[h]
   for a in q:
    for z in adj[a]:
     if z in rem:rem.remove(z);q.append(z)
   out.append(q)
  return sorted(out,key=lambda a:(-len(a),min(a)))
 def neighbor_choice(h,choices,baseline=None):
  base=C if baseline is None else baseline;votes=co.Counter(base[z]['faction'] for z in adj[h] if base[z]['status']!='disputed' and base[z]['faction'] in choices)
  return min(choices,key=lambda f:(-votes[f],min((math.dist(P[h],p) for p in anchors.get(f,[])),default=1e9),f))
 # Rhovanion: retain the main independent plainland actor; remove detached fallback
 # strips and islands by nearest actual neighboring regional affiliation, not new census.
 rparts=parts(h for h,r in old.items() if r['faction']==R and r['status']!='disputed');anchors={f:[P[h] for h,r in old.items() if r['faction']==f and r['status']!='disputed'] for f in (N,RH,'Dorwinion','Central Anduin frontier Men','Men of Anorien and Ithilien')}
 for q in rparts[1:]:
  for h in sorted(q):
   if allowed(h):affiliate(h,neighbor_choice(h,set(anchors),old),'Detached Rhovanion fallback pocket assigned to adjacent established regional people')
 # Trim narrow eastern tips on main region; use adjacency and only frontier-facing
 # cells. Two simultaneous passes, not a hard coordinate boundary.
 for _ in range(3):
  changes=[]
  for h in sorted(rparts[0]):
   if not allowed(h) or C[h]['faction']!=R:continue
   votes=co.Counter(C[z]['faction'] for z in adj[h] if C[z]['status']!='disputed')
   if votes[R]<=2 and votes[RH]>=2 and P[h][0]>1200:changes.append(h)
  for h in changes:affiliate(h,RH,'Narrow eastern frontier tip returned to adjacent Rhun')
 # Northern mountains: geographically separate high ridges, cold open ranges,
 # inhabited lowlands, and existing Orc refuges. Anchors are existing registered
 # sites; radii and slope partition are explicit gameplay assumptions.
 dwarf_anchors={D:[(797,208),(930,190),(1006,190)],I:[(1207,259),(1103,273)],K:[(748,543)]};orc_anchors={O:[(1006,171)],J:[(1095,176),(1304,185)]}
 def dist(h,ps):return min(math.dist(P[h],p) for p in ps)
 def mountain_choice(h):
  x,y=P[h]
  # Hithaeglir: separate northern and southern Longbeard administrative commands;
  # no specific unrecorded mine or stronghold asserted along the connecting ridge.
  if x<875 and 200<=y<=565:return D if y<365 else K
  if x<875:return D
  if x>=1160 and y>=205:return I
  if x>=1080 and y>=235:return I
  d=min(dwarf_anchors,key=lambda f:(dist(h,dwarf_anchors[f]),f));o=min(orc_anchors,key=lambda f:(dist(h,orc_anchors[f]),f))
  # South-facing Grey Mountains and the vicinity of Gundabad favor the pre-war
  # Dwarves. Orc range is preserved around existing northern refuge anchors.
  if y>=190 or dist(h,dwarf_anchors[D])<35:return d
  return o if dist(h,orc_anchors[o])<dist(h,dwarf_anchors[d])+12 else d
 for h,r in sorted(old.items()):
  if not allowed(h):continue
  x,y=P[h];t=T(h);f=r['faction']
  if f in LOCAL:
   if y<100 or t=='tundra':new=F
   elif t=='mountain':new=mountain_choice(h)
   elif t=='hills' and min(dist(h,ps) for ps in dwarf_anchors.values())<45:new=mountain_choice(h)
   elif y<192 and min(dist(h,ps) for ps in orc_anchors.values())<55:new=min(orc_anchors,key=lambda f:(dist(h,orc_anchors[f]),f))
   else:new=neighbor_choice(h,{N,RH,F},old) if t!='desolation' else min(orc_anchors,key=lambda f:(dist(h,orc_anchors[f]),f))
   affiliate(h,new,'Generic northern mountain authority consolidated by terrain, existing holds and regional ranges')
  elif f==N and t=='mountain' and y<565:
   affiliate(h,mountain_choice(h),'High mountain ridge assigned to regional mountain people rather than human lowland authority')
 # Remove tiny isolated pieces of the affected geographic identities only where
 # neighbors agree; keep protected sites and actual Dwarf/Orc enclave geography.
 def ident(h):return C[h].get('geographic_identity') or IDENTITY.get(C[h]['faction'],C[h]['faction'])
 for f in (N,RH,F):
  ps=parts(h for h,r in C.items() if ident(h)==f and r['status']!='disputed')
  for q in ps:
   if len(q)>8 or any(not allowed(h) for h in q) or not any(old[h]['faction'] in LOCAL|{R,N} and old[h]['faction']!=C[h]['faction'] for h in q):continue
   vs=co.Counter(C[z]['faction'] for h in q for z in adj[h] if z not in q and C[z]['status']!='disputed' and C[z]['faction'] in {N,R,RH,F})
   if vs:
    new=min(vs,key=lambda f:(-vs[f],f))
    for h in q:affiliate(h,new,'Small disconnected new lowland pocket consolidated with surrounding regional affiliation')
 # Generic placeholders had no resources, no armies and no disputed claims.
 for f in sorted(LOCAL):
  assert not any(r['faction']==f or r.get('alternate')==f for r in C.values());assert s['factions'][f]['cash']==s['factions'][f]['income']==0 and not any(a['faction']==f for a in s['armies'].values());assert not any(f in (v.get('owner'),v.get('faction')) for a in ('depots','fortresses','reserve_rosters') for v in s[a].values());assert not any(f in v.get(k,[]) for v in s['factions'].values() for k in ('transit','supply','enemies'));del s['factions'][f];c['seeds'].pop(f,None)
 # White Mountains actor historically covers more than one people/range. The
 # western foothill component (north of the White Mountains, west of Isen/Gap)
 # gets the western geographic identity, without changing its hostile command.
 # Plainland north of the main ridge and east of the Gap uses Calenardhon identity.
 for h,r in sorted(C.items()):
  if r['status']=='disputed':continue
  x,y=P[h];f=r['faction'];identity=IDENTITY.get(f,f)
  if f==W:
   if y<710 and x<675:identity='Men of Enedwaith and Dunland'
   elif y<725:identity='Men of Calenardhon'
  if f in (D,I,K,O,J) and T(h)=='mountain' and min(dist(h,ps) for ps in (dwarf_anchors if f in (D,I,K) else orc_anchors).values())>75:
   r['range_uncertainty']='Remote mountain range; assigned administrative proxy only, permanent population or exclusive control unknown'
  if identity!=IDENTITY.get(f,f):r['geographic_identity']=identity;log.append([h,'geographic identity',IDENTITY.get(f,f),identity,'Regional kin identity; existing military and fiscal authority retained'])
 c['geographic_identity']=IDENTITY;c['classification']='PROVISIONAL SA1693 POLITICAL AND PHYSICAL GEOGRAPHY v0.22';c['method']+=' v0.22 geographical identities separated from commands, generic northern placeholders consolidated and narrow fallback pockets repaired.';c['summary']['status']=dict(co.Counter(r['status'] for r in C.values()));c['summary']['claims']=dict(co.Counter(r['faction'] for r in C.values()));c['summary']['factions']=len(c['summary']['claims'])
 s['geography_revision']='v0.22';s['scenario_name']='Geography-based EVS opening v0.22 (experimental)';s['scenario_notes'].append('v0.22 geographic peoples consolidated; political and military commands conserved, remote mountain administrative affiliations provisional; no changed terrain or routes.')
 # Geographic identity and political allocation reported separately. Do not adopt income.
 agg=co.defaultdict(lambda:[0.,0.,0.]);prior=co.defaultdict(lambda:[0.,0.,0.]);geo=co.defaultdict(lambda:[0.,0.,0.]);umbar=set(c['v20_water']);retired=set(c['v21_water'])
 def key(h,claims):return 'Northern seam water — source allocation review' if h in retired else 'Umbar water — source allocation review' if h in umbar else 'Outside classified land' if h not in claims else 'Disputed frontier' if claims[h]['status']=='disputed' else claims[h]['faction']
 with (ROOT/'economic_review/hex_economy.csv').open(encoding='utf-8-sig') as f:
  for r in csv.DictReader(f):
   if r['mode']!='weighted':continue
   h=r['hex'];v=[float(r[k]) for k in ('quantified_tax','quantified_pop','quantified_grain')];a=key(h,C);z=ident(h) if h in C and C[h]['status']!='disputed' else a
   for k,tally in ((a,agg),(key(h,old),prior),(z,geo)):
    for i,x in enumerate(v):tally[k][i]+=x
 for i in range(3):assert math.isclose(sum(v[i] for v in agg.values()),sum(v[i] for v in prior.values()),abs_tol=.001) and math.isclose(sum(v[i] for v in geo.values()),sum(v[i] for v in prior.values()),abs_tol=.001)
 with (ROOT/'economic_review/affiliation_economy_v22.csv').open('w',encoding='utf-8',newline='') as f:
  w=csv.writer(f);w.writerow(['affiliation','v21_fiscal_potential','v22_fiscal_potential','v21_resident_proxy','v22_resident_proxy','v21_grain_proxy','v22_grain_proxy']);
  for k in sorted(set(agg)|set(prior)):w.writerow([k]+[round(v,4) for i in range(3) for v in (prior[k][i],agg[k][i])])
 with (ROOT/'economic_review/geographic_economy_v22.csv').open('w',encoding='utf-8',newline='') as f:
  w=csv.writer(f);w.writerow(['geographic_identity','fiscal_potential','resident_proxy','grain_proxy']);w.writerows([k]+[round(v,4) for v in geo[k]] for k in sorted(geo))
 econ['affiliation_v22']={k:dict(zip(('tax','pop','grain'),[round(x,2) for x in v])) for k,v in sorted(agg.items())};econ['geographic_v22']={k:dict(zip(('tax','pop','grain'),[round(x,2) for x in v])) for k,v in sorted(geo.items())}
 def component_summary(claims,identity,override=False):
  groups=co.defaultdict(list)
  for h,r in claims.items():
   if r['status']!='disputed':groups[(r.get('geographic_identity') if override else None) or identity.get(r['faction'],r['faction'])].append(h)
  return {f:dict(hexes=len(ks),components=len(ps),largest=len(ps[0]),small_components=sum(len(q)<=8 for q in ps)) for f,ks in sorted(groups.items()) for ps in [parts(ks)]}
 summary=dict(land_affiliations=len(C),actors=len(s['factions']),disputes=sum(r['status']=='disputed' for r in C.values()),changed_affiliations=sum(old[h]['faction']!=r['faction'] for h,r in C.items()),geographic_identity_overrides=sum('geographic_identity' in r for r in C.values()),uncertain_mountain_hexes=sum('range_uncertainty' in r for r in C.values()),reasons=dict(reasons),before=component_summary(old,{'Calenardhon allies':'Men of Calenardhon',CA:'Men of Calenardhon'}),after=component_summary(C,IDENTITY,True),northmen_high_mountain_before=sum(r['faction']==N and T(h)=='mountain' for h,r in old.items()),northmen_high_mountain_after=sum(r['faction']==N and T(h)=='mountain' for h,r in C.items()),rhovanion_components_before=[len(q) for q in rparts],rhovanion_components_after=[len(q) for q in parts(h for h,r in C.items() if r['faction']==R and r['status']!='disputed')]);c['v22_revision']=summary
 write('territorial_claims.json',c);write('geography_campaign_state.json',s);write('economic_view.json',econ);write('v22_geography_summary.json',summary)
 with (ROOT/'geography_changes_v22.csv').open('w',encoding='utf-8',newline='') as f:w=csv.writer(f);w.writerow(['hex','layer','before','after','reason']);w.writerows(log)
 print(json.dumps({k:v for k,v in summary.items() if k not in ('before','after')},indent=2))
if __name__=='__main__':run()
