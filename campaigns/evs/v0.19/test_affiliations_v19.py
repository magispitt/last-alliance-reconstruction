"""Compare generated v19 to pristine v18 and test full opening."""
import json, sys, collections
from pathlib import Path
import campaign_session as session
ROOT=Path(__file__).resolve().parent
BASE=Path(sys.argv[1])
def read(root,n):return json.loads((root/n).read_text(encoding='utf-8'))
c=read(ROOT,'territorial_claims.json');s=read(ROOT,'geography_campaign_state.json');oc=read(BASE,'territorial_claims.json');old=read(BASE,'geography_campaign_state.json')
assert len(c['cells'])==25497 and all(r['faction'] for r in c['cells'].values())
assert sum(r['status']=='disputed' for r in c['cells'].values())==491
assert all(c['cells'][h]==r for h,r in oc['cells'].items() if r['status']=='disputed')
assert all(c['cells'][h].get('population')==r.get('population') for h,r in oc['cells'].items())
assert set(s['hexes'])==set(old['hexes']) and s['edges']==old['edges']
for k in ('armies','depots','fortresses'):assert s[k]==old[k],k
assert all(s['factions'][f]==v for f,v in old['factions'].items())
assert sum(a['income'] for a in s['factions'].values())==2579356565
assert all(s['hexes'][a['home']]['controller']==a['faction'] for a in s['armies'].values())
initial=session.audit(s);assert initial==session.audit(old);session.core.validate(s)
orders=read(ROOT,'full_opening/opening_orders.json')+[dict(action='muster',args=dict(k=k)) for k in s['armies']]
result=session.step(s,orders)
assert sum(a['status']=='active' for a in result['armies'].values())==80
assert all(a['consumed']==a['required'] for a in result['armies'].values());assert session.audit(result)==initial
print('PASS v19: full affiliation, population and baseline conserved, 80 columns mobilised at 100% supply')
