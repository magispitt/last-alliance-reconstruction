"""Candidate reserve placements only; do not activate or overwrite state."""
import json,unicodedata,re,collections,math,sys
from pathlib import Path
import pandas as pd
root=Path(sys.argv[1]);s=json.load(open(root/'geography_campaign_state.json'));d=pd.read_csv(root/'integrated_detail.csv');r=pd.read_csv(root/'integrated_results.csv');d=d[(d.Policy=='continuity')&(d.Method=='C')];r=r[(r.Policy=='continuity')&(r.Method=='C')]
norm=lambda x:re.sub('[^a-z0-9]+','-',unicodedata.normalize('NFKD',x).encode('ascii','ignore').decode().lower()).strip('-');aliases={'Hostile Mountain Men':'White Mountains and Calenardhon','Native peoples of future Umbar':'Native coastal Men of future Umbar'}; rows=[]; assignments=[]; seen=set()
for reg,g in d.groupby('Region',sort=False):
 prefix='evs-'+norm(aliases.get(reg,reg)); a=sorted([(k,v) for k,v in s['armies'].items() if re.fullmatch(re.escape(prefix)+r'-\d+',norm(k))]);assert a and not seen.intersection(k for k,v in a);seen.update(k for k,v in a)
 weights=[sum(v['units'].values()) for k,v in a]; tot=sum(weights); by={k:collections.Counter() for k,v in a}; points=collections.Counter();people=collections.Counter();provs=collections.Counter()
 for t in g.itertuples(index=False,name=None):
  _,_,_,pid,n,hosts,price,hprice,person,daily,rarity,co=t
  raw=[n*w/tot for w in weights];x=[math.floor(y) for y in raw]
  for j in sorted(range(len(a)),key=lambda i:(-(raw[i]-x[i]),a[i][0]))[:n-sum(x)]:x[j]+=1
  assert sum(x)==n
  for (k,v),n_i in zip(a,x):
   if n_i:by[k][pid]+=n_i;points[k]+=n_i*price;people[k]+=n_i*person;provs[k]+=n_i*daily;assignments.append([reg,k,pid,n_i])
 for (k,v),w in zip(a,weights):
  home=v['home']; dep=[key for key,dd in s['depots'].items() if dd['hex']==home and dd['owner']==v['faction']]; assert s['hexes'][home]['controller']==v['faction'];rows.append([reg,k,home,v['faction'],';'.join(dep),w,sum(by[k].values()),people[k],points[k],provs[k],'inactive reserve proposal'])
 assert sum(people.values())+sum(g.Host*g['Personnel each'])<=int(r[r.Region==reg].iloc[0].Personnel)
assert len(seen)==len(s['armies'])==80
out=pd.DataFrame(rows,columns=['Region','Existing column ID','Home hex','Runtime faction','Home depot IDs','Original model units','Candidate ordinary formations','Candidate ordinary personnel','Candidate ordinary formation points','Candidate ordinary daily SP','Status']);out.to_csv(root/'opening_candidate.csv',index=False);pd.DataFrame(assignments,columns=['Region','Existing column ID','Profile ID','Ordinary formations']).to_csv(root/'opening_candidate_detail.csv',index=False)
print('rows',len(out),'depots missing',out[out['Home depot IDs']==''][['Existing column ID','Home hex']].to_dict('records')); print(out[['Candidate ordinary formations','Candidate ordinary personnel','Candidate ordinary formation points','Candidate ordinary daily SP']].sum().to_dict());print('assigned rows',len(assignments));print('home sites',out['Home hex'].nunique())
