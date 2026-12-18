"""v43j: source-cohort reconciliation and finite-market LP. Run in extracted v42 root."""
import csv,json,collections as C, pathlib,copy
import numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
import campaign as c,economic_runtime as e,campaign_session as session
R=pathlib.Path(__file__).resolve().parent
read=lambda p:list(csv.DictReader(open(R/p)))
state=lambda:json.load(open(R/'economic_review/v39/geography_economic_state_v39.json'))
source=[r for r in read('economic_review/v39/hex_source_hybrid.csv') if r['case']=='hybrid'];full=C.Counter();inc=C.Counter();mix=C.Counter()
for r in source:
 n=float(r['population']);full[r['source_actor']]+=n
 if r['eligibility']=='included':inc[r['source_actor']]+=n;mix[r['account_actor'],r['source_actor']]+=n
alias={'Rhûn':'Rhun','Lórinand':'Lorinand','Mainland Númenóreans':'Mainland Numenoreans','Hostile Mountain Men':'White Mountains and Calenardhon','Southern Westlands':'Native Men of the Southern Westlands','Native peoples of future Umbar':'Native coastal Men of future Umbar'}
target={alias.get(r['Faction'],r['Faction']):int(r['Population proxy']) for r in read('economic_review/v42/faction_summary.csv') if r['Method']=='Manpower first' and r['Scope']=='Ordinary opening capacity'}
assert set(target)==set(full)
def cells(policy):
 p=C.defaultdict(C.Counter)
 for r in source:
  if r['eligibility']!='included':continue
  a,h,t=r['account_actor'],r['hex'],r['primary_claim'];sa=r['source_actor'];fac=target[sa]/full[sa] if policy.startswith('all') or policy.startswith('two') and sa in ['Harad','Northern Orcs'] else 1
  prod=fac if policy.endswith('coupled') else 1
  p[a,h,t].update(p=float(r['population'])*fac,g=.7*float(r['grain_t'])*1000/.85*prod,v=float(r['value_tgve'])*1000/.85*(1 if r['compatible_source']=='True' else .5)*prod)
 cum=C.defaultdict(C.Counter);prev=C.defaultdict(C.Counter);out=[]
 for (a,h,t),v in sorted(p.items()):
  cum[a].update(v);rv={k:round(cum[a][k]) for k in ('p','g','v')};out.append([h,a,t,*[rv[k]-prev[a][k] for k in ('p','g','v')]]);prev[a]=C.Counter(rv)
 return out
def sums(cc):
 a=C.defaultdict(C.Counter)
 for h,f,t,p,g,v in cc:a[f].update(p=p,g=g,v=v)
 return a
s=state();old=s['economic_model']['cells'];orig=sums(old);reb=sums(cells('baseline'));assert all(abs(orig[a][k]-reb[a][k])<=1 for a in orig for k in ('p','g','v'))
accounts=[[a,target[a],round(full[a]),round(inc[a]),orig[a]['p'],round(mix[a,a]),round(sum(v for (b,z),v in mix.items() if b==a and z!=a))] for a in sorted(target)]
pathdata=[];seen=set()
for x in read('economic_review/v39/trade_flows.csv'):
 if x['radius_miles']!='576' or x['edge_loaded_pack_cap']!='uncapped':continue
 f,b=x['supplier'],x['buyer'];p=x['path'].split('|');key=(f,b,tuple(p))
 if key in seen:continue
 seen.add(key)
 try:s['month']=3;a,keys=e.route(s,p,f,b);s['month']=1;w,_=e.route(s,p,f,b)
 except ValueError:continue
 pathdata.append((f,b,p,max(a,w),keys))
