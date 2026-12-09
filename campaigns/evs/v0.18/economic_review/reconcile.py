"""EVS spatial economic sensitivity; no alteration of source budgets or rosters.
Python 3 + shapely + numpy. Original source scale is half nominal linear scale.
"""
import json,csv,math,collections,sys
from pathlib import Path
import numpy as np
from shapely.geometry import shape,Polygon
from shapely.strtree import STRtree
R=Path(__file__).resolve().parent; V=Path(sys.argv[1]) if len(sys.argv)>1 else R.parent/'evs_v17'; D=R/'source/economic-geometry'
read=lambda p:json.loads(p.read_text())
B=read(V/'extended_board.json'); C=read(V/'territorial_claims.json'); S=read(V/'geography_campaign_state.json'); G=read(V/'extended_geometry.json'); OLD=read(V/'full_campaign_state.json')['hexes']
H={h['id']:h for h in B['hexes']}; claims=C['cells']; state=S['hexes']; fns=(R/'factions.txt').read_text().splitlines(); rows=[]
for l in (R/'ledger_parts.txt').read_text().splitlines():
 s,f,a,p,g,v,t=l.split();rows.append(dict(source=s,faction=fns[int(f)],area=float(a),pop=None if p=='-' else float(p),grain=None if g=='-' else float(g),value=None if v=='-' else float(v),tax=None if t=='-' else int(t)))
assert sum(r['tax'] or 0 for r in rows)==sum(f['income'] for f in S['factions'].values())==2579356565
for f,a in S['factions'].items(): assert sum(r['tax'] or 0 for r in rows if r['faction']==f)==a['income']
# All source area intersections, including water and unclassified hexes (held apart).
# Affine linear part maps native metres to image pixels; corners relative to exact native centres.
mat=np.array(B['summary']['registration']['matrix_native_to_pixel'][:2]); inv=np.linalg.inv(mat); radius=B['summary']['registration']['hex_pitch_px']/math.sqrt(3)
vec=np.array([[math.cos(i*math.pi/3),math.sin(i*math.pi/3)] for i in range(6)])*radius@inv
ids=list(H); polygons=[Polygon(np.array(H[k]['native_xy'])+vec) for k in ids]; tree=STRtree(polygons)
source_features=read(D/'SA3429_Custom_Claim_Cells.geojson')['features']; sourceareas=collections.defaultdict(float); overlaps=collections.defaultdict(lambda:collections.defaultdict(float))
for ft in source_features:
 pr=ft['properties']; sec=pr['Maximal sector']; cid=pr['Cell ID'].replace('CELL-','C'); geo=shape(ft['geometry']); area=geo.area/1e6
 for key in (cid,sec):sourceareas[key]+=area
 for ix in tree.query(geo,predicate='intersects'):
  a=geo.intersection(polygons[ix]).area/1e6
  if a>1e-10:
   for key in (cid,sec):overlaps[key][ids[ix]]+=a
print('intersections',len(source_features),sum(len(x) for x in overlaps.values()),flush=True)
# Verify ledger part nominal area agrees with maximal sector/gap polygons, allowing source rounding.
for key in set(r['source'] for r in rows)-{'TAIL'}:
 old=sum(r['area'] for r in rows if r['source']==key); actual=sourceareas[key]*4
 assert abs(old-actual)<max(.03,actual*1e-6),(key,old,actual)
