"""Verify v0.14 geography and mobilisation, preserving economic/roster invariants."""
import time, json, copy
from pathlib import Path
import campaign_session as session
from refine_frontiers import build,read

def run():
 b=read('extended_board.json');s=read('full_campaign_state.json');g=read('geography_campaign_state.json');c=read('territorial_claims.json');r=read('map_rivers.json')
 generated,trial=build(b,s,r);assert generated==c and trial==g
 assert set(g['hexes'])==set(s['hexes']) and set(g['edges'])==set(s['edges'])
 assert len(c['summary']['claims'])==29
 assert all(c['cells'][h]['faction']!='Rhun' for h in c['cold_frontier'])
 for k in s:
  if k not in ('hexes','edges','armies','depots','scenario_name','scenario_notes'):assert s[k]==g[k],k
 for h,v in g['hexes'].items():
  if h in c['terrain_overrides']:assert v['terrain']==c['terrain_overrides'][h]
  else:assert v['terrain']==s['hexes'][h]['terrain']
  assert v['controller'] is None if c['cells'][h]['status'] in ('wilderness','disputed') else v['controller']==c['cells'][h]['faction']
 for k,v in g['edges'].items():
  if not any(h in c['terrain_overrides'] for h in k.split('|')):assert v==s['edges'][k]
  else:assert v['mp']>=s['edges'][k]['mp'] and v['winter']<=s['edges'][k]['winter']
 for k,a in g['armies'].items():
  assert g['hexes'][a['home']]['controller']==a['faction'];assert a['hex']==a['home']
  assert {x:v for x,v in a.items() if x not in ('home','hex')}=={x:v for x,v in s['armies'][k].items() if x not in ('home','hex')}
 for k,a in g['depots'].items():
  assert g['hexes'][a['hex']]['controller']==a['owner'];assert {x:v for x,v in a.items() if x!='hex'}=={x:v for x,v in s['depots'][k].items() if x!='hex'}
 assert all(g['hexes'][a['hex']]['controller']==a['owner'] for a in g['fortresses'].values())
 assert {k for k,a in g['armies'].items() if a['home']!=s['armies'][k]['home']}=={k for m in c['relocations'] for k in m['armies']}
 assert {k for k,a in g['depots'].items() if a['hex']!=s['depots'][k]['hex']}=={k for m in c['relocations'] for k in m['depots']}
 initial=session.audit(g);assert initial==session.audit(s)
 orders=read('full_opening/opening_orders.json')+[dict(action='muster',args=dict(k=k)) for k in g['armies']]
 t=time.monotonic();result=session.step(g,orders);assert sum(a['status']=='active' for a in result['armies'].values())==80;assert all(a['consumed']==a['required'] for a in result['armies'].values());assert session.audit(result)==initial
 print('PASS deterministic terrain/claims, roster/treasury/stock conservation, all 80 columns mobilised at full supply in',round(time.monotonic()-t,2),'seconds')
if __name__=='__main__':run()
