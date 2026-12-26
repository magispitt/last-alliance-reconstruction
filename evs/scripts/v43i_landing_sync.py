"""Prepared two-destination relief landing experiment on a disposable v42 legacy state.
Copy to extracted v42 root. No fleet or live release authorised.
"""
import json,copy,collections,csv
from pathlib import Path
import campaign as c,campaign_tools as t,campaign_session as session,full_campaign as full
R=Path(__file__).resolve().parent; KEY='EVS-Numenorean-relief-expedition-01'; s=json.load(open(R/'geography_campaign_state.json'));s['year']=1699;s['month']=9
r=s['reserve_rosters'][KEY]; split=[('Mithlond','Lindon','home-20',{'num':2112,'fountain':1440,'numa':2160,'ciryatur':1},{'avenger':174,'treb':87},6496),('Lond Daer','Mainland Numenoreans','home-24',{'num':1056,'fountain':720,'numa':1056},{'avenger':90,'treb':45},3237)]
assert sum((collections.Counter(x[3]) for x in split),collections.Counter())==collections.Counter(r['units']);assert sum((collections.Counter(x[4]) for x in split),collections.Counter())==collections.Counter(r['engine_profiles'])
before=session.models(s);parent=before.pop(KEY);del s['reserve_rosters'][KEY];s['excluded_columns'].remove(KEY)
for obj,f,src,u,e,d in split:
 k=KEY+'-'+obj.replace(' ','-');q=copy.deepcopy(r);q.update(id=k,units=u,models=sum(u.values()),engines=sum(e.values()),engine_profiles=e,heroes=['ciryatur'] if 'ciryatur' in u else [],food_rates={p:r['food_rates'][p] for p in u},engine_food=3*sum(e.values()));s['reserve_rosters'][k]=q;s['excluded_columns'].append(k)
after=session.models(s);new={k:after.pop(k) for k in list(after) if k.startswith(KEY+'-')};assert before==after and sum((collections.Counter(v) for v in new.values()),collections.Counter())==collections.Counter(parent);s.pop('conservation',None);snap=session.audit(s)
log=[];fee=collections.Counter();buy=collections.Counter();routes={}
for turn in range(9):
 c.begin(s);y,m=s['year'],s['month']
 for obj,f,src,u,e,d in split:
  dest='landing-'+obj.replace(' ','-');h=s['campaign_objectives'][obj];k=KEY+'-'+obj.replace(' ','-');target=d*60
  if turn==0:
   t.found_depot(s,f,dest,h,(target+99999)//100000);continue
  if k in s['reserve_rosters']:
   p=s['depots'][dest];source=s['depots'][src];enroute=sum(x['q'] for x in s['shipments'] if x['dst']==dest);remaining=max(0,target-p['stock']-enroute)
   if remaining:
    q=min(remaining,source['modules']*c.MODULE-source['used']);purchase=min(max(0,q-source['stock']),source['market_left'],source['modules']*c.MODULE-source['stock'])
    if purchase:c.procure(s,f,src,purchase);buy[obj]+=purchase
    q=min(q,source['stock'])
    if q:
     path,_=t.shortest(s,f,source['hex'],h);assert path;routes[obj]=(len(path)-1,t.route_days(s,path));fee[obj]+=c.fee(s,path,q);c.dispatch(s,f,src,dest,q,path)
   if y>=1700 and m>=3 and p['stock']>=target:
    full.release_reserve(s,k,f,h,reason='isolated prepared landing test; no actual fleet approval')
  log.append([y,m,obj,s['depots'][dest]['stock'],sum(x['q'] for x in s['shipments'] if x['dst']==dest),int(k in s['armies'])])
 assert c.advance(s) is None and session.audit(s)==snap
 for obj,f,src,u,e,d in split:
  k=KEY+'-'+obj.replace(' ','-')
  if k in s['armies']:
   a=s['armies'][k];print(y,m,obj,c.count(a),a['required'],a['consumed'],a['efficiency'],s['depots']['landing-'+obj.replace(' ','-')]['stock'],flush=True)
 if all(KEY+'-'+x[0].replace(' ','-') in s['armies'] for x in split) and y>=1700 and m>=4:break
print('routes',routes,'fee',fee,'buy',buy);print(log)
with open(R/'v43i_landing_sync.csv','w',newline='') as f:csv.writer(f).writerows([['Year','Month','Destination','Stock at orders','Enroute','Released']]+log)
