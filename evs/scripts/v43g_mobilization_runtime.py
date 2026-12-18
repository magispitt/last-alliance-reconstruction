"""Stationary aggregate upkeep experiment; not a full WotR roster conversion.
Usage: copy to extracted v42 root; provide v43g_site_mobilization.csv in same directory.
Original v42 state and v39 hybrid state are read only. Outputs CSV beside script.
"""
import csv,json,math,collections
from pathlib import Path
import campaign as c,economic_runtime as eco,campaign_session as session
R=Path(__file__).resolve().parent
rows={x['Depot']:(int(x['Reserve people']),int(x['Daily SP'])) for x in csv.DictReader(open(R/'v43g_site_mobilization.csv'))};assert len(rows)==42 and tuple(map(sum,zip(*rows.values())))==(1040365,2272536)
paths={'legacy':'geography_campaign_state.json','hybrid':'economic_review/v39/geography_economic_state_v39.json'}
read=lambda p:json.load(open(R/p)); route_rows=[];sites=[];months=[];facs=[]
s=read(paths['legacy']);adj=c.adjacency(s)
for m in [3,1]:
 s['month']=m
 for d in rows:
  p=s['depots'][d];ps=c.nearby(s,p['hex'],p['owner'],adj);eligible=[k for k,v in s['depots'].items() if v['hex'] in ps and c.access(s,p['owner'],v['owner'],'supply') and c.access(s,p['owner'],s['hexes'][v['hex']]['controller'],'supply')];assert eligible==[d];route_rows.append([m,d,p['owner'],len(ps),';'.join(eligible)])
nearby=c.nearby;cache={}
def cached(s,h,f,adj):
 k=(s['month'] in (12,1,2),h,f)
 if k not in cache:cache[k]=nearby(s,h,f,adj)
 return cache[k]
c.nearby=cached
def fresh_caps(s):
 if 'economic_model' not in s:return {d:p['market'] for d,p in s['depots'].items()}
 e=s['economic_model'];pop=collections.Counter();prod=collections.Counter();out={}
 for h,a,t,p,g,v in e['cells']:
  pop[a]+=p;cell=s['hexes'][h]
  if cell.get('owner')==t and (cell.get('controller')==t or (a=='Calenardhon allies' and cell.get('controller')==a)):prod[a]+=g
 for f in s['factions']:
  caps={d:p['market'] if s['hexes'][p['hex']]['controller']==f else 0 for d,p in s['depots'].items() if p['owner']==f};total=sum(caps.values());annual=round(pop[f]*e['civilian_cereal_t_per_resident_year']*1000/e['ration_kg']);qmin=min(max(0,eco.portion(prod[f],m)-eco.portion(annual,m)) for m in range(1,13));target=min(total,int(qmin*e['market_fraction']));cum=last=0
  for d,cap in sorted(caps.items()):
   cum+=cap;q=target*cum//total if total else 0;out[d]=q-last;last=q
 return out
def mix(d,n):
 N,D=rows[d];r,rem=divmod(D,N);hi=n*rem//N;return r,n-hi,hi
def need(d,n):
 r,l,h=mix(d,n);return 30*(r*l+(r+1)*h)
def maxpeople(d,q):
 lo,hi=0,rows[d][0]
 while lo<hi:
  mid=(lo+hi+1)//2
  if need(d,mid)<=q:lo=mid
  else:hi=mid-1
 return lo
