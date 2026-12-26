"""Whole-formation stationary mobilisation. Run in extracted v42 root with v43f output directory and v43g site_results.csv. No original state modified."""
import csv,json,collections,sys
from pathlib import Path
import campaign as c,campaign_session as session
R=Path(__file__).resolve().parent;F=Path(sys.argv[1]);H=int(sys.argv[2]) if len(sys.argv)>2 else 24
read=lambda p:list(csv.DictReader(open(p,newline='')))
base={(x['Region'],x['Profile ID']):x for x in read(R/'economic_review/v42/composition_inputs.csv')}; profiles={}
for x in read(F/'integrated_detail.csv'):
 if (x['Policy'],x['Method'])!=('continuity','C'):continue
 reg,p=x['Region'],x['ID'];q=base[('Khand','khandc')] if p=='rhun_light_candidate' else base[reg,p];n=int(q['Personnel per formation']);b=int(q['Creature slots per formation']);e=int(q['Engines per formation']);d=int(x['Daily SP each']);pe=int(x['Personnel each']);m=0 if e else n+b
 if e:u={};support=d
 elif p=='mum':assert (n,b,d)==(13,1,163);u={('mum_crew',1):13,('mum_beast',150):1};support=0
 elif m and d%m==0:u={(p,d//m):m};support=0
 else:raise ValueError((reg,p,m,d))
 profiles[reg,p]=(m,e,pe,d,u,support,int(x['Ordinary price']))
parents={x['Existing column ID']:x for x in read(F/'opening_candidate.csv')};items=collections.defaultdict(list)
for x in read(F/'opening_candidate_detail.csv'):
 k,p=x['Existing column ID'],x['Profile ID'];items[k].append((p,int(x['Ordinary formations']),profiles[parents[k]['Region'],p]))
for k,v in parents.items():
 ds=items[k];assert (sum(n for p,n,q in ds),sum(n*q[2] for p,n,q in ds),sum(n*q[3] for p,n,q in ds))==tuple(int(v[x]) for x in ['Candidate ordinary formations','Candidate ordinary personnel','Candidate ordinary daily SP'])
def bins(ds):
 out=[]
 for p,n,q in sorted(ds,key=lambda x:(-x[2][0]-x[2][1],x[0])):
  for _ in range(n):
   v=next((v for v in out if v[0]+v[1]+q[0]+q[1]<=10000),None)
   if v is None:v=[0,0,0,0,collections.Counter(),0,collections.Counter(),0];out.append(v)
   for j in range(4):v[j]+=q[j]
   v[4].update(q[4]);v[5]+=q[5];v[6][p]+=1;v[7]+=q[6]
 assert all(v[0]>0 for v in out), 'Engine-only column'
 return out
plain=[v for ds in items.values() for v in bins(ds)];assert len(plain)==150;assert [sum(v[j] for v in plain) for j in range(4)]==[1038070,237,1040365,2272536]
siteplan={(x['Economy'],x['Depot']):int(x['Target monthly demand'])//30 for x in read(R/'site_results.csv') if x['Policy']=='staged'}
nearby=c.nearby;cache={}
def cached(s,h,f,adj):
 k=(s['month'] in (12,1,2),h,f)
 if k not in cache:cache[k]=nearby(s,h,f,adj)
 return cache[k]
c.nearby=cached
monthly=[];sites=[];children=[]
for kind,path in [('legacy','geography_campaign_state.json'),('hybrid','economic_review/v39/geography_economic_state_v39.json')]:
 s=json.load(open(R/path));cache.clear();s['armies']={};s['rates']={};act={};by=collections.defaultdict(list);meta={}
 for depot in sorted({x['Home depot IDs'] for x in parents.values()}):
  ks=sorted(k for k,v in parents.items() if v['Home depot IDs']==depot);ds=[(k,p,n,q) for k in ks for p,n,q in items[k]];total=sum(n*q[3] for k,p,n,q in ds);cap=siteplan[kind,depot];frac=min(1,cap/total) if total else 0
  ns=[int(n*frac) for k,p,n,q in ds];left=cap-sum(a*q[3] for a,(_,_,_,q) in zip(ns,ds))
  for i in sorted(range(len(ds)),key=lambda i:(-(ds[i][2]*frac-ns[i]),ds[i][0],ds[i][1])):
   if ns[i]<ds[i][2] and ds[i][3][3]<=left and frac>0:ns[i]+=1;left-=ds[i][3][3]
  alloc=collections.defaultdict(list)
  for (k,p,n,q),a in zip(ds,ns):
   if a:alloc[0].append((p,a,q))
   if n-a:alloc[1].append((p,n-a,q))
  if alloc[0] and not any(q[0] for p,n,q in alloc[0]):alloc[1].extend(alloc.pop(0))
  if alloc[1] and not any(q[0] for p,n,q in alloc[1]):
   i=next(i for i,(p,n,q) in enumerate(alloc[0]) if q[0]);p,n,q=alloc[0][i];alloc[1].append((p,1,q));alloc[0][i]=(p,n-1,q)
  f=s['depots'][depot]['owner'];home=s['depots'][depot]['hex']
  for i,group in sorted(alloc.items()):
   for j,v in enumerate(bins(group),1):
    m,e,pe,d,u,sup,fc,pts=v;key=f'{depot}-h-{i}-{j:02}';units={}
    for (pid,rate),n in u.items():
     a=f'{f}/{pid}';assert a not in s['rates'] or s['rates'][a]==rate;s['rates'][a]=rate;units[a]=n
    s['armies'][key]=dict(faction=f,hex=home,home=home,move=6,units=units,status='inactive',baggage=0,lost={},captured={},efficiency=100,zero=0,engines=e,engine_food=sup,required=0,consumed=0,credit=0,path=[],purpose='hold');assert c.count(s['armies'][key])==m and c.demand(s,s['armies'][key])==d
    act[key]=(j-1)%3 if i==0 else 999;by[depot].append(key);meta[key]=(pe,sum(fc.values()),pts);children.append([kind,key,depot,act[key],m,e,pe,d,pts,';'.join(f'{p}:{n}' for p,n in sorted(fc.items()))])
  active=[k for k in by[depot] if act[k]<3];d=sum(c.demand(s,s['armies'][k]) for k in active);assert d<=cap;sites.append([kind,depot,sum(meta[k][0] for k in active),sum(meta[k][1] for k in active),30*d,30*cap,len(active)])
 s.pop('conservation',None);c.validate(s);snap=session.audit(s);assert sum(c.count(a) for a in s['armies'].values())==1038070 and sum(a['engines'] for a in s['armies'].values())==237 and sum(c.demand(s,a) for a in s['armies'].values())==2272536 and sum(x[0] for x in meta.values())==1040365 and sum(x[1] for x in meta.values())==27884
 print(kind,'columns',len(s['armies']),'active target',sum(meta[k][0] for k in meta if act[k]<3),flush=True)
 for turn in range(H):
  c.begin(s);y,m=s['year'],s['month'];new=0
  for k,a in s['armies'].items():
   if act[k]==turn:c.muster(s,k);new+=meta[k][0]
  bought=0
  for d,ks in by.items():
   p=s['depots'][d];dem=30*sum(c.demand(s,s['armies'][k]) for k in ks if s['armies'][k]['status']!='inactive');q=max(0,dem-p['stock']);assert q<=p['market_left'] and dem<=p['modules']*c.MODULE,(kind,turn,d,dem,q)
   if q:c.procure(s,p['owner'],d,q);bought+=q
  assert c.advance(s) is None and session.audit(s)==snap
  active=[k for k,a in s['armies'].items() if a['status']=='active'];req=sum(s['armies'][k]['required'] for k in active);got=sum(s['armies'][k]['consumed'] for k in active);assert req==got and all(s['armies'][k]['efficiency']==100 for k in active);assert all(c.count(a)==sum(snap['models'][k].values()) for k,a in s['armies'].items())
  row=[kind,y,m,new,sum(meta[k][0] for k in active),sum(meta[k][1] for k in active),sum(c.count(s['armies'][k]) for k in active),sum(s['armies'][k]['engines'] for k in active),req,got,bought,sum(v['civilian_shortfall'] for v in s.get('economic_model',{}).get('report',{}).values()),sum(f['cash'] for f in s['factions'].values())];monthly.append(row);print(row,flush=True)
for name,header,data in [('v43h_monthly','Economy,Year,Month,New personnel,Active personnel,Active formations,Active model slots,Active engines,Required SP,Consumed SP,Procured SP,Civilian shortfall rations,Treasury SP',monthly),('v43h_sites','Economy,Depot,Active personnel,Active formations,Monthly demand,Prior monthly SP cap,Active columns',sites),('v43h_children','Economy,Column,Depot,Activation turn 999 means reserve,Models,Engines,Personnel,Daily SP,Points,Profile counts',children)]:
 with open(R/(name+'.csv'),'w',newline='') as f:csv.writer(f).writerows([header.split(',')]+data)
