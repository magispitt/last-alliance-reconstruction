"""Means over the Last Alliance pair at given months: python3 -I la_pair.py 60 102 120"""
import gzip,json,sys
good=["Gondor","Arnor","Lindon","Imladris","Lórinand","Greenwood","Khazad-dûm","Men of the Mountains"];evil=['Mordor','Near Harad','Far Harad','Umbar','Rhûn','Khand','Mountain Orcs']
D='evs/benchmarks/balance_results/3429-'
for t in map(int,sys.argv[1:]):
  R={}
  for v in('','-plain','-trials'):
    for s in range(1,11):
      try:r=[json.loads(l) for l in gzip.open(f'{D}{s}{v}.jsonl.gz','rt')]
      except Exception:continue
      if r[-1]['t']<t:continue
      x=min(r,key=lambda q:abs(q['t']-t));T=sum(r[0]['land'].values());f=lambda k,g:sum(x[k].get(a,0) for a in g);L=lambda g:sum(sum(x['lost'].get(a,{}).values()) for a in g)/1e3
      R[v,s]=[x['towns'].get('Gondor',0),x['towns'].get('Arnor',0),100*f('land',good)/T,100*f('land',evil)/T,f('men',good)/1e3,f('men',evil)/1e3,f('men',['Mordor'])/1e3,L(good),L(evil),x['towns'].get('Mordor',0)]
  print('month',t,['Gondor towns','Arnor towns','good land%','evil land%','good men','evil men','Mordor men','good lost','evil lost','Mordor towns'])
  for v in('','-plain','-trials'):
    q=[R[k] for k in R if k[0]==v];print('  ',v or 'old',len(q),[round(sum(c)/len(q),1) for c in zip(*q)] if q else '','Gondor',[R[k][0] for k in R if k[0]==v],'good land',[round(R[k][2]) for k in R if k[0]==v])
