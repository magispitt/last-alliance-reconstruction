"""v43f candidate, research only. Extract user EVS_full_campaign_v42.zip first.
Run: OPENBLAS_NUM_THREADS=1 python v43f_integrated.py /path/to/extracted-archive
Requires pandas, numpy, scipy. All parameters are conditional, not approved.
"""
import os,sys,zipfile,shutil,csv,math,collections,copy,contextlib,io
from pathlib import Path
import pandas as pd
import numpy as np
from scipy.optimize import milp, Bounds, LinearConstraint
root=Path(sys.argv[1]); src=root/'economic_review/v42/evs_roster_compare.py'; replay=root/'replay'; replay.mkdir(exist_ok=True)
shutil.copyfile(src.parent/'EVS_v41_revised_WotR_rosters.xlsx',replay/'EVS_v41_revised_WotR_rosters.xlsx')
with zipfile.ZipFile(replay/'EVS_full_campaign_v41.zip','w') as z:z.write(root/'geography_campaign_state.json','geography_campaign_state.json')
os.environ['EVS_INPUT_ROOT']=str(replay)
with contextlib.redirect_stdout(io.StringIO()):exec(compile(src.read_text().split('summary=[];detail=[];')[0],str(src),'exec'))
base=pd.read_csv(src.parent/'regional_summary.csv'); orig=pd.read_csv(src.parent/'formations.csv'); fs=pd.read_csv(src.parent/'faction_summary.csv')
T={'Rhûn':(40,25,35),'Lindon':(65,30,5),'Eregion':(67,30,3),'Greenwood':(63,35,2),'Lórinand':(63,35,2),'Iron Hills':(90,10,0),'Khazad-dûm':(85,15,0),'Northern Longbeards':(80,20,0),'Blue Mountains Dwarves':(80,20,0),'Northmen':(45,20,35),'Mainland Númenóreans':(75,25,0),'Native Eriador Men':(70,25,5),'Calenardhon allies':(60,25,15),'Southern Westlands':(65,30,5),'Men of Minhiriath and Enedwaith':(60,38,2),'Hostile Mountain Men':(65,33,2),'Mordor':(65,30,5),'Northern Orcs':(60,35,5),'Harad':(49,26,25),'Khand':(45,25,30),'Dorwinion':(60,30,10),'Native peoples of future Umbar':(65,30,5)}
arch=set('ha galbow woodbow sent dwa dwr ered numa milbow huscbow orcbow track harbow watchbow mahblow khandbow gobbow eastbow'.split()); wargs=set('warg wargbase wargbow'.split()); camels={'mahc','mahcblow'}; carts={'chariot','chariotking'}; vehicles=carts|{'mum'}; bolt={'dball','avenger','siege'}
special={i:100 for i in 'gal galbase galbow galguard orc orcbase orcbow orc2h mor morbase warg wargbase wargbow gob gobbase gobbow prowler blackshield eastbow'.split()};special.update({i:135 for i in ['east','eastbase','eastc']});special.update({i:50 for i in ['har','harbow','serp']})
light=next(q for b in B if b[0]=='Khand' for q in setup(b)[0] if q['id']=='khandc')
rows=[];detail=[];cards=[]
allow=lambda p:max(1,(int(p)+999)//1000-1)
for b in B:
 f,reg=b[:2]; old=base[(base.Region==reg)&(base.Method=='Manpower first')].iloc[0]; ceiling=num(b[5]); pointcap=num(b[7]); olddetail=orig[(orig.Region==reg)&(orig.Method=='Manpower first')]; oldhorse=int(olddetail.loc[~olddetail['Profile ID'].isin(wargs|camels),'Mounted rider slots'].sum()); oldcart=int(olddetail.loc[olddetail['Profile ID'].isin(carts),'Total'].sum()); hcap=5*oldhorse+8*oldcart; ecap=int(old.Engines)
 for policy in ['integrated','continuity']:
  p,ff,assets,hero,fixed,dayres=setup(b)
  if f=='Rhûn':
   q=copy.deepcopy(light);q.update(id='rhun_light_candidate',h=0,o=0,name='Khandish Mercenary Raiders analogue (unapproved)');p.append(q)
  for q in p:
   q['hostcost']=q['cost'];q['cost']-=special.get(q['id'],0);q['oldperson']=q['person'];q['oldd']=q['d']
   if q['id'] in bolt:q['person']=10*q['e']
   if q['id'] in carts:q['person']=2
   q['d']+=q['person']-q['oldperson']
  def role(q):return 'X' if q['id'] in vehicles or q['e'] or not q['person'] or q['id']=='king' else 'C' if q['mount'] else 'A' if q['id'] in arch else 'M'
  target=dict(zip('MAC',T[reg] if reg in T else T[f])); totals={r:sum(q['weight'] for q in p if role(q)==r) for r in 'MAC'}; missing=sum(target[r] for r in 'MAC' if not totals[r]); active=100-missing
  for q in p:
   r=role(q)
   if r in 'MAC':q['weight']=q['weight']*target[r]/totals[r]*100/active if totals[r] and active else 0
   if q['id']=='king':q['weight']=0
   if f=='Northmen' and q['id'] in ['out','rider']:q['weight']=35*(.07 if q['id']=='out' else .93)
   if f=='Rhûn':q['weight']={'east':40*34/55,'eastbase':40*21/55,'eastbow':25,'eastc':15,'rhun_light_candidate':20}[q['id']]
  if not sum(q['weight'] for q in p if role(q) in 'MAC'):
   for q in p:
    if role(q) in 'MAC' and q['category']=='Common':q['weight']=1
  ordinary=np.array([q['person'] if role(q) in 'MAC' else 0 for q in p]); veh=np.array([int(q['id'] in vehicles) for q in p]); ratio=10 if f=='Khand' else 1 if f=='Harad' else 0
  if ratio:
   s=sum(q['weight'] for q in p if role(q) in 'MAC');crew=2 if f=='Khand' else 13
   for q in p:
    if q['id'] in vehicles:q['weight']=s*ratio*crew/1000*(.999 if q['id']=='chariot' else .001 if q['id']=='chariotking' else 1)
  k=len(p); h=np.array([q['h'] for q in p]); pers=np.array([q['person'] for q in p]); cost=np.array([q['cost'] for q in p]); hostcost=sum(q['h']*q['hostcost'] for q in p)+fixed; rarity=np.array([1 if q['category']=='Rare' else -1 if q['category']=='Common' else 0 for q in p]); co=np.array([q['co'] for q in p]); eng=np.array([q['e'] for q in p]); horse=np.array([5*q['mount'] if q['id'] not in wargs|camels else 0 for q in p])+np.array([8 if q['id'] in carts else 0 for q in p]); w=np.array([q['weight'] if q['person'] else 0 for q in p]);w=w/w.sum();support=sum(q['person']*q['special']/1000/max(1,q['e'] or q['m']) for q in p if not q['weight']);w=w*max(0,1-support); per=np.array([ww/q['person'] if ww>0 else q['special']/1000/max(1,q['e'] or q['m']) for q,ww in zip(p,w)]);baseperson=int(pers@h)+hero
  for mode in ['B','C']:
   n=allow(pointcap) if mode=='B' else 0
   for it in range(12):
    ffs,actual=allocate_ff(ff,n);ffp=sum(num(r[5])*c for r,c in ffs); fixed_total=hostcost+ffp; target_n=ceiling if mode=='C' else min(ceiling,baseperson+max(0,pointcap-fixed_total)/max(.01,cost@per)); des=np.maximum(0,per*target_n-h); ub=np.array([0 if q['weight']==0 and q['special']==0 else ceiling*2/max(1,q['person'])+1000 for q in p],float)
    for i,q in enumerate(p):
     if q['id'] in {'king','chariotking'}:ub[i]=max(0,1-q['h'])
    mat=[]; lo=[]; hi=[]
    def constraint(a,l,u):mat.append(np.r_[a,np.zeros(k)]);lo.append(l);hi.append(u)
    constraint(pers,0,ceiling-baseperson);constraint(rarity,-np.inf,0);constraint(rarity*co,-np.inf,0)
    if mode=='B':constraint(cost,0,pointcap-fixed_total)
    if ratio: a=1000*veh-ratio*ordinary;constraint(a,-np.inf,-a@h)
    constraint(eng,-np.inf,max(ecap,int(eng@h))-eng@h)
    if policy=='continuity':constraint(horse,-np.inf,max(hcap,int(horse@h))-horse@h)
    if f=='Rhûn':
     a=np.array([4 if q['id']=='eastc' else -3 if q['id']=='rhun_light_candidate' else 0 for q in p]);constraint(a,-4-a@h,4-a@h)
    if f=='Harad':
     a=np.array([(8*int(q['id'] in camels)-1)*q['mount']/12 for q in p]);constraint(a,-4-a@h,4-a@h)
    for i in range(k):
     a=np.zeros(2*k);a[i]=1;a[k+i]=-1;mat.append(a);lo.append(-np.inf);hi.append(des[i]);a=np.zeros(2*k);a[i]=-1;a[k+i]=-1;mat.append(a);lo.append(-np.inf);hi.append(-des[i])
    obj=np.r_[-1000*pers if mode=='C' else -.0001*cost,np.array([max(1,q['person'],q['m'],q['e']*8,20 if q['special'] and not q['person'] else 0) for q in p])]
    res=milp(obj,integrality=np.r_[np.ones(k),np.zeros(k)],bounds=Bounds(np.zeros(2*k),np.r_[ub,np.full(k,np.inf)]),constraints=LinearConstraint(np.array(mat),lo,hi),options={'time_limit':5,'mip_rel_gap':.0001})
    if res.x is None:raise RuntimeError((reg,mode,policy,res.message))
    x=np.rint(res.x[:k]).astype(int);t=x+h; spent=int(cost@x+fixed_total)
    if mode=='B' and actual>allow(spent):n=allow(spent);continue
    if mode=='C':
     n=allow(spent)
     for j in range(30):
      ffs,actual=allocate_ff(ff,n);ffp=sum(num(r[5])*c for r,c in ffs);spent=int(cost@x+hostcost+ffp);nn=allow(spent)
      if nn==n:break
      n=nn
    break
   assert res.status==0 and pers@t+hero<=ceiling and (mode!='B' or spent<=pointcap) and actual<=allow(spent) and rarity@x<=0 and (rarity*co)@x<=0 and eng@t<=max(ecap,int(eng@h))
   if ratio:assert 1000*(veh@t)<=ratio*(ordinary@t)+1e-6
   if policy=='continuity':assert horse@t<=max(hcap,int(horse@h))
   if f=='Rhûn':assert abs(sum((4 if q['id']=='eastc' else -3 if q['id']=='rhun_light_candidate' else 0)*v for q,v in zip(p,t)))<=4
   if f=='Harad':assert abs(sum((8*int(q['id'] in camels)-1)*q['mount']/12*v for q,v in zip(p,t)))<=4
   get=lambda key:int(sum(int(v)*q[key] for q,v in zip(p,t)))
   rr=[policy,mode,f,reg,spent,int(pers@t+hero),get('mount'),math.ceil(horse@t/4),get('e'),int(veh@t),round(365*(get('d')+dayres)),actual,missing,int(hcap/4),ecap,res.status];rows.append(rr)
   for q,v in zip(p,x):detail.append([policy,mode,reg,q['id'],int(v),q['h'],q['cost'],q['hostcost'],q['person'],q['d'],q['category'],q['co']])
   for r,c in ffs:cards.append([policy,mode,reg,r[2],c,num(r[5])])
   print(rr,flush=True)
for name,header,data in [('integrated_results',['Policy','Method','Faction','Region','Points','Personnel','Riders','Horse requirement','Engines','Vehicles','Annual SP','Cards','Unrepresented target pct','Prior horse ceiling','Prior engine ceiling','Solver status'],rows),('integrated_detail',['Policy','Method','Region','ID','Ordinary','Host','Ordinary price','Host price','Personnel each','Daily SP each','Rarity','Companies'],detail),('integrated_cards',['Policy','Method','Region','ID','Copies','Cost each'],cards)]:
 with open(root/(name+'.csv'),'w',newline='') as file:csv.writer(file).writerows([header]+data)
