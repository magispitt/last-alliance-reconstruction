"""Verify v21 against pristine v20; conservation, topology and mobilisation."""
import collections as co,json,math,sys
from pathlib import Path
import campaign_session as session
R=Path(__file__).resolve().parent; B=Path(sys.argv[1]);read=lambda root,n:json.loads((root/n).read_text(encoding='utf-8'))
s=read(R,'geography_campaign_state.json');old=read(B,'geography_campaign_state.json');c=read(R,'territorial_claims.json');oc=read(B,'territorial_claims.json');g=read(R,'extended_geometry.json');b=read(R,'extended_board.json');econ=read(R,'economic_view.json');oe=read(B,'economic_view.json');C=c['cells'];O=oc['cells'];ret=set(c['v21_water']);H={v['id']:v for v in b['hexes']};T=lambda h:c['terrain_overrides'].get(h,H[h]['terrain_candidate']);sc=b['summary']['scale'];off=b['summary']['display_offset'];P={x['id']:(x['x']*sc[0]+off[0],x['y']*sc[1]+off[1]) for x in g['hexes']};protected={v['home'] for v in old['armies'].values()}|{v['hex'] for v in old['depots'].values()}|{v['hex'] for v in old['fortresses'].values()}|set(old['campaign_objectives'].values())
assert len(g['hexes'])==31128 and set(C)==set(O)-ret and all(r['faction'] in s['factions'] for r in C.values())
assert set(s['hexes'])==set(old['hexes'])-ret and not ret&protected and all(T(h)=='water' for h in ret)
assert all(C[h]==r for h,r in O.items() if r['status']=='disputed') and sum(r['status']=='disputed' for r in C.values())==491
assert all(C[h].get(k)==O[h].get(k) for h in C for k in ('population','population_source','population_basis'))
assert all(s[k]==old[k] for k in ('armies','depots','fortresses','reserve_rosters','campaign_objectives','rates'))
assert all(s['factions'][f]==v for f,v in old['factions'].items() if f not in ('Northern Waste communities','White Mountains local communities'))
assert set(old['factions'])-set(s['factions'])=={'Northern Waste communities','White Mountains local communities'}
assert all(s['hexes'][h]['controller']==old['hexes'][h]['controller'] for h in protected)
assert set(s['edges'])=={k for k in old['edges'] if not set(k.split('|'))&ret}
cost={'open':2,'forest':3,'hills':3,'wetland':4,'desert':3,'tundra':3,'desolation':3,'mountain':6}
for k,e in s['edges'].items():
 a,z=k.split('|');delta=max(cost[s['hexes'][h]['terrain']] for h in (a,z))-max(cost[old['hexes'][h]['terrain']] for h in (a,z));assert e==dict(old['edges'][k],mp=old['edges'][k]['mp']+delta)
rr=read(R,'v21_river_review.json');orig=read(R,'map_rivers.json');harnen=rr[0]['points'];seenwater=False
# Sample the line with 0.25 pixel spacing; land never resumes after water.
for a,z in zip(harnen,harnen[1:]):
 n=math.ceil(math.dist(a,z)*4)
 for i in range(n+1):
  p=tuple(a[j]+(z[j]-a[j])*i/n for j in (0,1));h=min(P,key=lambda h:(math.dist(P[h],p),h));wet=T(h)=='water';assert not seenwater or wet;seenwater|=wet
assert seenwater
assert rr[1]['points']==[next(x for x in orig if x['name']=='Glanduin')['points'][-1],next(x for x in orig if x['name']=='Mitheithel')['points'][-1]]
assert econ['cells']==oe['cells'] and econ['factions']==oe['factions']
for k in ('tax','pop','grain'):assert math.isclose(sum(v[k] for v in econ['affiliation_v21'].values()),sum(v[k] for v in oe['affiliation_v20'].values()),abs_tol=.5)
initial=session.audit(s);assert initial==session.audit(old);session.core.validate(s)
orders=read(R,'full_opening/opening_orders.json')+[dict(action='muster',args=dict(k=k)) for k in s['armies']];result=session.step(s,orders)
assert sum(a['status']=='active' for a in result['armies'].values())==80
assert all(a['consumed']==a['required'] for a in result['armies'].values());assert session.audit(result)==initial
print('PASS v21: all 31,128 grid IDs retained, affiliations complete, all 491 disputes and source populations preserved, no land edge through retired strip, exact roster/cash/stock/fiscal proxy conservation, all 80 ordinary columns mobilised with full provisions.')
