import campaign_session as session
from copy import deepcopy
s=session.core.demo();s['armies']['A1']['hex']='e';s['armies']['B1']['status']='inactive';s['armies']['A2']['status']='inactive';start=deepcopy(s)
order={'action':'occupy','args':{'army':'A1','hex_id':'e','reason':'referee confirms secured ground after external tabletop outcome'}}
r=session.step(s,[order]);assert s==start
assert r['hexes']['e']['owner']=='B' and r['hexes']['e']['controller']=='A';assert r['depots']['B0']['owner']=='A' and r['depots']['B0']['stock']==70000 and r['depots']['B0']['market']==0
assert r['armies']['B1']['units']==start['armies']['B1']['units'];assert r['factions']['A']['income']==start['factions']['A']['income'];session.audit(r)
for variant in ('defended','fortified','absent'):
 t=deepcopy(s)
 if variant=='defended':t['armies']['B1']['status']='active'
 if variant=='fortified':t['fortresses']={'F':{'hex':'e'}}
 if variant=='absent':t['armies']['A1']['hex']='d'
 before=deepcopy(t)
 try:session.step(t,[order])
 except ValueError:pass
 else:raise AssertionError(variant+' incorrectly accepted')
 assert before==t
print('PASS: explicit occupation, ownership distinct, captured stock conserved, no automatic tax or casualty, reject defended/fortified/absent')
