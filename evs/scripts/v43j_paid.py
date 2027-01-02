"""Reconciled population runtime with explicit PUBLIC purchase transfer and freight. Not a private market model."""
import v43j as j
import csv,collections as C
import campaign as c,economic_runtime as e,campaign_session as session
R=j.R
raw='4081/4081 984/984 4104/4104 72/72 25476/39072 22704/22704 24724/32512 3356/4544 29328/29328 44144/44144 14688/14688 13604/50540 58094/216398 26604/99768 2112/2112 5646/5646 1728/1820 119900/532752 5576/5576 15844/24688 73848/114240 3944/4736 432/432 38544/38544 2673/2673 21312/21312 4776/4776 49428/59794 102339/123580 16056/16056 31920/31920 16152/16152 13704/13704 5642/5642 9072/9594 8694/42024 804/3840 93024/297888 93312/298176 13944/13944 9168/9168 8808/8808'
site={f'home-{i:02}':tuple(map(int,x.split('/'))) for i,x in enumerate(raw.split())};assert tuple(map(sum,zip(*site.values())))==(1040365,2272536)
rows=[];targets_out=[];trade_out=[];original_near=c.nearby
for policy in ['baseline','two_fixed','two_coupled']:
 s=j.state();em=s['economic_model'];em['cells']=j.old if policy=='baseline' else j.cells(policy);ac=j.sums(em['cells']);caps={r['Depot']:int(r['New local capacity SP']) for r in j.read('v43j_sites.csv') if r['Policy']==policy};flows=[r for r in j.read('v43j_flows.csv') if r['Policy']==policy]
 s['armies']={};s['rates']={};by=C.defaultdict(list);targets={};cash_budget=C.Counter()
 for d,(n,q) in site.items():cash_budget[s['depots'][d]['owner']]+=min(q*30,caps[d])
 for d,(n,q) in site.items():
  p=s['depots'][d];a=p['owner'];monthly_income=round(ac[a]['v']*.0225)//12;cap=min(q*30,caps[d]);cap=cap*monthly_income//cash_budget[a] if cash_budget[a]>monthly_income else cap
  r,rem=divmod(q,n);lo,hi=0,n
  def demand(k):return 30*(r*k+k*rem//n)
  while lo<hi:
   mid=(lo+hi+1)//2
   if demand(mid)<=cap:lo=mid
   else:hi=mid-1
  k=lo;targets[d]=(k,demand(k));high=k*rem//n;targets_out.append([policy,d,a,n,k,demand(k)])
  for rate,num in [(r,k-high),(r+1,high)]:
   while num:
    x=min(num,10000);num-=x;key=f'{d}-{len(by[d])}';pid=f'{d}/{rate}';s['rates'][pid]=rate;by[d].append(key);s['armies'][key]=dict(faction=a,hex=p['hex'],home=p['hex'],move=6,units={pid:x},status='inactive',baggage=0,lost={},captured={},efficiency=100,zero=0,engines=0,engine_food=0,required=0,consumed=0,credit=0,path=[],purpose='hold')
 s.pop('conservation',None);snap=session.audit(s);cache={}
 def cached(st,h,f,adj):
  k=(st['month'] in (12,1,2),h,f)
  if k not in cache:cache[k]=original_near(st,h,f,adj)
  return cache[k]
 c.nearby=cached
 for turn in range(12):
  c.begin(s);report=em['report'];bought=0
  for d,ks in by.items():
   if turn==0:
    for k in ks:c.muster(s,k)
   p=s['depots'][d];q=max(0,targets[d][1]-p['stock']);assert q<=p['market_left'],(policy,d,q,p['market_left'])
   if q:c.procure(s,p['owner'],d,q);bought+=q
  paid=freight=shipped=0;bybuyer=C.Counter()
  for row in flows:
   f,b,p,q=row['Supplier'],row['Buyer'],row['Path'].split('|'),int(row['Rations per month']);q=min(q,em['civilian_stocks'][f]-e.reserved(s,f));cash=s['factions'][b]['cash'];lo,hi=0,min(q,cash)
   while lo<hi:
    mid=(lo+hi+1)//2
    if mid+c.fee(s,p,mid)<=cash:lo=mid
    else:hi=mid-1
   q=lo
   if q<=0:continue
   oldcash=sum(x['cash'] for x in s['factions'].values());fee=c.fee(s,p,q);e.dispatch(s,f,b,q,p,'conditional publicly funded import at 1SP per ration');c.debit(s,b,q+fee);s['factions'][f]['cash']+=q;assert sum(x['cash'] for x in s['factions'].values())==oldcash-fee;paid+=q;freight+=fee;shipped+=q;bybuyer[b]+=q
  y,m=s['year'],s['month'];assert c.advance(s) is None and session.audit(s)==snap;req=sum(a['required'] for a in s['armies'].values());got=sum(a['consumed'] for a in s['armies'].values());assert req==got and all(a['efficiency']==100 for a in s['armies'].values());rows.append([policy,y,m,sum(c.count(a) for a in s['armies'].values()),req,got,bought,shipped,paid,freight,sum(v['civilian_delivered'] for v in report.values()),sum(v['civilian_shortfall'] for v in report.values())]);print('turn',rows[-1],flush=True)
  for a,v in report.items():
   if v['civilian_shortfall'] or bybuyer[a] or v['civilian_delivered']:trade_out.append([policy,y,m,a,bybuyer[a],v['civilian_delivered'],v['civilian_shortfall'],s['factions'][a]['cash']])
 c.nearby=original_near
for name,head,data in [('paid_monthly','Policy,Year,Month,Active proxy people,Required SP,Consumed SP,Military purchases SP,Civilian dispatch rations,Public purchase transfer SP,Freight SP,Civilian delivered rations,Civilian shortfall rations',rows),('paid_targets','Policy,Depot,Actor,Reserve personnel,Active proxy people,Monthly demand SP',targets_out),('paid_buyer','Policy,Year,Month,Actor,Dispatched,Delivered,Civilian shortfall,Cash',trade_out)]:
 with open(R/f'v43j_{name}.csv','w',newline='') as f:csv.writer(f).writerows([head.split(',')]+data)
