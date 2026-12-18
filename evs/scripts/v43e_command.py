"""Run with Python + numpy + scipy, from a local v42 replay directory.
Usage: python v43e_command.py /path/to/replay /path/to/evs_roster_compare.py
The replay dir must contain EVS_v41_revised_WotR_rosters.xlsx and the reconstructed v41 ZIP with geography_campaign_state.json.
Tested on the user archive. No original files or live state changed.
"""
import pathlib,csv,os,sys
root=pathlib.Path(sys.argv[1])
os.environ['EVS_INPUT_ROOT']=str(root)
src=pathlib.Path(sys.argv[2]).read_text().split('summary=[];detail=[];')[0]
src=src.replace("sum(q['h']*q['cost'] for q in p)+ffp", "sum(q['h']*q.get('hostcost',q['cost']) for q in p)+ffp")
src=src.replace('max(0,nactual*1000-fixed) if nactual==n else 0,min(limit,(nactual+1)*1000-1)-fixed if nactual==n else limit-fixed', 'max(0,(nactual*1000+1 if nactual>1 else 0)-fixed) if nactual==n and nactual>0 else 0,min(limit,(nactual+1)*1000)-fixed if nactual==n and nactual>0 else limit-fixed')
src=src.replace('nactual!=spent//1000','nactual>max(1,(spent+999)//1000-1)')
exec(compile(src,'v42','exec'))
cmd={i:r for r in csv.DictReader(open(pathlib.Path(__file__).resolve().parent.parent/'reference/v43e_command_costs.csv')) for i in r['ids'].split()}
keys=['leader','banner','musician','other','special']
header=['Policy','Method','Faction','Region','Points','Personnel','Riders','Creatures','Engines','Formations','Annual SP','FF count','FF points','Ordinary command spend','Host command spend known','Solver status']
rows=[]; details=[]
for policy in ['full_corrected','no_magic_assassin_dragonknight','leader_only']:
 for b in B:
  f,reg=b[:2]; p,ff,assets,hero,fixed,dayres=setup(b); cap=num(b[7]);original_target=num(b[5])
  for q in p:
   q['hostcost']=q['cost'];c=cmd.get(q['id']);q['full_cmd']=sum(int(c[k]) for k in keys) if c else 0
   removed=0 if not c or policy=='full_corrected' else int(c['special']) if policy=='no_magic_assassin_dragonknight' else sum(int(c[k]) for k in keys[1:])
   q['cost']-=removed;q['ordinary_cmd']=q['full_cmd']-removed
  for mode in ['B','C']:
   if mode=='B':
    sol=None
    for n in range(max(1,(cap+999)//1000-1),-1,-1):
     sol=solve(p,ff,n,cap,original_target,fixed,hero,'fixed')
     if sol is not None:break
   else:sol=solve(p,ff,0,None,original_target,fixed,hero,'manpower')
   if sol is None:raise RuntimeError((policy,reg,mode))
   x,ffs,spent,des,status=sol
   if mode=='C':
    spent0=spent;n=max(1,(spent0+999)//1000-1)
    for _ in range(30):
     ffs,actual=allocate_ff(ff,n);spent=spent0+sum(num(r[5])*c for r,c in ffs);nn=max(1,(spent+999)//1000-1)
     if nn==n:break
     n=nn
   t=x+np.array([q['h'] for q in p]);get=lambda key:int(sum(int(v)*q[key] for q,v in zip(p,t)))
   ffn=sum(c for _,c in ffs);ffp=sum(num(r[5])*c for r,c in ffs)
   assert get('person')+hero<=original_target and (mode!='B' or spent<=cap) and ffn<=max(1,(spent+999)//1000-1)
   assert spent==fixed+ffp+sum(int(v)*q['cost']+q['h']*q['hostcost'] for q,v in zip(p,x))
   assert sum(int(v)*(1 if q['category']=='Rare' else -1 if q['category']=='Common' else 0) for q,v in zip(p,x))<=0
   assert sum(int(v)*q['co']*(1 if q['category']=='Rare' else -1 if q['category']=='Common' else 0) for q,v in zip(p,x))<=0
   row=[policy,mode,f,reg,spent,get('person')+hero,get('mount'),get('beast'),get('e'),int(sum(t)),round(365*(get('d')+dayres)),ffn,ffp,sum(int(v)*q['ordinary_cmd'] for q,v in zip(p,x)),sum(q['h']*q['full_cmd'] for q in p),status];rows.append(row)
   for q,v in zip(p,x):details.append([policy,mode,reg,q['id'],int(v),q['h'],q['cost'],q['hostcost']])
   print('RESULT',row,flush=True)
with open(root/'command_results.csv','w',newline='') as ff:csv.writer(ff).writerows([header]+rows)
with open(root/'command_detail.csv','w',newline='') as ff:csv.writer(ff).writerows([['Policy','Method','Region','ID','Ordinary','Host','Ordinary price','Host price']]+details)
