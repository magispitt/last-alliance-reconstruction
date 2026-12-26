"""Targeted independent sensitivity runs on original v42, not cumulative with v43b.
Usage: EVS_INPUT_ROOT=/path/to/replay python v43c_targeted.py /path/to/evs_roster_compare.py
"""
import pathlib,sys
src=pathlib.Path(sys.argv[1]).read_text().split('summary=[];detail=[];')[0]
patch='''
 if p[0].get('scenario')=='kingcap':
  for i,q in enumerate(p):
   if q['id']=='king':ub[i]=max(0,1-q['h'])
 if p[0].get('scenario') in ('chariotcap','mumakcap'):
  ids={'chariot','chariotking'} if p[0]['scenario']=='chariotcap' else {'mum'}
  ratio=p[0]['ratio']; ordinary=np.array([q['person'] if q['id'] not in ids and not q['e'] else 0 for q in p]); vehicle=np.array([1 if q['id'] in ids else 0 for q in p]); a=1000*vehicle-ratio*ordinary
  constraint(a,-np.inf,-sum(q['h']*v for q,v in zip(p,a)))
'''
src=src.replace(' for i in range(k):\n  a=np.zeros(2*k)',patch+' for i in range(k):\n  a=np.zeros(2*k)')
exec(compile(src,'targeted-v42','exec'))
for b in B:
 f,reg=b[:2]; original_target=num(b[5]);cap=num(b[7])
 if f not in ('Longbeard Dwarves','Blue Mountains Dwarves','Harad','Khand','Rhûn'):continue
 for scenario in (['kingcap'] if 'Dwarves' in f else ['mumakcap'] if f=='Harad' else ['chariotcap'] if f=='Khand' else ['rhun15']):
  for ratio in ([0.25,1,2] if f=='Harad' else [5,10,15.625] if f=='Khand' else [0]):
   p,ff,assets,hero,fixed,dayres=setup(b);p[0].update(scenario=scenario,ratio=ratio)
   if scenario=='kingcap':
    for q in p:
     if q['id']=='king':q['weight']=0.000001
   if scenario in ('chariotcap','mumakcap'):
    ids={'chariot','chariotking'} if f=='Khand' else {'mum'}
    if f=='Khand':
     for q in p:
      if q['id'] in ids:q['person']=2
    s=sum(q['weight'] for q in p if q['id'] not in ids); crew=2 if f=='Khand' else 13
    for q in p:
     if q['id'] in ids:q['weight']=s*ratio*crew/1000*(0.999 if q['id']=='chariot' else 0.001 if q['id']=='chariotking' else 1)
   if scenario=='rhun15':
    for q in p:q['weight']=15 if q['id']=='eastc' else q['weight']*85/80
   for mode in ['B','C']:
    if mode=='B':
     sol=None
     for n in range(cap//1000,-1,-1):
      sol=solve(p,ff,n,cap,original_target,fixed,hero,'fixed')
      if sol is not None:break
    else:sol=solve(p,ff,0,None,original_target,fixed,hero,'manpower')
    if sol is None:print('TESTFAILED',reg,scenario,ratio,mode);continue
    x,ffs,spent,des,stat=sol
    if mode=='C':
     spent0=spent;n=spent0//1000
     for _ in range(30):
      ffs,actual=allocate_ff(ff,n);spent=spent0+sum(num(r[5])*c for r,c in ffs);nn=spent//1000
      if nn==n:break
      n=nn
    t=x+np.array([q['h'] for q in p]); get=lambda key:int(sum(int(v)*q[key] for v,q in zip(t,p)))
    count=lambda ids:sum(int(v) for q,v in zip(p,t) if q['id'] in ids)
    people=get('person')+hero;veh=count({'chariot','chariotking','mum'}); crew=2 if f=='Khand' else 13 if f=='Harad' else 0
    assert people<=original_target and (mode!='B' or spent<=cap) and spent//1000==sum(c for _,c in ffs)
    if scenario=='kingcap':assert count({'king'})<=1
    if scenario in ('chariotcap','mumakcap'):assert veh*1000<=ratio*(people-veh*crew-hero-3*get('e'))+1e-6
    print('TEST|'+ '|'.join(map(str,[reg,scenario,ratio,mode,spent,people,get('mount'),veh,count({'king'}),get('e'),round(365*(get('d')+dayres)),stat])),flush=True)
