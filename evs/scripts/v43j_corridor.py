"""Conditional engineering bound after route control secured, not adjudicated conquest.
Run in extracted v42 root; set STOCK=43200 to reproduce second test (default).
"""
import json,copy,collections,csv,os
from pathlib import Path
import campaign as c,campaign_tools as t,campaign_session as session
R=Path(__file__).resolve().parent;s=json.load(open(R/'economic_review/v39/geography_economic_state_v39.json'));f='Mordor';s['factions'][f]['transit'].append('Native Men of the Southern Westlands');s['month']=3
p,_=t.shortest(s,f,s['depots']['home-27']['hex'],s['depots']['home-02']['hex'],'transit','movement',True);q,_=t.shortest(s,f,p[-1],s['campaign_objectives']['Ost-in-Edhil'],'transit','movement',True);p=(p+q[1:])[:62];assert len(p)==62
changed=[]
for i,h in enumerate(p):
 if not c.access(s,f,s['hexes'][h]['controller'],'supply'):
  changed.append([i,h,s['hexes'][h]['controller']]);s['hexes'][h]['controller']=f
c.route(s,p,f,'supply');adj=c.adjacency(s);cov={};existing={}
for i,h in enumerate(p):
 near=c.nearby(s,h,f,adj)
 for d,z in s['depots'].items():
  if z['hex'] in near and c.access(s,f,z['owner'],'supply') and c.access(s,f,s['hexes'][z['hex']]['controller'],'supply'):existing.setdefault(d,set()).add(i)
 for j,x in enumerate(p):
  if x in near and s['hexes'][x]['controller'] in s['factions'] and c.access(s,f,s['hexes'][x]['controller'],'supply') and s['hexes'][x]['terrain'] not in ('water','mountain'):cov.setdefault(j,set()).add(i)
rem=set(range(len(p)))-set().union(*existing.values());chosen=[]
while rem:
 j=max(cov,key=lambda j:(len(cov[j]&rem),-j));assert cov[j]&rem;chosen.append(j);rem-=cov[j]
parent=next(k for k,a in s['armies'].items() if a['faction']==f and a['home']==p[0] and a['units'].get('Mordor/orc',0)>=720);a=s['armies'][parent];a['units']['Mordor/orc']-=720;ar=copy.deepcopy(a);ar.update(units={'Mordor/orc':720},engines=0,engine_food=0,engine_profiles={},hosts=[],heroes=[],status='inactive');s['armies']['trial']=ar;s.pop('conservation',None);snap=session.audit(s)
c.begin(s);sites=[];fee=0
for j in sorted(chosen):
 h=p[j];owner=s['hexes'][h]['controller'];d=f'j-relay-{j}';t.found_depot(s,owner,d,h,1);sites.append((j,d,h,owner,int(os.environ.get('STOCK','43200'))))
assert c.advance(s) is None and session.audit(s)==snap
c.begin(s)
for j,d,h,owner,n in sites:
 path=p[:j+1];c.dispatch(s,f,'home-27',d,n,path);fee+=c.fee(s,path,n)
assert c.advance(s) is None and session.audit(s)==snap
while s['shipments']:
 c.begin(s);assert c.advance(s) is None and session.audit(s)==snap
c.begin(s);c.muster(s,'trial');assert c.advance(s) is None and session.audit(s)==snap
rows=[]
for turn in range(12):
 c.begin(s);y,m=s['year'],s['month'];i=p.index(ar['hex']);c.order(s,'trial',p[i:]);assert c.advance(s) is None and session.audit(s)==snap
 row=[y,m,p.index(ar['hex']),len(p)-1,c.count(ar),ar['required'],ar['consumed'],ar['efficiency']];rows.append(row);print(row,flush=True)
 if ar['hex']==p[-1] or ar['efficiency']<100:break
print('changed',len(changed),'existing',[(d,len(v)) for d,v in existing.items()],'new',sites,'freight',fee,'construction',len(sites)*15000)
with open(R/'v43j_corridor.csv','w',newline='') as f:csv.writer(f).writerows([['Year','Month','Edges reached','Route edges','Models','Required SP','Consumed SP','Efficiency']]+rows)
with open(R/'v43j_corridor_sites.csv','w',newline='') as f:csv.writer(f).writerows([['Path index','Depot','Hex','Owner','Initial shipment SP']]+sites)
