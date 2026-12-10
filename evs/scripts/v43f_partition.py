"""Provisional 2000-point ordinary formation bundles. Not certified printed armies."""
from pathlib import Path
import pandas as pd, collections, json, math, sys
root=Path(sys.argv[1]); d=pd.read_csv(root/'integrated_detail.csv'); c=pd.read_csv(root/'integrated_cards.csv'); results=[]; detail=[]
for (policy,mode,reg),g in d.groupby(['Policy','Method','Region'],sort=False):
 counts=collections.Counter({r.ID:int(r.Ordinary) for r in g.itertuples() if r.Ordinary}); rows=g.set_index('ID').to_dict('index')
 def pts(ids):return sum(int(rows[i]['Ordinary price']) for i in ids)
 def cos(ids):return sum(int(rows[i]['Companies']) for i in ids)
 common=[]; rare=[]; other=[]
 for i,n in counts.items():
  cat=rows[i]['Rarity']; (common if cat=='Common' else rare if cat=='Rare' else other).extend([i]*n)
 common.sort(key=lambda i:(rows[i]['Companies'],rows[i]['Ordinary price']),reverse=True); rare.sort(key=lambda i:(rows[i]['Companies'],rows[i]['Ordinary price']),reverse=True)
 groups=[]; held=other[:]; rem=[]
 for i in rare:
  if common:groups.append([i,common.pop(0)])
  else:held.append(i)
 for group in groups:
  while cos(group[1:])<cos(group[:1]) and common:group.append(common.pop(0))
  if cos(group[1:])<cos(group[:1]) or pts(group)>2000:held.extend(group)
  else:rem.append(group)
 groups=rem+[[i] for i in common]
 bins=[]; bp=[]
 for group in sorted(groups,key=pts,reverse=True):
  p=pts(group); idx=next((j for j,v in enumerate(bp) if v+p<=2000),None)
  if idx is None:bins.append(group);bp.append(p)
  else:bins[idx].extend(group);bp[idx]+=p
 banner=set('he ha hc westknight westknightbow galk galkbow gal galbow galbase galguard wood woodbase woodbow sent dw dw2h dwa khaz iron anc ered num numa fountain mil milbow husc huscshield huscbow rider out orc orcbow orc2h orcbase mor morbase warg wargbow wargbase har harbow harc harcbow serp serpc serpcbow mah mahc mahblow mahcblow khand khandbow khandc east eastbase eastbow eastc rhun_light_candidate'.split())
 reserves=c[(c.Policy==policy)&(c.Method==mode)&(c.Region==reg)].set_index('ID').to_dict('index'); n_assigned=0; n_cards=sum(int(v['Copies']) for v in reserves.values()); avail={i:int(v['Copies']) for i,v in reserves.items()}
 for j,ids in enumerate(bins):
  commonids=[i for i in ids if rows[i]['Rarity']=='Common'];rareids=[i for i in ids if rows[i]['Rarity']=='Rare']; assert len(commonids)>=max(1,len(rareids)) and cos(commonids)>=cos(rareids)
  card='';target='';p=pts(ids)
  for i in ['freebanner','darkbanner']:
   target=next((x for x in ids if x in banner),'')
   if target and avail.get(i,0)>0 and p+int(reserves[i]['Cost each'])<=2000:
    avail[i]-=1;n_assigned+=1;card=i;p+=int(reserves[i]['Cost each']);break
  assert p<=2000
  detail.append([policy,mode,reg,j+1,p,' '.join(f'{k}:{v}' for k,v in sorted(collections.Counter(ids).items())),card,target if card else ''])
 assigned=collections.Counter(i for ids in bins for i in ids); assert assigned+collections.Counter(held)==counts
 results.append([policy,mode,reg,len(bins),sum(assigned.values()),len(held),int(g.Host.sum()),n_cards,n_assigned,n_cards-n_assigned,max(bp,default=0)])
cols=['Policy','Method','Region','Candidate bundles','Ordinary formations assigned','Ordinary formations held','Host formations reserved','Strategic card copies','Banner cards assigned','Card copies reserved','Max bundle base points'];pd.DataFrame(results,columns=cols).to_csv(root/'partition_summary.csv',index=False);pd.DataFrame(detail,columns=['Policy','Method','Region','Bundle','Points incl assigned card','Profiles','Card','Target']).to_csv(root/'partition_detail.csv',index=False)
print(pd.DataFrame(results,columns=cols).groupby(['Policy','Method']).sum(numeric_only=True).to_string());print(pd.DataFrame(results,columns=cols).query('`Ordinary formations held`>0').to_string(index=False))
