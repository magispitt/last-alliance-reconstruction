"""Isolated March and logistics trials on original opening state. No campaign outcome imposed."""
import json,math,csv,itertools,collections,copy
from pathlib import Path
import campaign as c,campaign_tools as t,campaign_session as session
R=Path(__file__).resolve().parent
read=lambda:json.load(open(R/'geography_campaign_state.json'))
s=read();routes=[];paths={}
for season in [3,1]:
 s['month']=season
 for f,src,dst,inv in [('Mordor','home-27','Ost-in-Edhil',True),('Mordor','home-28','Ost-in-Edhil',True),('Lindon','home-20','Ost-in-Edhil',False),('Lindon','home-19','Ost-in-Edhil',False),('Eregion','home-07','Ost-in-Edhil',False),('Mordor','home-27','Calenardhon base',True),('Mordor','home-28','Calenardhon base',True)]:
  end=s['depots']['home-02']['hex'] if dst=='Calenardhon base' else s['campaign_objectives'][dst];p,mp=t.shortest(s,f,s['depots'][src]['hex'],end,'transit','movement',inv);paths[season,src,dst]=p
  if not p:routes.append([season,f,src,dst,0,'','','','','']);continue
  deny=next((i for i,h in enumerate(p) if not c.access(s,f,s['hexes'][h]['controller'],'supply')),len(p));g=';'.join(f'{k}:{len(list(v))}' for k,v in itertools.groupby(s['hexes'][h]['controller'] for h in p));routes.append([season,f,src,dst,1,len(p)-1,str(mp),t.route_days(s,p),deny,g]);print(routes[-1],flush=True)
def sample(parent,pid,n):
 s=read();a=s['armies'][parent];assert a['units'][pid]>=n;a['units'][pid]-=n;a2=copy.deepcopy(a);a2.update(units={pid:n},engines=0,engine_food=0,engine_profiles={},hosts=[],heroes=[],status='inactive');s['armies']['trial']=a2;s.pop('conservation',None);snap=session.audit(s);return s,snap
logs=[];projects=[]
for mode,parent,pid,n,src in [('Mordor unprepared','EVS-Mordor-01','Mordor/orc',720,'home-28'),('Lindon unprepared','EVS-Lindon-01','Lindon/he',480,'home-20'),('Lindon prepared','EVS-Lindon-01','Lindon/he',480,'home-20'),('Eregion transfer','EVS-Eregion-03','Eregion/westknight',120,'home-07')]:
 s,snap=sample(parent,pid,n);a=s['armies']['trial'];f=a['faction'];p=paths[3,src,'Ost-in-Edhil'];assert p;demand=c.demand(s,a);adj=c.adjacency(s)
 if mode=='Lindon prepared':
  site_to_id={v['hex']:k for k,v in s['depots'].items() if c.access(s,f,v['owner'],'supply')};coverage={}
  for i,h in enumerate(p):
   near=c.nearby(s,h,f,adj)
   for j,x in enumerate(p):
    own=s['hexes'][x]['controller'];terrain=s['hexes'][x]['terrain']
    if x in near and own is not None and c.access(s,f,own,'supply') and terrain not in ['water','mountain']:coverage.setdefault(j,set()).add(i)
  remaining=set(range(len(p)));choice=[]
  while remaining:
   j=max(coverage,key=lambda j:(len(coverage[j]&remaining),p[j] in site_to_id,-j));assert coverage[j]&remaining;choice.append(j);remaining-=coverage[j]
  c.begin(s)
  for j in sorted(choice):
   h=p[j];own=s['hexes'][h]['controller'];d=site_to_id.get(h)
   if d is None:d=f'v43h-relay-{j}';t.found_depot(s,own,d,h,1);site_to_id[h]=d
   projects.append([j,d,h,own,len(coverage[j]),15000 if d.startswith('v43h') else 0])
  assert c.advance(s) is None and session.audit(s)==snap
  c.begin(s)
  for j in sorted(choice):
   d=site_to_id[p[j]];dest=s['depots'][d];target=30*demand;qty=max(0,target-dest['stock'])
   if qty:
    route,fee=t.shortest(s,f,s['depots'][src]['hex'],dest['hex'],'supply','fee');assert route;c.dispatch(s,f,src,d,qty,route)
  assert c.advance(s) is None and session.audit(s)==snap
  while s['shipments']:
   c.begin(s);assert c.advance(s) is None and session.audit(s)==snap
  print('prepared',len(choice),'depots',sum(x[5]>0 for x in projects),'after',s['year'],s['month'],flush=True)
 c.begin(s);c.muster(s,'trial');home=s['depots'][src];dem=30*demand
 if home['stock']<dem:c.procure(s,f,src,dem-home['stock'])
 assert c.advance(s) is None and session.audit(s)==snap
 for i in range(12):
  c.begin(s);y,m=s['year'],s['month'];idx=p.index(a['hex']);remaining=p[idx:]
  if a['hex']==home['hex'] and a['baggage']<15*demand:
   q=min(15*demand-a['baggage'],home['stock'],home['modules']*c.MODULE-home['used']);c.load_baggage(s,'trial',src,q)
  if a['efficiency']<100:break
  c.order(s,'trial',remaining,'march');battle=c.advance(s);assert not battle;assert session.audit(s)==snap
  logs.append([mode,y,m,p.index(a['hex']),len(p)-1,c.count(a),a['required'],a['consumed'],a['efficiency'],a['baggage'],a['hex']]);print(logs[-1],flush=True)
  if a['hex']==p[-1] or a['efficiency']<100:break
for name,head,data in [('v43h_campaign_routes','Month,Faction,Source,Destination,Reachable,Edges,Movement points,Freight travel days,First supply-denied path index,Control runs',routes),('v43h_marches','Trial,Year,Month,Edges reached,Route edges,Models,Required SP,Consumed SP,Efficiency,Baggage remaining,Final hex',logs),('v43h_forward_depots','Path index,Depot,Hex,Owner,Route cells covered,Construction SP',projects)]:
 with open(R/(name+'.csv'),'w',newline='') as f:csv.writer(f).writerows([head.split(',')]+data)
# Additional isolated transit-only sensitivity, no permanent rights:
s=read();s['month']=3;f='Mordor';s['factions'][f]['transit'].append('Native Men of the Southern Westlands')
p,a=t.shortest(s,f,s['depots']['home-27']['hex'],s['depots']['home-02']['hex'],'transit','movement',True)
q,b=t.shortest(s,f,s['depots']['home-02']['hex'],s['campaign_objectives']['Ost-in-Edhil'],'transit','movement',True)
assert p and q;print('southern transit case',len(p)+len(q)-2,a+b)