raw='0/0 528/15840 2232/66960 72/2160 11496/527040 19824/594720 3600/139680 3356/136320 9328/279840 14016/420480 4672/140160 0/0 0/0 0/0 1152/34560 0/0 0/0 9336/1238400 0/0 2284/104160 27320/1271040 0/0 0/0 22320/669600 1221/36630 11376/341280 2112/63360 21801/791640 22179/801120 8640/259200 17280/518400 8664/259920 8088/242640 0/0 0/0 774/104400 786/108720 10848/1022400 28872/2759040 8856/265680 1488/44640 1440/43200'
site={f'home-{i:02}':tuple(map(int,x.split('/'))) for i,x in enumerate(raw.split())}
rows=[];summary=[];flows=[];sites=[]
for policy in ['baseline','two_fixed','two_coupled','all_fixed','all_coupled']:
 s=state();em=s['economic_model'];em['cells']=old if policy=='baseline' else cells(policy);ac=sums(em['cells']);gr=C.Counter();va=C.Counter();market=C.Counter()
 for h,a,t,p,g,v in em['cells']:
  he=s['hexes'][h]
  if he.get('owner')==t and (he.get('controller')==t or (a=='Calenardhon allies' and he.get('controller')==a)):gr[a]+=g;va[a]+=v
 for p in s['depots'].values():market[p['owner']]+=p['market']
 need={a:round(v['p']*em['civilian_cereal_t_per_resident_year']*1000/em['ration_kg']) for a,v in ac.items()}
 surplus={a:max(0,min(e.portion(gr[a],m)-e.portion(need[a],m) for m in range(1,13))) for a in ac};deficit={a:max(0,max(e.portion(need[a],m)-e.portion(gr[a],m) for m in range(1,13))) for a in ac};reserve={a:min(market[a],int(v*em['market_fraction'])) for a,v in surplus.items()};export={a:v-reserve[a] for a,v in surplus.items()};paths=[r for r in pathdata if export.get(r[0],0)>0 and deficit.get(r[1],0)>0]
 idx={};rhs=[];I=[];J=[];V=[]
 def add(k,cap,j,v):
  if k not in idx:idx[k]=len(rhs);rhs.append(cap)
  I.append(idx[k]);J.append(j);V.append(v)
 for j,(f,b,p,d,keys) in enumerate(paths):
  add(('supplier',f),export[f],j,1);add(('buyer',b),deficit[b],j,1)
  for k in keys:add(('edge',k),em['edge_capacity_rations_month'],j,d)
 allocation=C.Counter();nflows=0
 if paths:
  A=coo_matrix((V,(I,J)),shape=(len(rhs),len(paths))).tocsr();res=linprog(-np.ones(len(paths)),A_ub=A,b_ub=rhs,bounds=(0,None),method='highs');assert res.success;z=np.floor(res.x+1e-7).astype(int);assert np.all(A@z<=np.array(rhs)+1e-6)
  for (f,b,p,d,keys),q in zip(paths,z):
   if q:allocation[b]+=int(q);nflows+=1;flows.append([policy,f,b,int(q),d,len(keys),'|'.join(p)])
 caps={}
 for a in ac:
  dd=sorted((d,p) for d,p in s['depots'].items() if p['owner']==a);total=sum(p['market'] for d,p in dd);cum=prev=0
  for d,p in dd:
   cum+=p['market'];v=reserve[a]*cum//total if total else 0;caps[d]=min(v-prev,p['modules']*c.MODULE);prev=v
  rows.append([policy,a,ac[a]['p'],gr[a],va[a],need[a],deficit[a],reserve[a],allocation[a],round(va[a]*.0225)])
 for d,(n,q) in site.items():sites.append([policy,d,n,q,caps[d],min(q,caps[d])])
 compat=sum(min(q,caps[d]) for d,(n,q) in site.items());shorts=[d for d,(n,q) in site.items() if q>caps[d]]
 summary.append([policy,sum(v['p'] for v in ac.values()),sum(gr.values()),sum(need.values()),sum(deficit.values()),sum(reserve.values()),sum(allocation.values()),nflows,compat,len(shorts),sum(round(v*.0225) for v in va.values())]);print(summary[-1],flush=True)
for name,header,data in [('scope','Actor,V42 military proxy,V39 mapped source residents,V39 included source residents,V39 jurisdiction residents,Same-source jurisdiction residents,Other-source jurisdiction residents',accounts),('accounts','Policy,Actor,Jurisdiction population,Controlled usable grain rations,Collectible VA SP,Annual civilian cereal rations,Conservative monthly deficit,Conservative monthly military market,LP imports,Annual military income SP',rows),('summary','Policy,Jurisdiction population,Annual controlled grain rations,Annual civilian cereal requirement,Monthly sum deficits,Monthly military market,LP imports,Positive flows,Existing military demand covered SP,Existing sites below demand,Annual military income SP',summary),('sites','Policy,Depot,Prior personnel,Prior demand SP,New local capacity SP,Prior demand covered SP',sites),('flows','Policy,Supplier,Buyer,Rations per month,Reserved months,Edges,Path',flows)]:
 with open(R/f'v43j_{name}.csv','w',newline='') as f:csv.writer(f).writerows([header.split(',')]+data)
