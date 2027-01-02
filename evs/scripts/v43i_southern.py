"""Conditional Southern Westlands transit-only scenario. No permanent rights or battle outcomes."""
import json,copy,itertools,collections
import campaign as c,campaign_tools as t,campaign_session as session
s=json.load(open('geography_campaign_state.json'));s['month']=3;f='Mordor';neutral='Native Men of the Southern Westlands';s['factions'][f]['transit'].append(neutral)
a=s['depots']['home-27']['hex'];b=s['depots']['home-02']['hex'];z=s['campaign_objectives']['Ost-in-Edhil'];r,x=t.shortest(s,f,a,b,'transit','movement',True);q,y=t.shortest(s,f,b,z,'transit','movement',True);p=r+q[1:];assert len(p)==67 and x+y==175
for allow in [False,True]:
 ss=copy.deepcopy(s)
 if allow:ss['factions'][f]['supply'].append(neutral)
 groups=[];n=0
 for owner,g in itertools.groupby(p,key=lambda h:ss['hexes'][h]['controller']):
  g=list(g);groups.append((n,n+len(g)-1,owner,c.access(ss,f,owner,'supply')));n+=len(g)
 print('supply grant',allow,'denied',sum(b-a+1 for a,b,o,ok in groups if not ok),'runs',groups)
 adj=c.adjacency(ss);covered=[]
 for i,h in enumerate(p):
  near=c.nearby(ss,h,f,adj);ds=[d for d,v in ss['depots'].items() if v['hex'] in near and c.access(ss,f,v['owner'],'supply') and c.access(ss,f,ss['hexes'][v['hex']]['controller'],'supply')]
  if ds:covered.append((i,ds))
 print('covered',covered)
k='EVS-Mordor-02';old=s['armies'][k];old['units']['Mordor/orc']-=720;ar=copy.deepcopy(old);ar.update(units={'Mordor/orc':720},engines=0,engine_food=0,engine_profiles={},hosts=[],heroes=[],status='inactive');s['armies']['trial']=ar;s.pop('conservation',None);snap=session.audit(s)
c.begin(s);c.muster(s,'trial');assert c.advance(s) is None and session.audit(s)==snap
for i in range(6):
 c.begin(s);idx=p.index(ar['hex']);q=min(15*c.demand(s,ar),s['depots']['home-27']['stock']) if idx==0 else 0
 if q:c.load_baggage(s,'trial','home-27',q)
 if ar['efficiency']<100:break
 c.order(s,'trial',p[idx:]);assert c.advance(s) is None and session.audit(s)==snap
 print('march',p.index(ar['hex']),c.count(ar),ar['required'],ar['consumed'],ar['efficiency'])
 if ar['hex']==p[-1]:break
