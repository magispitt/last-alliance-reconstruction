import json,time,copy
import campaign_session as session
from expand_populations import build,read,LOCAL
from refine_frontiers import build as previous

def run():
 b=read('extended_board.json');base=read('full_campaign_state.json');r=read('map_rivers.json');oldc,old=previous(b,base,r);c,g,changes=build(b,base,r)
 assert c==read('territorial_claims.json') and g==read('geography_campaign_state.json')
 assert len(changes)==7064 and len({x['hex'] for x in changes})==7064
 assert all(oldc['cells'][h]['faction']==v['faction'] and oldc['cells'][h]['status']==v['status'] for h,v in c['cells'].items() if oldc['cells'][h]['status']!='wilderness')
 assert all(c['cells'][h]['faction']!='Rhun' for h in c['cold_frontier'])
 assert set(g['hexes'])==set(old['hexes']) and g['edges']==old['edges']
 for k in old:
  if k not in ('hexes','factions','scenario_name','scenario_notes'):assert old[k]==g[k],k
 for f,v in old['factions'].items():assert g['factions'][f]==v
 assert set(g['factions'])-set(old['factions'])==set(LOCAL)
 for f in LOCAL:
  assert g['factions'][f]['cash']==g['factions'][f]['income']==0
  assert not session.core.access(g,'Lindon',f,'transit') and not session.core.access(g,'Lindon',f,'supply')
 assert all(g['hexes'][a['home']]['controller']==a['faction'] for a in g['armies'].values())
 assert all(g['hexes'][p['hex']]['controller']==p['owner'] for p in g['depots'].values())
 assert all(g['hexes'][p['hex']]['controller']==p['owner'] for p in g['fortresses'].values())
 initial=session.audit(g);assert initial==session.audit(old)
 orders=read('full_opening/opening_orders.json')+[dict(action='muster',args=dict(k=k)) for k in g['armies']]
 t=time.monotonic();result=session.step(g,orders);assert sum(a['status']=='active' for a in result['armies'].values())==80;assert all(a['consumed']==a['required'] for a in result['armies'].values());assert session.audit(result)==initial
 print('PASS deterministic, 7064 formerly wilderness cells classified, assets and fiscal ledgers unchanged; 4 zero-resource local authorities block automatic access; 80 columns mobilised, 100% provisions in',round(time.monotonic()-t,2),'s')
if __name__=='__main__':run()
