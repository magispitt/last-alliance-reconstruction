"""Conservation and geographic regression against the pristine v0.19 opening."""
import collections as co, json, math, sys
from pathlib import Path
import campaign_session as session
ROOT=Path(__file__).resolve().parent
BASE=Path(sys.argv[1])
def read(root,n):return json.loads((root/n).read_text(encoding='utf-8'))
s=read(ROOT,'geography_campaign_state.json');old=read(BASE,'geography_campaign_state.json');c=read(ROOT,'territorial_claims.json');oc=read(BASE,'territorial_claims.json');g=read(ROOT,'extended_geometry.json');b=read(ROOT,'extended_board.json');econ=read(ROOT,'economic_view.json');oe=read(BASE,'economic_view.json');v=c['v20_revision']
water=set(c['v20_water']);north=set(c['v20_review_land']);woods={h for h in c['terrain_overrides'] if c['terrain_overrides'][h]=='forest' and oc['terrain_overrides'].get(h)!='forest'}
assert len(water)==46 and len(woods)==163 and len(north)==552
assert len(c['cells'])==26003 and len(s['hexes'])==23587 and len(g['hexes'])==31128
assert set(c['cells'])==set(oc['cells'])-water|north and all(r['faction'] for r in c['cells'].values())
assert all(c['cells'][h]==r for h,r in oc['cells'].items() if h not in water)
assert c['v20_retired_land']=={h:oc['cells'][h] for h in water}
assert all(c['cells'][h]['population'] is None for h in north)
assert sum(r['status']=='disputed' for r in c['cells'].values())==491
assert all(c['cells'][h]==r for h,r in oc['cells'].items() if r['status']=='disputed')
assert set(s['hexes'])==set(old['hexes'])-water
assert all(s['hexes'][h]['terrain']=='forest' for h in woods)
assert all(s['hexes'][h]['controller']==old['hexes'][h]['controller'] for h in s['hexes'])
assert all(s[k]==old[k] for k in ('armies','depots','fortresses','factions','reserve_rosters'))
assert set(s['edges'])=={k for k in old['edges'] if not set(k.split('|'))&water}
assert len(old['edges'])-len(s['edges'])==171
cost={'open':2,'forest':3,'hills':3,'wetland':4,'desert':3,'tundra':3,'desolation':3,'mountain':6}
for k,e in s['edges'].items():
 a,z=k.split('|');delta=max(cost[s['hexes'][h]['terrain']] for h in (a,z))-max(cost[old['hexes'][h]['terrain']] for h in (a,z))
 assert e==dict(old['edges'][k],mp=old['edges'][k]['mp']+delta)
assert all(h in s['hexes'] for h in s['campaign_objectives'].values())
assert set(s['campaign_objectives'])==set(old['campaign_objectives'])
for n,x in c['v20_place_overrides'].items():assert old['campaign_objectives'][n]==x['original'] and s['campaign_objectives'][n]==x['hex'] and s['hexes'][x['hex']]['controller']==x['faction']
adj=co.defaultdict(set)
for a,z in g['geometric_contacts']:adj[a].add(z);adj[z].add(a)
u=next(p['hex'] for p in b['named_points'] if p['name']=='Umbar');assert u in s['hexes'] and adj[u]&water
seen={min(water)};q=list(seen)
for h in q:
 for z in adj[h]&water-seen:seen.add(z);q.append(z)
assert seen==water and any(len(adj[h])<6 or any(z not in oc['cells'] for z in adj[h]) for h in water)
assert econ['cells']==oe['cells'] and econ['factions']==oe['factions'] and econ['affiliation_v19']==oe['affiliation_v19']
for key in ('tax','pop','grain'):
 assert math.isclose(sum(v[key] for v in econ['affiliation_v20'].values()),sum(v[key] for v in oe['affiliation_v19'].values()),abs_tol=.5)
initial=session.audit(s);assert initial==session.audit(old);session.core.validate(s)
orders=read(ROOT,'full_opening/opening_orders.json')+[dict(action='muster',args=dict(k=k)) for k in s['armies']]
result=session.step(s,orders)
assert sum(a['status']=='active' for a in result['armies'].values())==80
assert all(a['consumed']==a['required'] for a in result['armies'].values());assert session.audit(result)==initial
print('PASS v20: harbor connected; 46 retired land cells, 163 forests, 552 display-only land cells; coastal objectives accessible; exact stock/cash/roster/source proxy conservation; all 80 columns mobilised at 100% provision coverage.')
