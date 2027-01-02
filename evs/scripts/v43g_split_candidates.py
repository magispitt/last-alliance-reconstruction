"""Rebuild formation-preserving proposed children from v43f repo CSVs and original v42 state.
Copy v43f_integrated_formation_counts.csv, v42_ordinary_profile_inputs.csv and
v43f_opening_reserve_candidates.csv beside this script in extracted v42 root.
This Python port of the repository-native calculation does not change live state.
"""
import csv,json,collections
from pathlib import Path
R=Path(__file__).resolve().parent
def read(name):
 with open(R/name,newline='') as f:return list(csv.reader(f))[1:]
counts=read('v43f_integrated_formation_counts.csv');inputs=read('v42_ordinary_profile_inputs.csv');columns=read('v43f_opening_reserve_candidates.csv')
s=json.load(open(R/'geography_campaign_state.json'))
weights={k:sum(a['units'].values()) for k,a in s['armies'].items()}
inp={(r[0],r[1]):r for r in inputs}; detail=collections.defaultdict(list)
for reg,pid,b,ic,cc,host in counts:
 cs=sorted([c for c in columns if c[0]==reg],key=lambda c:c[1]);n=int(cc);tw=sum(weights[c[1]] for c in cs)
 q=inp[('Khand','khandc')] if pid=='rhun_light_candidate' else inp[(reg,pid)]
 orig,creatures,eng=int(q[5]),int(q[7]),int(q[8]);models=0 if eng else orig+creatures
 person=10*eng if pid in ('dball','avenger','siege') else 2 if pid in ('chariot','chariotking') else orig;daily=int(q[9])+person-orig
 ns=[n*weights[c[1]]//tw for c in cs]
 for j in sorted(range(len(cs)),key=lambda j:(-(n*weights[cs[j][1]]%tw),cs[j][1]))[:n-sum(ns)]:ns[j]+=1
 assert sum(ns)==n
 for c,k in zip(cs,ns):
  if k:detail[c[1]].append((pid,k,models,eng,person,daily))
parents=[];children=[]
for c in columns:
 reg,p,h,d,old_n,old_p,pts,old_d=c;ds=detail[p];tot=[sum(x[1]*x[j] for x in ds) for j in range(2,6)];n=sum(x[1] for x in ds)
 assert (n,tot[2],tot[3])==(int(old_n),int(old_p),int(old_d))
 bins=[]
 for pid,k,models,eng,person,daily in sorted(ds,key=lambda x:(-x[2]-x[3],x[0])):
  for _ in range(k):
   v=next((v for v in bins if v[0]+v[1]+models+eng<=10000),None)
   if v is None:v=[0,0,0,0,0,collections.Counter()];bins.append(v)
   for j,x in enumerate((models,eng,person,daily,1)):v[j]+=x
   v[5][pid]+=1
 parents.append([reg,p,h,n,*tot,len(bins),int(tot[0]+tot[1]>10000)])
 for i,v in enumerate(bins,1):
  assert 0<v[0] and v[0]+v[1]<=10000
  children.append([p,f'{p}-split-{i:02}',h,v[4],*v[:4],';'.join(f'{k}:{n}' for k,n in v[5].items())])
assert len(parents)==80 and len(children)==150
assert [sum(r[j] for r in parents) for j in range(3,10)]==[27884,1038070,237,1040365,2272536,150,51]
for name,head,data in [('runtime_parent_audit','Region,Parent column,Home hex,Ordinary formations,Model slots,Engines,Personnel proxy,Daily SP,Proposed child columns,Over 10000 slots incl engines',parents),('runtime_child_candidates','Parent column,Proposed child ID,Home hex,Ordinary formations,Model slots,Engines,Personnel proxy,Daily SP,Formation profile counts',children)]:
 with open(R/(name+'.csv'),'w',newline='') as f:csv.writer(f).writerows([head.split(',')]+data)