# Review overlay: preserve original terrain, offer bounded woodland-restoration candidates.
# AR07 Minhiriath and NE01 Enedwaith are later-source sectors. Only open cells with
# a mapped forest within 2 hex steps and not protected; do not invent coastlines.
adj=collections.defaultdict(list)
for a,b in G['geometric_contacts']:adj[a].append(b);adj[b].append(a)
terrain={h:C['terrain_overrides'].get(h,r.get('terrain_candidate')) for h,r in H.items()}
protected={a['home'] for a in S['armies'].values()}|{a['hex'] for a in S['depots'].values()}|{a['hex'] for a in S['fortresses'].values()}
woodland=set(overlaps['AR07'])|set(overlaps['NE01']); existing={h for h in claims if terrain[h]=='forest'}; close=set(existing)
for _ in range(2): close|={v for h in close for v in adj[h] if v in claims}
restored={h for h in woodland & close & set(claims) if terrain[h]=='open' and h not in protected and H[h].get('sector_candidate') in ('AR07','NE01')}
gardens={h for h,r in claims.items() if r.get('faction')=='Entwives of the gardens and Dagorlad' and terrain[h] in ('open','forest','hills','wetland','desolation')}
# Gardens are an economic land-use flag, not a claim of universal cultivation.
# Equal-area comparison vs relative habitat weights, within each part's known land
# overlap. Unknown/offboard portion held at area share, no inward rescaling.
WPOP={'open':1,'forest':.65,'hills':.65,'mountain':.12,'wetland':.4,'tundra':.08,'desert':.16,'desolation':.08}
WGRAIN={'open':1,'forest':.25,'hills':.45,'mountain':.025,'wetland':.35,'tundra':.01,'desert':.06,'desolation':.015}
# For woodland peoples and mountain dwellers, habitation and economic value
# cannot be treated as exclusively surface arable land. These are illustrative.
wood={'Greenwood','Lindon','Lorinand','Eregion','Men of Eryn Vorn','Dunlending ancestors','Druedain','Fangorn Ents'}
mount={'Khazad-dum','Iron Hills','Northern Longbeards','Iron Hills Orcs','Northern mountain Orcs','Blue Mountains Dwarves'}
river={h for e in B['candidate_contacts'] if e.get('river_intersections') for h in (e['a'],e['b'])}
def weights(h,f,mode):
 t=terrain[h]; p=WPOP.get(t,.1); g=WGRAIN.get(t,.1)
 if mode=='restoration' and h in restored:t='forest';p=WPOP[t];g=WGRAIN[t]
 if f in wood and t=='forest':p=1.25
 if f in mount and t in ('mountain','hills'):p=1.3
 if f=='Forodwaith' and t=='tundra':p=1.0
 if h in river: p*=1.3;g*=1.5
 if mode=='restoration' and h in gardens:g=max(g,.75)
 # economic value blended proxy, not entirely crop-derived
 return p,g,(p+g)/2
