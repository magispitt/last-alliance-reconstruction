"""Same-owner seasonal route audit and isolated real-engine shipments.
Copy to extracted v42 root and run; no original file is overwritten."""
import json,csv,math,heapq,collections
from pathlib import Path
import campaign as c,campaign_tools as tools,campaign_session as session
R=Path(__file__).resolve().parent;s=json.load(open(R/'geography_campaign_state.json'));adj=c.adjacency(s);dep=s['depots'];out=[];paths={}
for m in [3,1]:
 s['month']=m
 for src,p in dep.items():
  f=p['owner'];targets={k:v['hex'] for k,v in dep.items() if k!=src and v['owner']==f};pending=set(targets.values());dist={p['hex']:0};prev={};q=[(0,p['hex'])]
  if not pending:continue
  while q and pending:
   d,h=heapq.heappop(q)
   if d!=dist[h]:continue
   pending.discard(h)
   for b in adj.get(h,[]):
    try:c.route(s,[h,b],f,'supply')
    except ValueError:continue
    v=d+math.ceil(c.edge_field(s,h,b,'days')/float(c.factor(s,h,b)))
    if v<dist.get(b,math.inf):dist[b]=v;prev[b]=h;heapq.heappush(q,(v,b))
  for dst,h in targets.items():
   if h in pending:out.append([m,src,dst,f,'','',0]);continue
   path=[h]
   while path[-1]!=p['hex']:path.append(prev[path[-1]])
   path.reverse();c.route(s,path,f,'supply');assert tools.route_days(s,path)==dist[h];out.append([m,src,dst,f,dist[h],len(path)-1,c.fee(s,path,100000)]);paths[(m,src,dst)]=path
tests=[]
for src,dst in [('home-07','home-06'),('home-20','home-19'),('home-28','fort-Barad'),('home-38','home-37')]:
 path=paths.get((3,src,dst))
 if not path:continue
 x=json.load(open(R/'geography_campaign_state.json'));c.begin(x);snap=session.audit(x);p=x['depots'][src];z=x['depots'][dst];qty=min(100000,p['stock'],z['modules']*c.MODULE-z['stock']);before=z['stock'];c.dispatch(x,p['owner'],src,dst,qty,path);cost=c.fee(x,path,qty);days=tools.route_days(x,path);turns=0
 while x['shipments'] and turns<24:
  if turns:c.begin(x)
  c.advance(x);assert session.audit(x)==snap;turns+=1
 tests.append([src,dst,qty,days,cost,turns,z['stock']-before,len(x['shipments'])]);print('test',tests[-1],flush=True)
with open(R/'long_routes.csv','w',newline='') as f:csv.writer(f).writerows([['Month','Source','Destination','Faction','Days','Edges','Fee per 100000 SP']]+out)
with open(R/'shipment_tests.csv','w',newline='') as f:csv.writer(f).writerows([['Source','Destination','Quantity','Initial season route days','Fee','Turns until delivery or stop','Delivered','Remaining shipment count']]+tests)
print('routes',len(out),'reachable',sum(bool(r[4]) for r in out),'within 30',sum(bool(r[4]) and r[4]<=30 for r in out),flush=True)
