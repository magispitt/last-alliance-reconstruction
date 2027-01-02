"""Run from a v42 replay environment; unapproved Rhun light cavalry analogue.
EVS_INPUT_ROOT=/path/to/replay python v43d_rhun.py /path/to/evs_roster_compare.py
"""
import pathlib,sys,copy
src=pathlib.Path(sys.argv[1]).read_text().split('summary=[];detail=[];')[0]
src=src.replace('max(0,nactual*1000-fixed) if nactual==n else 0,min(limit,(nactual+1)*1000-1)-fixed if nactual==n else limit-fixed','max(0,(nactual*1000+1 if nactual>1 else 0)-fixed) if nactual==n and nactual>0 else 0,min(limit,(nactual+1)*1000)-fixed if nactual==n and nactual>0 else limit-fixed')
src=src.replace('nactual!=spent//1000','nactual>max(1,(spent+999)//1000-1)')
exec(compile(src,'v42-patched','exec'))
light=next(q for b in B if b[0]=='Khand' for q in setup(b)[0] if q['id']=='khandc')
b=next(b for b in B if b[0]=='Rhûn');original_target=num(b[5]);cap=num(b[7])
for scenario,weights in [('settled',(55,30,10,5)),('mixed',(40,25,15,20)),('pastoral',(15,15,25,45))]:
 for mode in ['B','C']:
  p,ff,assets,hero,fixed,dayres=setup(b);q=copy.deepcopy(light);q.update(id='rhun_light_candidate',h=0,o=0,name='Khandish Mercenary Raiders analogue (unapproved)');p.append(q)
  me,ar,heavy,li=weights
  for q in p:q['weight']={'east':me*34/55,'eastbase':me*21/55,'eastbow':ar,'eastc':heavy,'rhun_light_candidate':li}[q['id']]
  if mode=='B':
   for n in range(max(1,(cap+999)//1000-1),-1,-1):
    sol=solve(p,ff,n,cap,original_target,fixed,hero,'fixed')
    if sol is not None:break
  else:sol=solve(p,ff,0,None,original_target,fixed,hero,'manpower')
  assert sol is not None
  x,ffs,spent,des,status=sol
  if mode=='C':
   spent0=spent;n=max(1,(spent0+999)//1000-1)
   for i in range(30):
    ffs,actual=allocate_ff(ff,n);spent=spent0+sum(num(r[5])*c for r,c in ffs);nn=max(1,(spent+999)//1000-1)
    if nn==n:break
    n=nn
  t=x+np.array([q['h'] for q in p]);get=lambda key:int(sum(int(v)*q[key] for q,v in zip(p,t)));counts={q['id']:int(v) for q,v in zip(p,t)};ffn=sum(c for _,c in ffs)
  assert get('person')+hero<=original_target and (mode!='B' or spent<=cap) and ffn<=max(1,(spent+999)//1000-1)
  print('RESULT',scenario,mode,spent,get('person')+hero,counts['eastc']*12,counts['rhun_light_candidate']*12,round(365*(get('d')+dayres)),ffn,status,counts,flush=True)
