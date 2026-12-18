"""Conditional whole-formation split and naval capacity sensitivities; no actual fleet approval."""
import json,copy,csv,math,collections
from pathlib import Path
import campaign as c,campaign_tools as t,campaign_session as session,full_campaign as full
R=Path(__file__).resolve().parent;KEY='EVS-Numenorean-relief-expedition-01';s=json.load(open(R/'geography_campaign_state.json'));r=s['reserve_rosters'][KEY];assert r['units']=={'num':3168,'fountain':2160,'numa':3216,'ciryatur':1} and r['engine_profiles']=={'avenger':264,'treb':132}
split=[('Mithlond','Lindon',{'num':44*48,'fountain':30*48,'numa':45*48,'ciryatur':1},{'avenger':29*6,'treb':29*3}),('Lond Daer','Mainland Numenoreans',{'num':22*48,'fountain':15*48,'numa':22*48},{'avenger':15*6,'treb':15*3})]
assert sum((collections.Counter(x[2]) for x in split),collections.Counter())==collections.Counter(r['units']);assert sum((collections.Counter(x[3]) for x in split),collections.Counter())==collections.Counter(r['engine_profiles'])
rows=[];before=session.models(s);parent=before.pop(KEY);s['year']=1700;c.begin(s)
del s['reserve_rosters'][KEY];s['excluded_columns'].remove(KEY)
for obj,sponsor,units,eng in split:
 k=KEY+'-'+obj.replace(' ','-');q=copy.deepcopy(r);q.update(id=k,units=units,models=sum(units.values()),engines=sum(eng.values()),engine_profiles=eng,heroes=['ciryatur'] if 'ciryatur' in units else [],food_rates={p:r['food_rates'][p] for p in units},engine_food=3*sum(eng.values()));s['reserve_rosters'][k]=q;s['excluded_columns'].append(k)
after=session.models(s);new={k:after.pop(k) for k in list(after) if k.startswith(KEY+'-')};assert before==after;assert sum((collections.Counter(v) for v in new.values()),collections.Counter())==collections.Counter(parent);s.pop('conservation',None);snap=session.audit(s)
for obj,sponsor,units,eng in split:
 k=KEY+'-'+obj.replace(' ','-');full.release_reserve(s,k,sponsor,s['campaign_objectives'][obj],reason='isolated conditional manifest test; no actual naval approval');a=s['armies'][k];req=30*c.demand(s,a);near=c.nearby(s,a['hex'],a['faction'],c.adjacency(s));ds=[(d,p) for d,p in s['depots'].items() if p['hex'] in near and c.access(s,a['faction'],p['owner'],'supply')];stock=sum(p['stock'] for d,p in ds);cap=sum(p['modules']*c.MODULE for d,p in ds);avail=sum(min(p['modules']*c.MODULE,p['stock']+p['market_left']) for d,p in ds);rows.append([obj,k,c.count(a),a['engines'],c.demand(s,a),req,stock,avail,cap,';'.join(d for d,p in ds)])
assert session.audit(s)==snap and KEY not in s['reserve_rosters'] and all(k not in s['reserve_rosters'] for k in new)
try:full.release_reserve(s,KEY,'Lindon',s['campaign_objectives']['Mithlond'],reason='duplicate')
except ValueError:pass
else:raise AssertionError('duplicate accepted')
assert sum(x[2] for x in rows)==8545 and sum(x[3] for x in rows)==396 and sum(x[4] for x in rows)==9733
print('split',rows)
fleet=[]
for people in [9733,11581,11845]:
 for berth in [50,100,150,200]:
  tship=math.ceil(people/berth)
  for days in [30,60,90]:
   for cap in [25,50,100]:
    crew=20; kg=3.85*days; cargo=math.ceil((people+tship*crew)*kg/(cap*1000-crew*kg));totalcrew=(tship+cargo)*crew;mass=(people+totalcrew)*kg/1000;assert mass<=cargo*cap+1e-9
    fleet.append([people,berth,days,cap,tship,cargo,tship+cargo,totalcrew,round(mass,3)])
with open(R/'v43h_relief_split.csv','w',newline='') as f:csv.writer(f).writerows([['Destination','ID','Models','Engines','Daily SP','Monthly SP','Nearby stock','Nearby stock plus market','Nearby storage','Eligible depot IDs']]+rows)
with open(R/'v43h_fleet.csv','w',newline='') as f:csv.writer(f).writerows([['Embarked troops and support','Passenger berths per ship','Unresupplied days','Store cargo tonnes per ship','Passenger vessels','Dedicated store vessels','Total vessels','Crew','Stores and water tonnes']]+fleet)
print('fleet',len(fleet),[x for x in fleet if x[0]==9733 and x[1]==100 and x[3]==50])
