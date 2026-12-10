"""Conservation, regional topology and full opening mobilisation tests."""
import collections as co,json,math,sys
from pathlib import Path
import campaign_session as session
R=Path(__file__).resolve().parent;B=Path(sys.argv[1]);read=lambda root,n:json.loads((root/n).read_text(encoding='utf-8'))
s=read(R,'geography_campaign_state.json');old=read(B,'geography_campaign_state.json');c=read(R,'territorial_claims.json');oc=read(B,'territorial_claims.json');g=read(R,'extended_geometry.json');b=read(R,'extended_board.json');econ=read(R,'economic_view.json');oe=read(B,'economic_view.json');C=c['cells'];O=oc['cells'];z=read(R,'v22_geography_summary.json');removed={'Northern mountain communities','Iron Hills communities','Independent mountain communities'}
assert len(g['hexes'])==31128 and len(C)==len(O)==25944 and set(C)==set(O) and all(r['faction'] in s['factions'] for r in C.values())
assert set(s['hexes'])==set(old['hexes']) and len(s['hexes'])==23528 and s['edges']==old['edges'] and s['review_links']==old['review_links'] and c['terrain_overrides']==oc['terrain_overrides']
assert read(R,'map_rivers.json')==read(B,'map_rivers.json') and read(R,'v21_river_review.json')==read(B,'v21_river_review.json')
assert all(C[h]==r for h,r in O.items() if r['status']=='disputed') and sum(r['status']=='disputed' for r in C.values())==491
assert all(C[h].get(k)==O[h].get(k) for h in C for k in ('population','population_source','population_basis'))
assert all(s[k]==old[k] for k in ('armies','depots','fortresses','reserve_rosters','campaign_objectives','rates'))
assert all(s['factions'][f]==v for f,v in old['factions'].items() if f not in removed) and set(old['factions'])-set(s['factions'])==removed and len(s['factions'])==35
protected={v['home'] for v in old['armies'].values()}|{v['hex'] for v in old['depots'].values()}|{v['hex'] for v in old['fortresses'].values()}|set(old['campaign_objectives'].values())|{h for h,r in O.items() if r['status']=='anchored'}
assert all(C[h]['faction']==O[h]['faction'] for h in protected) and all(s['hexes'][h]==old['hexes'][h] for h in protected if h in old['hexes'])
assert C['I2026-C098-R020']['faction']=='Northern Longbeards'
assert z['rhovanion_components_after']==[393] and z['northmen_high_mountain_after']==2
assert all(C[h]['faction'] not in removed for h in C)
assert econ['cells']==oe['cells'] and econ['factions']==oe['factions']
for k in ('tax','pop','grain'):
 for key in ('affiliation_v22','geographic_v22'):assert math.isclose(sum(v[k] for v in econ[key].values()),sum(v[k] for v in oe['affiliation_v21'].values()),abs_tol=.5)
initial=session.audit(s);assert initial==session.audit(old);session.core.validate(s)
orders=read(R,'full_opening/opening_orders.json')+[dict(action='muster',args=dict(k=k)) for k in s['armies']];result=session.step(s,orders)
assert sum(a['status']=='active' for a in result['armies'].values())==80 and all(a['consumed']==a['required'] for a in result['armies'].values()) and session.audit(result)==initial
print('PASS v22: 31,128 geometry IDs, 25,944 affiliated land cells, all 491 disputes unchanged, 35 actors and all original resource-bearing commands conserved; population, fiscal, terrain and route conservation; protected sites and Gundabad retained; all 80 ordinary columns mobilised with full provisions.')