fields=['pop','grain','value','tax']; modes=['area','weighted','restoration']; results={}; partout=[]; hexout=[]; forest_losses=collections.defaultdict(lambda:collections.defaultdict(float)); habitat=collections.defaultdict(lambda:collections.Counter())
for mode in modes:
 agg=collections.defaultdict(lambda:collections.defaultdict(float)); sourceagg=collections.defaultdict(lambda:collections.defaultdict(float)); hh=collections.defaultdict(lambda:collections.defaultdict(float))
 for r in rows:
  src,f=r['source'],r['faction']; ov=overlaps.get(src,{}); denom=sourceareas.get(src,0)
  # In a shared source sector each prior part retains its demographic and fiscal share,
  # spatially intermingled for purposes of this sensitivity, not exclusively located.
  cover={h:a/denom for h,a in ov.items()} if denom else {}; total=sum(cover.values())
  assert total<1.0002,(src,total)
  if total>1:cover={h:a/total for h,a in cover.items()};total=1
  good={h:a for h,a in cover.items() if h in claims and terrain[h] in WPOP}; land=sum(good.values())
  categories=collections.defaultdict(lambda:collections.defaultdict(float))
  for field in fields:
   val=r[field]
   if val is None:continue
   wi=0 if field=='pop' else 1 if field=='grain' else 2
   ws={h:a*(1 if mode=='area' else weights(h,f,mode)[wi]) for h,a in good.items()}; wsum=sum(ws.values())
   if val:
    for h,w in ws.items():
     x=val*land*w/wsum; cc=claims[h]; own=cc.get('faction'); ctrl=state.get(h,{}).get('controller');
     # Political claim != tax access. Split compatible resident claim and external claim.
     cat='same_control' if ctrl==f else 'other_control' if ctrl else 'same_claim_nonplayable' if own==f else 'other_claim_nonplayable' if own else 'disputed' if cc['status']=='disputed' else 'unaligned'
     categories[cat][field]+=x; agg[ctrl or 'NO_PLAYABLE_CONTROLLER'][field]+=x; hh[h][field]+=x
     if r['tax'] is not None:hh[h]['quantified_'+field]+=x
     if mode=='weighted' and field=='grain' and h in restored and r['tax'] is not None:
      loss=x*(1-weights(h,f,'restoration')[1]/weights(h,f,'weighted')[1]); forest_losses[f]['grain']+=loss
      if own==f:forest_losses[f]['own_claim_grain']+=loss
     if ctrl==f:sourceagg[f]['retained_'+field]+=x
     if ctrl and ctrl!=f:sourceagg[f]['other_control_'+field]+=x
     if own==f:sourceagg[f]['same_claim_'+field]+=x
     if own:sourceagg[own]['claimed_'+field]+=x
     oldctrl=OLD.get(h,{}).get('controller')
     if oldctrl:sourceagg[oldctrl]['old_controlled_'+field]+=x
     if oldctrl==f:sourceagg[f]['old_retained_'+field]+=x
     if ctrl:sourceagg[ctrl]['controlled_'+field]+=x
     if field=='tax' and ctrl and ctrl!=f:sourceagg[ctrl]['foreign_tax_potential']+=x
   cats=[('unclassified_or_water',max(0,total-land)),('outside_or_unmapped',max(0,1-total))]
   for cat,share in cats:
    x=val*share;categories[cat][field]+=x;agg[cat][field]+=x
   sourceagg[f]['original_'+field]+=val
   sourceagg[f]['unmapped_'+field]+=val*(1-land)
   assert abs(sum(v[field] for v in categories.values())-val)<max(.0001,abs(val)*1e-10),(src,field)
  for cat,v in categories.items():partout.append(dict(mode=mode,source=src,resident_faction=f,category=cat,**{k:v[k] for k in fields}))
 for h,v in hh.items():
  hexout.append(dict(mode=mode,hex=h,terrain=terrain[h],claim=claims[h].get('faction'),controller=state.get(h,{}).get('controller'),**{k:v[k] for k in fields},**{'quantified_'+k:v['quantified_'+k] for k in fields}))
 for field in fields: assert abs(sum(v[field] for v in agg.values())-sum(r[field] or 0 for r in rows))<.02
 results[mode]={'controllers':{k:dict(v) for k,v in agg.items()},'factions':{k:dict(v) for k,v in sourceagg.items()}}
print('allocated all three cases',flush=True)
# Military food and fiscal diagnostics, no automatic population transfers or army cuts.
cat=read(V/'evs_catalog_runtime.json'); sides={f['faction']:f['side'] for f in cat['wars'][0]['factions']}; arm=collections.defaultdict(lambda:collections.Counter())
for a in S['armies'].values():
 f=a['faction'];arm[f]['models']+=sum(a['units'].values());arm[f]['engines']+=a.get('engines',0);arm[f]['daily']+=sum(n*S['rates'][p] for p,n in a['units'].items())+a.get('engine_food',0)
