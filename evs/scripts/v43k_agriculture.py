"""Source-cohort output elasticity and inverse land/seasonal labour tests; no baseline change."""
import pathlib,csv,collections as C,math
R=pathlib.Path(__file__).resolve().parent
exec(compile((R/'v43j.py').read_text().split('s=state();old=')[0],str(R/'v43j.py'),'exec'))
s=state();em=s['economic_model'];market=C.Counter();data=C.defaultdict(C.Counter)
for d in s['depots'].values():market[d['owner']]+=d['market']
for r in source:
 if r['eligibility']!='included':continue
 a,h,t,sa=r['account_actor'],r['hex'],r['primary_claim'],r['source_actor'];v=data[a,sa];v['p']+=float(r['population']);cell=s['hexes'][h]
 if cell.get('owner')==t and (cell.get('controller')==t or (a=='Calenardhon allies' and cell.get('controller')==a)):
  v['g']+=.7*float(r['grain_t'])*1000/.85;v['v']+=float(r['value_tgve'])*1000/.85*(1 if r['compatible_source']=='True' else .5)
rows=[];summary=[]
for scope in ['two','all']:
 for alpha in [0,.25,.5,.75,1]:
  for weather in [.75,1,1.25]:
   ac=C.defaultdict(C.Counter)
   for (a,sa),v in data.items():
    f=target[sa]/full[sa] if scope=='all' or sa in ('Harad','Northern Orcs') else 1
    ac[a].update(p=v['p']*f,g=v['g']*f**alpha*(weather if sa in ('Harad','Northern Orcs','White Mountains and Calenardhon') else 1),v=v['v']*f**alpha)
   ss=[0,0,0]
   for a,v in sorted(ac.items()):
    pop=round(v['p']);g=round(v['g']);need=round(pop*em['civilian_cereal_t_per_resident_year']*1000/em['ration_kg']);df=max(0,math.ceil((need-g)/12));mk=min(market[a],max(0,math.floor((g-need)/12*em['market_fraction'])));ss=[ss[0]+pop,ss[1]+df,ss[2]+mk];rows.append([scope,alpha,weather,a,pop,g,need,df,mk,round(v['v']*.0225)])
   summary.append([scope,alpha,weather,*ss])
for name,header,v in [('elasticity','Scope,Output elasticity,Harvest multiplier for three divergent sources,Actor,Population,Annual grain rations,Annual civilian cereal need,Monthly deficit,Monthly military market,Annual military income proxy',rows),('elasticity_summary','Scope,Output elasticity,Harvest multiplier for three divergent sources,Total population,Monthly sum cereal deficits,Monthly sum military market',summary)]:
 with open(R/f'v43k_{name}.csv','w',newline='') as f:csv.writer(f).writerows([header.split(',')]+v)
print('Harad at normal harvest',[(x[1],x[5],x[7],x[8]) for x in rows if x[0]=='two' and x[2]==1 and x[3]=='Harad']);print('All normal',[(x[1],x[4],x[5]) for x in summary if x[0]=='all' and x[2]==1]);print('total',len(rows))
p=3579080;usable=671528790*.85/1000;lab=[]
for y in [.4,.49,.73]:
 for keep in [.5,.56,.7]:
  a=usable/(keep*y)
  for days in [31,49.421]:
   for harvest in [30,45]:lab.append([y,keep,days,harvest,round(a),round(a*days/240),round(a*15/harvest),round(100*a*15/harvest/p,3)])
with open(R/'v43k_harad_labour.csv','w',newline='') as f:csv.writer(f).writerows([['Gross t per hectare','Gross retained usable share','Annual person days per cultivated ha','Harvest days window','Required cultivated ha','240-day annual worker equivalent','15 days per ha peak harvest workers','Peak workers pct of population']]+lab)
