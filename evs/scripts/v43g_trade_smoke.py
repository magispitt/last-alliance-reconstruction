"""Proof-of-path on inherited 576-mile trade candidates; not optimal trade or paid commerce."""
import csv,json,collections,math
from pathlib import Path
import campaign as c,economic_runtime as eco,campaign_session as session
R=Path(__file__).resolve().parent;s=json.load(open(R/'economic_review/v39/geography_economic_state_v39.json'));c.begin(s);snap=session.audit(s);e=s['economic_model'];results=[]
flows=[x for x in csv.DictReader(open(R/'economic_review/v39/trade_flows.csv')) if x['radius_miles']=='576' and x['edge_loaded_pack_cap']=='uncapped']
for buyer in ['Blue Mountains Dwarves','Longbeard Dwarves','Lorinand','Harad','Northern Orcs']:
 before=e['report'][buyer]['civilian_shortfall'];chosen=None
 for x in sorted((x for x in flows if x['buyer']==buyer),key=lambda x:float(x['days'])):
  supplier=x['supplier'];path=x['path'].split('|');q=min(100000,before,e['civilian_stocks'][supplier]-eco.reserved(s,supplier))
  if q<=0:continue
  try:eco.dispatch(s,supplier,buyer,q,path,'isolated proof of inherited legal civilian route')
  except ValueError:continue
  chosen=(supplier,path,q,e['transit'][-1]['due']-eco.month(s));break
 if chosen:
  supplier,path,q,duration=chosen;results.append([buyer,supplier,q,duration,12*(len(path)-1),before]);print(results[-1],flush=True)
 else:results.append([buyer,'',0,0,0,before]);print(results[-1],flush=True)
for turn in range(8):
 c.advance(s);assert session.audit(s)==snap;c.begin(s);assert session.audit(s)==snap
 delivered={f:r['civilian_delivered'] for f,r in e['report'].items() if r['civilian_delivered']}
 if delivered:print('delivered',s['year'],s['month'],delivered,flush=True)
 if not e['transit']:break
assert not e['transit']
with open(R/'trade_smoke.csv','w',newline='') as f:csv.writer(f).writerows([['Buyer','Supplier','Rations dispatched','Months','Miles','Opening civilian deficit rations']]+results)
