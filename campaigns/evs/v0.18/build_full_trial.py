"""Optional whole-board gameplay overlay. No claims of canonical routes or ownership."""
import json,collections
from pathlib import Path
import campaign as core
ROOT=Path(__file__).resolve().parent
cost={'open':2,'forest':3,'hills':3,'wetland':4,'tundra':3,'desert':3,'desolation':3}
def build():
 s=json.loads((ROOT/'trial_connected_state.json').read_text()); b=json.loads((ROOT/'extended_board.json').read_text())
 s['scenario_name']='Full EVS — provisional playtest';s['open_unassigned_land']=True
 s['scenario_notes']=['Unassigned ordinary land is open for movement and freight, but provides no markets, ownership or free supplies.','All additional river fords are hypothetical gameplay crossings. Mountain passes require explicit referee adjudication.','Neutral owned territory requires permission.']
 added=collections.Counter()
 for c in b['hexes']:
  h=c['id'];t=c.get('terrain_candidate')
  if h not in s['hexes'] and t in cost and c['status'] in ('candidate','provisional'):
   s['hexes'][h]=dict(owner=None,controller=None,terrain=t,basis='unassigned trial land');added['land']+=1
 for e in b['candidate_contacts']:
  a,d=e['a'],e['b']; k=core.edge(a,d)
  if k in s['edges'] or a not in s['hexes'] or d not in s['hexes']:continue
  if e['status'] not in ('ordinary_land_candidate','minor_stream_ford_candidate','river_crossing_review'):continue
  ta,tb=s['hexes'][a]['terrain'],s['hexes'][d]['terrain']
  if ta not in cost or tb not in cost:continue
  streams=e.get('river_intersections',0); streams=max(1,streams) if e['status']!='ordinary_land_candidate' else 0
  s['edges'][k]=dict(mp=max(cost[ta],cost[tb])+2*streams,summer=1,winter=.5 if 'tundra' in (ta,tb) else 1 if 'desert' in (ta,tb) else .75,fee=.09501567,days=1+streams,classification='optional whole-board trial route; ford unverified' if streams else 'optional ordinary terrain connection')
  added['ford' if streams else 'ordinary']+=1
 s['campaign_objectives']={p['name']:p['hex'] for p in b['named_points'] if p['name'] in ('Gundabad','Rivendell','Mithlond','Ost-in-Edhil','Lond Daer','Dagorlad')};s['campaign_objectives']['Barad-dûr']=s['fortresses']['fort-Barad']['hex']
 cat=json.loads((ROOT/'evs_catalog_runtime.json').read_text())['wars'][0]
 s['reserve_rosters']={r['id']:r for r in cat['columns'] if r['id'] in s['excluded_columns']}
 from approved_upkeep import CREW_PER_ENGINE
 for r in s['reserve_rosters'].values():r['engine_food']=CREW_PER_ENGINE*r['engines']
 cells={c['id']:c for c in b['hexes']}
 s['review_links']={core.edge(e['a'],e['b']):dict(terrain={h:cells[h].get('terrain_candidate') for h in (e['a'],e['b'])},type=e['status']) for e in b['candidate_contacts'] if e['status']=='mountain_pass_review' and all(cells[h].get('terrain_candidate') not in (None,'water') and cells[h]['status']!='excluded' for h in (e['a'],e['b']))}
 core.validate(s);(ROOT/'full_campaign_state.json').write_text(json.dumps(s,separators=(',',':'))+'\n');print(dict(added),len(s['hexes']),len(s['edges']),s['campaign_objectives'])
if __name__=='__main__':build()
