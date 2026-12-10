"""Combined v43h site-level military demand and v39 recurring civilian trade, independent 12-month scenarios.
Run in extracted v42 root. Aggregate personnel proxies, not exact formation profiles.
"""
import csv,json,collections
from pathlib import Path
import numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
import campaign as c,economic_runtime as e,campaign_session as session
R=Path(__file__).resolve().parent
read=lambda:json.load(open(R/'economic_review/v39/geography_economic_state_v39.json'))
s=read();em=s['economic_model'];pop=collections.Counter();grain=collections.Counter()
for h,a,t,p,g,v in em['cells']:
 pop[a]+=p;cell=s['hexes'][h]
 if cell.get('owner')==t and (cell.get('controller')==t or (a=='Calenardhon allies' and cell.get('controller')==a)):grain[a]+=g
need={f:round(p*em['civilian_cereal_t_per_resident_year']*1000/em['ration_kg']) for f,p in pop.items()};supply={f:max(0,min(e.portion(grain[f],m)-e.portion(need[f],m) for m in range(1,13))) for f in pop};market=collections.Counter()
for p in s['depots'].values():market[p['owner']]+=p['market']
export={f:v-min(market[f],int(v*em['market_fraction'])) for f,v in supply.items()};demand={f:max(0,max(e.portion(need[f],m)-e.portion(grain[f],m) for m in range(1,13))) for f in pop}
paths=[];seen=set()
for x in csv.DictReader(open(R/'economic_review/v39/trade_flows.csv')):
 if x['radius_miles']!='576' or x['edge_loaded_pack_cap']!='uncapped':continue
 f,b=x['supplier'],x['buyer'];p=x['path'].split('|');key=(f,b,tuple(p))
 if key in seen or not export.get(f,0) or not demand.get(b,0):continue
 seen.add(key)
 try:s['month']=3;a,keys=e.route(s,p,f,b);s['month']=1;w,_=e.route(s,p,f,b)
 except ValueError:continue
 paths.append((f,b,p,max(a,w),keys))
row={};rhs=[];I=[];J=[];V=[]
def add(k,cap,j,v):
 if k not in row:row[k]=len(rhs);rhs.append(cap)
 I.append(row[k]);J.append(j);V.append(v)
for j,(f,b,p,d,keys) in enumerate(paths):
 add(('supplier',f),export[f],j,1);add(('buyer',b),demand[b],j,1)
 for k in keys:add(('edge',k),em['edge_capacity_rations_month'],j,d)
A=coo_matrix((V,(I,J)),shape=(len(rhs),len(paths))).tocsr();res=linprog(-np.ones(len(paths)),A_ub=A,b_ub=rhs,bounds=(0,None),method='highs');assert res.success
z=np.floor(res.x+1e-7).astype(int);assert np.all(A@z<=np.array(rhs)+1e-6)
flows=[(f,b,p,int(q)) for (f,b,p,d,keys),q in zip(paths,z) if q];print('LP',len(paths),len(flows),sum(z),flush=True)
raw='0/0 528/15840 2232/66960 72/2160 11496/527040 19824/594720 3600/139680 3356/136320 9328/279840 14016/420480 4672/140160 0/0 0/0 0/0 1152/34560 0/0 0/0 9336/1238400 0/0 2284/104160 27320/1271040 0/0 0/0 22320/669600 1221/36630 11376/341280 2112/63360 21801/791640 22179/801120 8640/259200 17280/518400 8664/259920 8088/242640 0/0 0/0 774/104400 786/108720 10848/1022400 28872/2759040 8856/265680 1488/44640 1440/43200'
site={f'home-{i:02}':tuple(map(int,x.split('/'))) for i,x in enumerate(raw.split())};assert sum(n for n,d in site.values())==285961 and sum(d for n,d in site.values())==13303230
orig_near=c.nearby;cache={}
def near(s,h,f,adj):
 k=(s['month'] in (12,1,2),h,f)
 if k not in cache:cache[k]=orig_near(s,h,f,adj)
 return cache[k]
c.nearby=near
out=[]
for trade in [False,True]:
 s=read();s['armies']={};s['rates']={};by=collections.defaultdict(list);cache.clear()
 for d,(n,monthly) in site.items():
  if not n:continue
  f=s['depots'][d]['owner'];h=s['depots'][d]['hex'];r,rem=divmod(monthly//30,n)
  for rate,num in [(r,n-rem),(r+1,rem)]:
   while num:
    q=min(num,10000);num-=q;k=f'{d}-{len(by[d])}';pid=f'{d}/{rate}';s['rates'][pid]=rate;by[d].append(k);s['armies'][k]=dict(faction=f,hex=h,home=h,move=6,units={pid:q},status='inactive',baggage=0,lost={},captured={},efficiency=100,zero=0,engines=0,engine_food=0,required=0,consumed=0,credit=0,path=[],purpose='hold')
 s.pop('conservation',None);snap=session.audit(s)
 for turn in range(12):
  c.begin(s);y,m=s['year'],s['month'];report=s['economic_model']['report'];short=sum(v['civilian_shortfall'] for v in report.values());delivered=sum(v['civilian_delivered'] for v in report.values());bought=0
  for d,ks in by.items():
   for k in ks:
    if turn==0:c.muster(s,k)
   p=s['depots'][d];dem=site[d][1];q=max(0,dem-p['stock']);assert q<=p['market_left'],(d,q,p['market_left'])
   if q:c.procure(s,p['owner'],d,q);bought+=q
  if trade:
   for f,b,p,q in flows:e.dispatch(s,f,b,q,p,'conditional combined experiment')
  assert c.advance(s) is None and session.audit(s)==snap
  req=sum(a['required'] for a in s['armies'].values());got=sum(a['consumed'] for a in s['armies'].values());assert req==got==13303230 and all(a['efficiency']==100 for a in s['armies'].values());out.append([int(trade),y,m,req,got,bought,short,delivered,sum(v['q'] for v in s['economic_model']['transit'])]);print(out[-1],flush=True)
with open(R/'v43i_combined.csv','w',newline='') as f:csv.writer(f).writerows([['Trade','Year','Month','Required SP','Consumed SP','Procured SP','Civilian shortfall','Delivered','Transit']]+out)