def scenario(kind,policy,horizon):
 s=read(paths[kind]);cache.clear();dep=s['depots'];fresh=fresh_caps(s);c.begin(s);first={d:min(p['modules']*c.MODULE,p['stock']+p['market_left']) for d,p in dep.items()};targets={d:maxpeople(d,first[d] if policy=='pulse' else min(dep[d]['modules']*c.MODULE,fresh[d])) for d in rows}
 # Respect separate treasuries and timing of annual or monthly income.
 for f in s['factions']:
  dd=[d for d in rows if dep[d]['owner']==f];total=sum(need(d,targets[d]) for d in dd);money=s['factions'][f];budget=money['cash'] if policy=='pulse' else min(money['income']//12,money['cash']//10) if kind=='legacy' else money['income']//12
  if total>budget:
   for d in dd:targets[d]=maxpeople(d,need(d,targets[d])*budget//total)
 s['armies']={};s['rates']={};activation={};ids=collections.defaultdict(list)
 for d,(N,D) in rows.items():
  p=dep[d];n=targets[d];rate,lo,hi=mix(d,N);_,tl,th=mix(d,n)
  sites.append([kind,policy,d,p['owner'],N,D,p['modules'],p['stock'],p['market_left'],fresh[d],n,need(d,n),max(0,math.ceil(D*30/c.MODULE)-p['modules']),max(0,D*30-fresh[d])])
  for bucket,total,active in [(rate,lo,tl),(rate+1,hi,th)]:
   key=f'proxy/{d}/{bucket}';s['rates'][key]=bucket;counts=[active] if policy=='pulse' else [active//3,(active*2)//3-active//3,active-(active*2)//3];counts.append(total-active)
   for i,amount in enumerate(counts):
    while amount:
     q=min(10000,amount);amount-=q;k=f'{d}-{len(ids[d]):03}';ids[d].append(k);s['armies'][k]=dict(faction=p['owner'],hex=p['hex'],home=p['hex'],move=6,units={key:q},status='inactive',baggage=0,lost={},captured={},efficiency=100,zero=0,engines=0,engine_food=0,required=0,consumed=0,credit=0,path=[],purpose='hold');activation[k]=i if i<len(counts)-1 else 999
 s.pop('conservation',None);snapshot=session.audit(s);assert sum(c.count(a) for a in s['armies'].values())==1040365 and sum(c.demand(s,a) for a in s['armies'].values())==2272536
 for turn in range(horizon):
  if turn:c.begin(s)
  y,m=s['year'],s['month'];new=0
  for k,a in s['armies'].items():
   if activation[k]==turn:c.muster(s,k);new+=c.count(a)
  purchases=0
  for d,ks in ids.items():
   p=dep[d];dem=30*sum(c.demand(s,s['armies'][k]) for k in ks if s['armies'][k]['status']!='inactive');q=max(0,dem-p['stock']);assert q<=p['market_left'] and dem<=p['modules']*c.MODULE,(kind,policy,turn,d,dem,q,p)
   if q:c.procure(s,p['owner'],d,q);purchases+=q
  assert c.advance(s) is None and session.audit(s)==snapshot
  aa=[a for a in s['armies'].values() if a['status']=='active'];req=sum(a['required'] for a in aa);got=sum(a['consumed'] for a in aa);assert req==got and all(a['efficiency']==100 for a in aa)
  civil=s.get('economic_model',{}).get('report',{});months.append([kind,policy,y,m,new,sum(c.count(a) for a in aa),req,got,purchases,sum(p['stock'] for p in dep.values()),sum(v['civilian_shortfall'] for v in civil.values()),sum(f['cash'] for f in s['factions'].values())]);print(months[-1],flush=True)
  for f in sorted({dep[d]['owner'] for d in rows}):
   ff=[a for a in aa if a['faction']==f];facs.append([kind,policy,y,m,f,sum(c.count(a) for a in ff),sum(a['required'] for a in ff),sum(a['consumed'] for a in ff),civil.get(f,{}).get('civilian_shortfall',0),s['factions'][f]['cash']])
for kind in paths:
 scenario(kind,'pulse',1);scenario(kind,'staged',24)
for name,header,data in [('route_results','Month,Depot,Faction,Reachable hexes,Eligible depots',route_rows),('site_results','Economy,Policy,Depot,Faction,Reserve people,Daily SP,Modules,Initial stock,First month market,Fresh monthly conservative market,Target people,Target monthly demand,Extra modules for full demand,Fresh market gap for full demand',sites),('monthly_results','Economy,Policy,Year,Month,New people,Active people,Required SP,Consumed SP,Procured SP,Depot stock,Civilian shortfall rations,Treasury SP',months),('faction_monthly','Economy,Policy,Year,Month,Faction,Active people,Required,Consumed,Civilian shortfall,Cash',facs)]:
 with open(R/(name+'.csv'),'w',newline='') as f:csv.writer(f).writerows([header.split(',')]+data)
