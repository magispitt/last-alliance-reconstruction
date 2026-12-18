"""Finite-market landing test, original state calendar reset. Not a seven-year simulation."""
import json,copy,collections as C,csv
from pathlib import Path
import campaign as c,campaign_tools as t,campaign_session as session,full_campaign as full
R=Path(__file__).resolve().parent;KEY='EVS-Numenorean-relief-expedition-01';s=json.load(open(R/'economic_review/v39/geography_economic_state_v39.json'));s['year']=1699;s['month']=9
r=s['reserve_rosters'][KEY];split=[('Mithlond','Lindon','home-20',{'num':2112,'fountain':1440,'numa':2160,'ciryatur':1},{'avenger':174,'treb':87},6496),('Lond Daer','Mainland Numenoreans','home-24',{'num':1056,'fountain':720,'numa':1056},{'avenger':90,'treb':45},3237)]
assert sum((C.Counter(x[3]) for x in split),C.Counter())==C.Counter(r['units']);assert sum((C.Counter(x[4]) for x in split),C.Counter())==C.Counter(r['engine_profiles'])
before=session.models(s);parent=before.pop(KEY);del s['reserve_rosters'][KEY];s['excluded_columns'].remove(KEY)
for obj,f,src,u,e,d in split:
 k=KEY+'-'+obj.replace(' ','-');q=copy.deepcopy(r);q.update(id=k,units=u,models=sum(u.values()),engines=sum(e.values()),engine_profiles=e,heroes=['ciryatur'] if 'ciryatur' in u else [],food_rates={p:r['food_rates'][p] for p in u},engine_food=3*sum(e.values()));s['reserve_rosters'][k]=q;s['excluded_columns'].append(k)
after=session.models(s);new={k:after.pop(k) for k in list(after) if k.startswith(KEY+'-')};assert before==after and sum((C.Counter(v) for v in new.values()),C.Counter())==C.Counter(parent);s.pop('conservation',None);snap=session.audit(s)
rows=[];fee=C.Counter();buy=C.Counter();released=False
for turn in range(12):
 c.begin(s);y,m=s['year'],s['month']
 for obj,f,src,u,e,d in split:
  dest='landing-'+obj.replace(' ','-');h=s['campaign_objectives'][obj];k=KEY+'-'+obj.replace(' ','-');target=d*60
  if turn==0:t.found_depot(s,f,dest,h,(target+99999)//100000);continue
  p=s['depots'][dest];source=s['depots'][src];enroute=sum(x['q'] for x in s['shipments'] if x['dst']==dest);remaining=max(0,target-p['stock']-enroute);q=min(remaining,source['modules']*c.MODULE-source['used']);purchase=min(max(0,q-source['stock']),source['market_left'],source['modules']*c.MODULE-source['stock'])
  if purchase:c.procure(s,f,src,purchase);buy[obj]+=purchase
  q=min(q,source['stock'])
  if q:
   path,_=t.shortest(s,f,source['hex'],h);assert path;fee[obj]+=c.fee(s,path,q);c.dispatch(s,f,src,dest,q,path)
 if y==1700 and m==3:
  assert all(s['depots']['landing-'+obj.replace(' ','-')]['stock']>=d*60 for obj,f,src,u,e,d in split)
  for obj,f,src,u,e,d in split:full.release_reserve(s,KEY+'-'+obj.replace(' ','-'),f,s['campaign_objectives'][obj],reason='isolated finite market test')
  released=True
 if released:
  for obj,f,src,u,e,d in split:
   relief=s['armies'][KEY+'-'+obj.replace(' ','-')]['faction'];c.transfer(s,f,relief,30000)
 before={obj:s['depots']['landing-'+obj.replace(' ','-')]['stock'] for obj,f,src,u,e,d in split};assert c.advance(s) is None and session.audit(s)==snap
 if released:
  for obj,f,src,u,e,d in split:
   a=s['armies'][KEY+'-'+obj.replace(' ','-')];row=[y,m,obj,before[obj],s['depots']['landing-'+obj.replace(' ','-')]['stock'],a['required'],a['consumed'],a['efficiency'],c.count(a),a['engines']];rows.append(row);print(row,flush=True)
print('fee',fee,'buy',buy)
with open(R/'v43j_ports.csv','w',newline='') as f:csv.writer(f).writerows([['Year','Month','Port','Stock start','Stock end','Required SP','Consumed SP','Efficiency','Models','Engines']]+rows)
