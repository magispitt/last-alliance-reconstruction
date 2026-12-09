"""Regression for optional v0.17 geography start; no alteration to live saves."""
import copy,time
import campaign_session as session
from refine_northern_frontiers import build,read,revise,M,O,E,ASH,interp
from expand_populations import build as v16

def run():
 b=read('extended_board.json');base=read('full_campaign_state.json');r=read('map_rivers.json');g=read('extended_geometry.json');oldc,old,_=v16(b,base,r)
 c,s,changes=revise(b,copy.deepcopy(oldc),copy.deepcopy(old),g)
 assert c==read('territorial_claims.json') and s==read('geography_campaign_state.json')
 assert len(set(c['cells']))==len(oldc['cells'])==25497
 assert set(s['hexes'])==set(old['hexes']) and s['edges']==old['edges']
 assert c['terrain_overrides']==oldc['terrain_overrides'] and c['cold_frontier']==oldc['cold_frontier']
 for k in old:
  if k not in ('hexes','armies','depots','scenario_name','scenario_notes'):assert s[k]==old[k],k
 move=c['relocations'][-1];assert move['faction']==M
 expected=copy.deepcopy(old['armies'])
 for k in move['armies']:expected[k]['hex']=expected[k]['home']=move['new']
 assert expected==s['armies']
 depots=copy.deepcopy(old['depots'])
 for k in move['depots']:depots[k]['hex']=move['new']
 assert depots==s['depots']
 assert all(s['hexes'][a['home']]['controller']==a['faction'] for a in s['armies'].values())
 assert all(s['hexes'][p['hex']]['controller']==p['owner'] for p in s['depots'].values())
 assert all(s['hexes'][p['hex']]['controller']==p['owner'] for p in s['fortresses'].values())
 assert all(c['cells'][h]==v for h,v in oldc['cells'].items() if v['status']=='disputed' or v['faction']=='Northern Longbeards')
 H={h['id']:h for h in b['hexes']}
 assert not any(v['faction']==M and v['status'] in ('claim','anchored') and 930<=H[h]['x_px']<=1410 and H[h]['y_px']<interp(ASH,H[h]['x_px'])-4.7 for h,v in c['cells'].items())
 # Existing dragon inventory unchanged (no new independent faction or troops).
 assert set(s['factions'])==set(old['factions'])
 initial=session.audit(s);assert initial==session.audit(old)
 orders=read('full_opening/opening_orders.json')+[dict(action='muster',args=dict(k=k)) for k in s['armies']]
 t=time.monotonic();result=session.step(s,orders);assert sum(a['status']=='active' for a in result['armies'].values())==80;assert all(a['consumed']==a['required'] for a in result['armies'].values());assert session.audit(result)==initial
 print('PASS deterministic v0.17 reproduction, geography, unchanged fiscal/roster/edge ledgers, protected sites, 80 columns mobilised with 100% provisions in',round(time.monotonic()-t,2),'s')
if __name__=='__main__':run()
