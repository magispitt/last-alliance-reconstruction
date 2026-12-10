"""Conditional subsistence and recurring civilian trade LP; no new population or market rules."""
import csv,json,collections,math
from pathlib import Path
import numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
import campaign as c,economic_runtime as e
R=Path(__file__).resolve().parent;s=json.load(open(R/'economic_review/v39/geography_economic_state_v39.json'));em=s['economic_model'];pop=collections.Counter();grain=collections.Counter()
for h,a,t,p,g,v in em['cells']:
 pop[a]+=p;cell=s['hexes'][h]
 if cell.get('owner')==t and (cell.get('controller')==t or (a=='Calenardhon allies' and cell.get('controller')==a)):grain[a]+=g
need={f:round(p*em['civilian_cereal_t_per_resident_year']*1000/em['ration_kg']) for f,p in pop.items()};deficit={f:max(0,need[f]-grain[f]) for f in pop};supply={f:max(0,min(e.portion(grain[f],m)-e.portion(need[f],m) for m in range(1,13))) for f in pop}
marketcap=collections.Counter()
for p in s['depots'].values():marketcap[p['owner']]+=p['market']
export={f:v-min(marketcap[f],int(v*em['market_fraction'])) for f,v in supply.items()};demand={f:max(0,max(e.portion(need[f],m)-e.portion(grain[f],m) for m in range(1,13))) for f in pop}
food=[]
for f,z in sorted(deficit.items()):
 if not z:continue
 food.append([f,pop[f],grain[f],need[f],z,z*.85/1000,z*.85*3400/(pop[f]*365),grain[f]*.85*3400/(pop[f]*365),2500-grain[f]*.85*3400/(pop[f]*365)])
flows=[x for x in csv.DictReader(open(R/'economic_review/v39/trade_flows.csv')) if x['radius_miles']=='576' and x['edge_loaded_pack_cap']=='uncapped'];paths=[];seen=set()
for x in flows:
 f,b=x['supplier'],x['buyer'];p=x['path'].split('|');key=(f,b,tuple(p))
 if key in seen:continue
 seen.add(key)
 if not export.get(f,0) or not demand.get(b,0):continue
 try:
  s['month']=3;a,keys=e.route(s,p,f,b);s['month']=1;w,_=e.route(s,p,f,b)
 except ValueError:continue
 paths.append((f,b,p,max(a,w),keys))
row={};rhs=[];I=[];J=[];V=[]
def add(k,cap,j,v):
 if k not in row:row[k]=len(rhs);rhs.append(cap)
 I.append(row[k]);J.append(j);V.append(v)
for j,(f,b,p,d,keys) in enumerate(paths):
 add(('supplier',f),export[f],j,1);add(('buyer',b),demand[b],j,1)
 for k in keys:add(('edge',k),em['edge_capacity_rations_month'],j,d)
A=coo_matrix((V,(I,J)),shape=(len(rhs),len(paths))).tocsr();r=linprog(-np.ones(len(paths)),A_ub=A,b_ub=rhs,bounds=(0,None),method='highs');assert r.success
z=np.floor(r.x+1e-7).astype(int);assert np.all(A@z<=np.array(rhs)+1e-6)
alloc=collections.Counter();out=[]
for (f,b,p,d,keys),q in zip(paths,z):
 if q:alloc[b]+=int(q);out.append([f,b,int(q),d,len(keys),'|'.join(p)])
trade=[[f,demand[f],alloc[f],demand[f]-alloc[f],round(100*alloc[f]/demand[f],3)] for f in demand if demand[f]]
print('eligible routes',len(paths),'positive',len(out),'allocation',sum(z),'deficit',sum(demand.values()),'constraint rows',len(rhs));print('trade',trade);print('food',food)
for name,header,data in [('v43h_food_thresholds','Faction,Population,Annual grain rations,Annual civilian cereal rations,Annual missing rations,Missing tonnes grain equivalent,Missing cereal kcal per person day,Domestic grain kcal per person day,Other kcal required at 2500 target',food),('v43h_trade_lp','Buyer,Monthly recurring deficit,Recurring allocated rations,Unmet rations,Coverage percent',trade),('v43h_trade_paths','Supplier,Buyer,Rations per month,Reserved months,Edges,Path',out)]:
 with open(R/(name+'.csv'),'w',newline='') as f:csv.writer(f).writerows([header.split(',')]+data)
