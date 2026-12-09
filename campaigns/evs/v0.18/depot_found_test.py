import campaign_session as session
from copy import deepcopy
s=session.core.demo()
for a in s['armies'].values():a['status']='inactive'
start=deepcopy(s)
order={'action':'found_depot','args':{'faction':'A','depot':'new','hex_id':'b','modules':2,'source':'A0'}}
r=session.step(s,[order]);assert s==start
p=r['depots']['new'];assert p['modules']==2 and p['stock']==0 and p['market']==0 and p['construction_freight']==2851
assert r['factions']['A']['cash']==1000000-30000-2851
try:session.step(s,[order,order])
except ValueError:pass
else:raise AssertionError('duplicate accepted')
assert s==start
r=session.step(r,[{'action':'dispatch','args':{'f':'A','src':'A0','dst':'new','q':20000,'path':['a','b']}}]);assert r['depots']['new']['stock']==20000
session.audit(r);print('PASS: paid new depot, remote construction freight, completion, empty stock, shipment and rollback')