out=[]
for f,a in S['factions'].items():
 base=results['area']['factions'].get(f,{});w=results['weighted']['factions'].get(f,{});r=results['restoration']['factions'].get(f,{}); daily=arm[f]['daily']; need=360*daily
 row=dict(faction=f,side=sides.get(f,'Neutral'),original_tax=a['income'],original_pop=base.get('original_pop'),original_grain=base.get('original_grain'),original_value=base.get('original_value'),roster_models=arm[f]['models'],crew=arm[f]['engines']*3,daily_upkeep=daily,annual_full_upkeep=need)
 for m,x in [('area',base),('weighted',w),('restoration',r)]:
  for field in ['pop','grain','tax','value']:
   for kind in ['retained','controlled','same_claim','claimed','old_controlled','old_retained','unmapped']:row[m+'_'+kind+'_'+field]=x.get(kind+'_'+field,0)
  row[m+'_foreign_tax_potential']=x.get('foreign_tax_potential',0)
  for kind in ['retained','controlled','same_claim','claimed']:
   budget=x.get(kind+'_tax',0);pop=x.get(kind+'_pop',0);gr=x.get(kind+'_grain',0)
   row[f'{m}_{kind}_budget_days']=budget/daily if daily else None
   # source civilian requirement and physical surplus comparators (not confirmed military market)
   for frac in [.55,.8]:row[f'{m}_{kind}_grain_balance_{int(frac*100)}']=gr*frac-pop*.163477
 row['original_budget_days']=a['income']/daily if daily else None
 row['source_population_status']='quantified source proxy' if any(rr['faction']==f and rr['tax'] is not None for rr in rows) else 'UNQUANTIFIED; raw source analogues not adopted'
 row['forest_restoration_grain_loss']=forest_losses[f]['grain']; row['forest_restoration_own_claim_grain_loss']=forest_losses[f]['own_claim_grain']
 row['forest_restoration_source_tax_if_value_fully_crop_linked']=a['income']*(1-forest_losses[f]['grain']/base['original_grain']) if base.get('original_grain') and a['income'] else a['income']
 row['own_claim_full_roster_financial_fraction']=min(1,w.get('same_claim_tax',0)/need) if need else None
 for frac in (55,80):
  balance=row[f'weighted_same_claim_grain_balance_{frac}']; row[f'own_claim_domestic_food_days_{frac}']=max(0,balance)*1000/.85/daily if daily else None
  row[f'own_claim_combined_full_roster_fraction_{frac}']=min(1,w.get('same_claim_tax',0)/need,max(0,balance)*1000/.85/need) if need else None
 row['roster_plus_crews_share_source_population']=(arm[f]['models']+3*arm[f]['engines'])/base['original_pop'] if base.get('original_pop') else None
 out.append(row)
def csvwrite(name,rr):
 with (R/name).open('w',newline='',encoding='utf-8-sig') as fp:
  w=csv.DictWriter(fp,fieldnames=list(rr[0]));w.writeheader();w.writerows(rr)
csvwrite('faction_economy.csv',out);csvwrite('source_allocation.csv',partout);csvwrite('hex_economy.csv',hexout)
csvwrite('terrain_review.csv',[dict(hex=h,current_terrain=terrain[h],candidate='forest',reason='Minhiriath/Enedwaith source sector within two hex steps of mapped woodland; restoration sensitivity only') for h in sorted(restored)]+[dict(hex=h,current_terrain=terrain[h],candidate='garden land-use',reason='Entwife claim, pre-Last Alliance cultivation context; not universal cropland') for h in sorted(gardens)])
for h,r in claims.items():
 f=r.get('faction') or r['status']; habitat[f][terrain[h]]+=1
csvwrite('claimed_terrain.csv',[dict(faction_or_status=f,**{t:v[t] for t in WPOP},total=sum(v.values()),nominal_area_km2=sum(v.values())*math.sqrt(3)/2*(12*1.609344)**2) for f,v in sorted(habitat.items())])
(R/'reconciliation.json').write_text(json.dumps({'method':'Spatial redistribution sensitivity, not new production estimates or collectible tax. Tax null remains unquantified. TAIL 187 source parts aggregated and withheld geographically. Source quantities population/grain/value rounded to 0.001. Nominal source area 4x native GIS. Exact annual SP totals reconciled.', 'source_area':sum(r['area'] for r in rows),'restoration_forest_hexes':len(restored),'garden_land_use_hexes':len(gardens),'results':results,'factions':out},indent=2))
for m in modes:
 a=results[m]['controllers']; sums=collections.Counter()
 for f,r in a.items():sums[sides.get(f,f) if f in S['factions'] else f]+=r['tax']
 print(m,{k:round(v/1e6,3) for k,v in sums.items()})
for f in ['Mordor','Lindon','Greenwood','Northmen','Northern mountain Orcs','Eregion','Native Eriador Men','Harad','Khand','Rhun','White Mountains and Calenardhon','Khazad-dum']:
 r=next(r for r in out if r['faction']==f); print(f,*(round(r[k]/1e6,3) for k in ['original_tax','area_retained_tax','weighted_retained_tax','weighted_controlled_tax','restoration_controlled_tax']),r['annual_full_upkeep'])
print('forest/gardens',len(restored),len(gardens))
