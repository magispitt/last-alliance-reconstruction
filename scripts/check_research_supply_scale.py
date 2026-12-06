from research_supply_transactions import load,plan,replay
from decimal import Decimal
from pathlib import Path
import csv,json,sys,math
root=Path(sys.argv[1])
mapfile=root/'301/map/lower_anduin_map_GAMEPLAY.json'
h=root/'301/hex_resource_ledger.csv';s=root/'301/sector_resource_ledger.csv'
def rescale(preset,access,scale,remove_core=False):
    m,l=load(mapfile,h,s,preset,access)
    with h.open(newline='') as f:hexrows=[r for r in csv.DictReader(f) if r['preset']==preset]
    with s.open(newline='') as f:sectors=[r for r in csv.DictReader(f) if r['preset']==preset]
    for r in sectors:
        sector=r['sector_id'];ids=sorted(x['hex_id'] for x in hexrows if x['sector_id']==sector)
        total=int(Decimal(r['source_grain_t_CONDITIONAL'])*scale*1000)*access//100
        if remove_core and sector in ('MO01','MO02'):total=0
        frac=Decimal(r['nominal_mapped_area_km2_GAMEPLAY'])/(Decimal(r['source_area_km2'])*scale)
        on=int(total*frac);l['reserves'][sector]['kg']=total-on
        if ids:
            q,rem=divmod(on,len(ids))
            for i,id in enumerate(ids):l['stocks'][id]['kg']=q+(i<rem)
        assert sum(l['stocks'][id]['kg'] for id in ids)+l['reserves'][sector]['kg']==total
    return m,l
rows=[]
for preset in ('Minimal','Central','Maximal'):
 for access in (0,1,5):
    assert rescale(preset,access,1)==load(mapfile,h,s,preset,access)
for scale in (1,4):
 for access in (1,5):
  for f,t,n in [('Gondor','I2026-C121-R085',109567.09205286398),('Mordor','I2026-C136-R080',233410/2)]:
   for core in ([False,True] if f=='Mordor' else [False]):
    m,l=rescale('Central',access,scale,core);control={t['id']:t['initial_occupation'] for t in m['tiles']}
    for cap in (1000000,3000000):
     d={t:math.ceil(n*.85*30)};r=plan(m,l,f,control,t,d,600000,cap);replay(m,l,f,control,t,d,600000,cap,r)
     rows.append(dict(scale=scale,access=access,faction=f,core_removed=core,entry_cap=cap,demand_kg=r['demand_kg'],delivered_kg=r['delivered_kg'],supported=r['delivered_kg']/25.5))
print(json.dumps(rows,indent=2))
