"""Verify faction migration, all original assets and opening supply policies."""
from pathlib import Path
import sys,json,math,collections as co
import campaign_session as session
R=Path(__file__).resolve().parent;B=Path(sys.argv[1]);read=lambda root,n:json.loads((root/n).read_text(encoding='utf-8'))
s=read(R,'geography_campaign_state.json');old=read(B,'geography_campaign_state.json');c=read(R,'territorial_claims.json');oc=read(B,'territorial_claims.json');C=c['cells'];O=oc['cells'];z=read(R,'v24_geography_summary.json');m=z['mergers'];factions=set(s['factions']);assert len(factions)==24
assert set(C)==set(O) and len(C)==25944 and len(s['hexes'])==23528 and set(s['hexes'])==set(old['hexes'])
assert s['edges']==old['edges'] and s['review_links']==old['review_links'] and c['terrain_overrides']==oc['terrain_overrides']
assert all(read(R,n)==read(B,n) for n in ('extended_board.json','extended_geometry.json','map_rivers.json','v21_river_review.json','evs_catalog_runtime.json'))
assert all(C[h].get(k)==O[h].get(k) for h in C for k in ('population','population_basis','population_source'))
assert {h for h,r in C.items() if r['status']=='disputed'}=={h for h,r in O.items() if r['status']=='disputed'} and z['disputes']==491
for h,r in C.items():
 assert r['faction'] in factions and (not r.get('alternate') or r['alternate'] in factions)
 if r['status']=='disputed':assert r['faction']==m.get(O[h]['faction'],O[h]['faction']) and r['alternate']==m.get(O[h]['alternate'],O[h]['alternate']) and r['faction']!=r['alternate']
 if h in s['hexes'] and r['status']!='disputed':assert s['hexes'][h]['owner']==r['faction'] and s['hexes'][h]['controller']==r['faction']
for f,v in s['factions'].items():
 for k in ('supply','transit','enemies'):assert set(v[k])<=factions-{f} and len(v[k])==len(set(v[k]))
 assert not set(v['enemies']) & (set(v['supply'])|set(v['transit']))
for k in ('cash','income'):assert sum(f[k] for f in s['factions'].values())==sum(f[k] for f in old['factions'].values())
for k,a in s['armies'].items():
 prev=old['armies'][k]; assert {k:v for k,v in a.items() if k not in ('faction','home','hex')}=={k:v for k,v in prev.items() if k not in ('faction','home','hex')}
 assert a['faction']==m.get(prev['faction'],prev['faction'])
 assert (a['home'],a['hex'])==(prev['home'],prev['hex'])
 assert s['hexes'][a['home']]['controller']==a['faction']
for k,d in s['depots'].items():
 p=old['depots'][k];assert {k:v for k,v in d.items() if k not in ('owner','hex')}=={k:v for k,v in p.items() if k not in ('owner','hex')};assert d['hex']==p['hex'];assert s['hexes'][d['hex']]['controller']==d['owner']
for k,v in s['fortresses'].items():assert v==dict(old['fortresses'][k],owner=m.get(old['fortresses'][k]['owner'],old['fortresses'][k]['owner']))
assert s['rates']==old['rates'] and s['reserve_rosters']==old['reserve_rosters'] and s['campaign_objectives']==old['campaign_objectives'] and C[s['campaign_objectives']['Gundabad']]['faction']=='Longbeard Dwarves'
assert z['components']['Longbeard Dwarves']==[529,73,13] and z['components']['Native Eriador Men']==[2091] and z['components']['Dorwinion']==[453]
assert z['anorien_enclave_hexes']==6 and z['white_mountain_enclave_hexes']==2 and z['frontier_changed_hexes']==108
assert s['faction_sides']['Dorwinion']=='Neutral' and s['faction_sides']['Native Men of the Southern Westlands']=='Neutral' and s['faction_sides']['Men of Minhiriath and Enedwaith']=='Evil'
assert all(s['factions'][f]==old['factions'][f] for f in ('Dorwinion','Forodwaith','Druedain'))
e=read(R,'economic_view.json');oe=read(B,'economic_view.json');assert e['cells']==oe['cells'] and e['factions']==oe['factions']
for k in ('tax','pop','grain'):
 for group in ('affiliation_v24','geographic_v24'):assert math.isclose(sum(v[k] for v in e[group].values()),sum(v[k] for v in oe['affiliation_v23'].values()),abs_tol=.5)
initial=session.audit(s);assert initial==session.audit(old);session.core.validate(s)
orders=read(R,'opening_orders_v24.json');assert len(orders)==42 and all(x['args']['faction']==s['depots'][x['args']['depot']]['owner'] for x in orders)
result=session.step(s,orders+[dict(action='muster',args=dict(k=k)) for k in s['armies']]);assert sum(a['status']=='active' for a in result['armies'].values())==80 and all(a['consumed']==a['required'] for a in result['armies'].values()) and session.audit(result)==initial
print('PASS v24: 24 political actors; all 491 disputes retained, 80 ordinary columns mobilised and fully provisioned; source population, all original models, reserve rosters, depot stocks/capacity, treasury/income, routes and objectives conserved; all army and depot locations unchanged; merged faction references checked.')
