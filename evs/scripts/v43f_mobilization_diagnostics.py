"""Fiscal proportional-share and opening home-depot-only diagnostics; no mobilisation order."""
import pandas as pd,json,math,sys
from pathlib import Path
root=Path(sys.argv[1])
r=pd.read_csv(root/'integrated_results.csv');f=pd.read_csv(root/'economic_review/v42/faction_summary.csv');f=f[(f.Method=='Manpower first')&(f.Scope=='Ordinary opening capacity')].set_index('Faction')
g=r.groupby(['Policy','Method','Faction'])[['Points','Personnel','Annual SP','Horse requirement']].sum().reset_index();g['Budget']=g.Faction.map(f['v39 annual military income SP (unchanged)']);assert g.Budget.notna().all()
for a in [0.25,.5,1]:
 for day in [90,180,365]:
  g[f'share_{a}_{day}']=(g.Budget*a/(g['Annual SP']*day/365)).clip(upper=1);g[f'people_{a}_{day}']=(g.Personnel*g[f'share_{a}_{day}']).astype(int)
g.to_csv(root/'mobilization.csv',index=False)
s=json.load(open(root/'geography_campaign_state.json')); p=pd.read_csv(root/'opening_candidate.csv');rows=[]
for (f,site),x in p.groupby(['Runtime faction','Home hex']):
 dd=[d for d in s['depots'].values() if d['hex']==site and d['owner']==f]; daily=int(x['Candidate ordinary daily SP'].sum());stock=sum(d['stock'] for d in dd);market=sum(d['market'] for d in dd);capacity=sum(d['modules']*100000 for d in dd);before=stock+sum(min(d['market'],d['modules']*100000-d['stock']) for d in dd);rows.append([f,site,int(x['Candidate ordinary personnel'].sum()),daily,stock,market,capacity,before,30*daily,round(before/(30*daily),4) if daily else 1,math.ceil(daily*30/100000),stock/daily if daily else None])
a=pd.DataFrame(rows,columns=['Faction','Hex','Ordinary people','Daily SP','Initial stock','Market','Capacity','Pre-turn local max stock after buy','30-day demand','Coverage ratio upper bound local only','Modules needed for 30d demand','Stock days']);a.to_csv(root/'depot_readiness.csv',index=False)
print(g.groupby(['Policy','Method'])[[x for x in g.columns if x.startswith('people_')]].sum().to_string())
print('local 30d shortfall sites',sum(a['Coverage ratio upper bound local only']<1),'of',len(a))
