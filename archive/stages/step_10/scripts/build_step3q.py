"""Step 3Q - transparent first-order integration. Standard-library only except optional artifact_tool spreadsheet rendering."""
from pathlib import Path
import csv,json,shutil,hashlib,zipfile,math
ROOT=Path(__file__).resolve().parents[1]
PRIOR=(ROOT/'source_inputs') if (ROOT/'source_inputs'/'SA3429_Factions_Physical_Resources_First_Shot_All_Presets.csv').exists() else Path('/mnt/data/Last_Alliance_Step3P_First_Shot_Physical_Resources_Routes/outputs')
OUT=ROOT/'outputs'
OUT.mkdir(exist_ok=True)
def load(name):
 with open(PRIOR/name,encoding='utf-8-sig',newline='') as f: return list(csv.DictReader(f))
def write(name,rows):
 assert rows
 with open(OUT/name,'w',encoding='utf-8-sig',newline='') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0].keys()));w.writeheader();w.writerows(rows)
def fl(v):return float(v) if v not in (None,'') else None
DAYS_90=90;DAYS_YEAR=365;GRAIN_KG_DAY=.85;PACK26_PER_1K=62;PACK52_PER_1K=375;KIT_T_PER_SOLDIER=.0076
facs=load('SA3429_Factions_Physical_Resources_First_Shot_All_Presets.csv')
coals=load('SA3429_Coalitions_Physical_Resources_First_Shot_All_Presets.csv')
regs=load('SA3429_178_Region_Physical_Resources_First_Shot_All_Presets.csv')
objs=load('74_Region_Cumulative_Objections_Step3L_to_3P_FOR_LATER.csv')
routes=load('Measured_and_Inferred_Corridor_Legs_With_Uncertainty.csv')
routecomps=load('Assembled_Campaign_Route_Comparators_NOT_ACTUAL_ARMY_ROUTES.csv')
assert (len(facs),len(coals),len(regs),len(objs),len(routes),len(routecomps))==(39,9,178,74,12,5)
for name in ('74_Region_Cumulative_Objections_Step3L_to_3P_FOR_LATER.csv',
             'SA3429_178_Region_Physical_Resources_First_Shot_All_Presets.csv',
             'SA3429_Factions_Physical_Resources_First_Shot_All_Presets.csv',
             'SA3429_Coalitions_Physical_Resources_First_Shot_All_Presets.csv',
             'Assembled_Campaign_Route_Comparators_NOT_ACTUAL_ARMY_ROUTES.csv',
             'Measured_and_Inferred_Corridor_Legs_With_Uncertainty.csv'):
 src=PRIOR/name;dest=ROOT/'source_inputs'/name
 if src.resolve()!=dest.resolve():shutil.copyfile(src,dest)

def addon(r):
 muster=fl(r['field_muster_inherited']);h90=fl(r['funded_roman90d_inherited']);h365=fl(r['funded_roman365d_inherited']);cereal=fl(r['step3K_cereals_t_year']);horses=fl(r['step3P_horses_head_analogue'])
 assert h90<=muster+1e-6 and h365<=muster+1e-6
 a=dict(r)
 a.update({
 'step3Q_90d_grain_ration_t_DEMAND':h90*GRAIN_KG_DAY*DAYS_90/1000,
 'step3Q_90d_fraction_annual_harvest_REQUIRED_NOT_SURPLUS':h90*GRAIN_KG_DAY*DAYS_90/1000/cereal if cereal else '',
 'step3Q_365d_grain_ration_t_DEMAND':h365*GRAIN_KG_DAY*DAYS_YEAR/1000,
 'step3Q_365d_fraction_annual_harvest_REQUIRED_NOT_SURPLUS':h365*GRAIN_KG_DAY*DAYS_YEAR/1000/cereal if cereal else '',
 'step3Q_26mi_packhorses_IF_ALL_LAND_90d_force':h90*PACK26_PER_1K/1000,
 'step3Q_52mi_packhorses_IF_ALL_LAND_90d_force':h90*PACK52_PER_1K/1000,
 'step3Q_packhorses26_as_fraction_GROSS_HERD_NOT_USABLE':h90*PACK26_PER_1K/1000/horses if horses else '',
 'step3Q_packhorses52_as_fraction_GROSS_HERD_NOT_USABLE':h90*PACK52_PER_1K/1000/horses if horses else '',
 'step3Q_roman_iron_kit_t_90d_DEMAND':h90*KIT_T_PER_SOLDIER,
 'step3Q_7yr_stationary_ration_t_IF_365d_FORCE_HELD':h365*GRAIN_KG_DAY*DAYS_YEAR*7/1000,
 'step3Q_deployment_certainty':'CONDITIONAL recruitment/fiscal comparator ONLY; real army size unresolved (requisitionable surplus, equipment stock, military remounts, route capacity, commanders and recruitment institution unknown)',
 'step3Q_fixed_annual_attrition_applied':'NO',
 })
 return a
facsq=[addon(r) for r in facs]
coalsq=[addon(r) for r in coals]
# Preserve all source columns and append scenario-level ration and pack-animal demands
regq=[]
for r in regs:
 a=dict(r);h90=fl(a['roman_all_in_vs_step3M_field_comparator_90d']);h365=fl(a['roman_all_in_vs_step3M_field_comparator_365d']);
 cereal=fl(a['step3K_grain_t']);herd=fl(a.get('step3P_horses_head_analogue'))
 a.update({
 'step3Q_90d_grain_ration_t_DEMAND':h90*.85*90/1000,
 'step3Q_90d_fraction_annual_harvest_REQUIRED_NOT_SURPLUS':h90*.85*90/1000/cereal if cereal else '',
 'step3Q_365d_grain_ration_t_DEMAND':h365*.85*365/1000,
 'step3Q_365d_fraction_annual_harvest_REQUIRED_NOT_SURPLUS':h365*.85*365/1000/cereal if cereal else '',
 'step3Q_26mi_packhorses_IF_ALL_LAND_90d_force':h90*.062,
 'step3Q_52mi_packhorses_IF_ALL_LAND_90d_force':h90*.375,
 'step3Q_packhorses26_as_fraction_GROSS_HERD_NOT_USABLE':h90*.062/herd if herd else '',
 'step3Q_roman_iron_kit_t_90d_DEMAND':h90*.0076,
 'step3Q_fixed_annual_attrition_applied':'NO',
 'step3Q_route_arrival_status':'UNCONFIRMED; inherited sector route hypothesis is NOT a verified troop itinerary',
 })
 regq.append(a)

# separate what-if sensitivity, not assumed available in any claimed result
sens=[]
for r in coalsq:
 for share in (0.001,0.0025,0.01,0.05):
  cap=fl(r['step3K_cereals_t_year'])*share*1000/(.85*90)
  funded=fl(r['funded_roman90d_inherited'])
  sens.append({'preset':r['preset'],'alignment':r['alignment'],'illustrative_access_to_GROSS_annual_cereal_harvest':share,
      'hypothetical_grain_only_capacity_90d_soldiers':cap,
      'min_inherited_recruitment_finance_and_HYPOTHETICAL_grain':min(funded,cap),
      'classification':'SENSITIVITY ONLY, not historical procurement or accessible food; no transport/fodder/civilian balance'})
phases=[]
lookup={(r['preset'],r['faction']):r for r in facsq}
side={(r['preset'],r['alignment'].split(' /')[0]):r for r in coalsq}
for preset in ('Minimal','Central','Maximal'):
 g=side[(preset,'Good')];e=side[(preset,'Evil')]; gon=lookup[(preset,'Gondor')];mod=lookup[(preset,'Mordor')]
 for yr,ph,gs,es,good_src,evil_src,ndays,notes in [
  ('S.A. 3429','Initial invasion: Gondor versus Mordor alone','Gondor','Mordor',gon,mod,90,'Mordor-only force; not evidence allies absent; Gondor defensive local force is not necessarily entirely committed'),
  ('S.A. 3429','Initial invasion: Gondor versus ALL Evil-aligned potential','Gondor','All aligned',gon,e,90,'Unrealistically generous coalition upper comparator; allies may not have mobilized, arrived, or obeyed Sauron'),
  ('S.A. 3434','Dagorlad: fully assembled hypothetical coalitions','All Good','All Evil',g,e,90,'Potential finance/recruitment only; arrival by faction and supply unreconciled'),
  ('S.A. 3434–3441','Barad-dur siege: steady annual military establishment','All Good','All Evil',g,e,365,'Annualized force; cannot infer 7-year continuous deployment, losses, replacements or blockading fraction')
 ]:
  gg=fl(good_src['funded_roman90d_inherited' if ndays==90 else 'funded_roman365d_inherited']);ee=fl(evil_src['funded_roman90d_inherited' if ndays==90 else 'funded_roman365d_inherited'])
  phases.append({'preset':preset,'date':yr,'event':ph,'Good_component':gs,'Evil_component':es,'days':ndays,'Good_historical_funded_recruitment_COMPARATOR':gg,'Evil_historical_funded_recruitment_COMPARATOR':ee,
 'Good_to_Evil_ratio':gg/ee if ee else '', 'Good_cereal_t_REQUIREMENT':gg*.85*ndays/1000, 'Evil_cereal_t_REQUIREMENT':ee*.85*ndays/1000,
 'status':'NOT DEPLOYED ARMY SIZE; no actual stock, overseas shipment, marching arrival, military effectiveness or fighting losses modeled', 'notes':notes})
obq=[]
for r in objs:
 a=dict(r); a['step3Q_integrated_first_order_objection']='Historical muster and Roman-budget ceilings are incompatible institutional analogues for several factions; no demonstrated military surplus, transport and recruitment system, equipment inventories, political loyalties or simultaneous arrival. Cereal shares are demands, not supplies. Soldier-years cannot establish fixed siege garrisons. No fixed annual attrition. Nonhuman demographics retained for full second-order revision.'
 obq.append(a)
sources=[
 {'label':'Ancient Roman grain-ration comparison','URL':'https://brill.com/display/book/9789004687189/BP000017.pdf','status':'0.85 kg/day reported by Roth (other contemporary estimates 0.687-0.83 kg), used as historical reference'},
 {'label':'Second Age timeline','URL':'https://encyclopedia-of-arda.com/chronicle.html?c=The+War+of+the+Alliance&endage=2&endyear=3441&startage=2&startyear=3429','status':'3429 initial assault; 3430 Alliance; 3431 Imladris assembly; 3434 Dagorlad and beginning siege; 3441 end'},
 {'label':'Prior Step 3P research source inventory','URL':'source_previous_checkpoint/Last_Alliance_SA3429_Step3P_Physical_Resources_Routes_FIRST_SHOT_SELF_CONTAINED.zip','status':'Historical citations, routes, sources, objections and entire inherited model in preceding ZIP'},
]
write('SA3429_39_Faction_First_Order_Integrated.csv',facsq)
write('SA3429_9_Coalition_First_Order_Integrated.csv',coalsq)
write('SA3429_178_Region_First_Order_Integrated.csv',regq)
write('SA3429_Four_Campaign_Phases_Three_Presets.csv',phases)
write('Gross_Harvest_Access_Illustrative_Sensitivity_NOT_Actual_Surplus.csv',sens)
write('74_Cumulative_Objections_Through_3Q_For_Later.csv',obq)
write('Integrated_First_Order_Source_Notes.csv',sources)
assert len(phases)==12 and len(sens)==36 and len(obq)==74
for x in coalsq:
 s=[y for y in facsq if y['preset']==x['preset'] and y['alignment']==x['alignment']]
 for k in ('funded_roman90d_inherited','funded_roman365d_inherited','step3K_cereals_t_year','step3Q_90d_grain_ration_t_DEMAND','step3Q_365d_grain_ration_t_DEMAND'):
  assert abs(sum(float(y[k]) for y in s)-float(x[k]))<.0001,(k,x['preset'],x['alignment'])
assert all(r['step3Q_fixed_annual_attrition_applied']=='NO' for r in regq)
check={'regions':len(regq),'factions':len(facsq),'coalitions':len(coalsq),'objections':len(obq),'phase_scenarios':len(phases),'access_sensitivities':len(sens),'no_active_fixed_attrition':True,'all_inherited_records_preserved':True,'subregions':len(set(r['sector_id'] for r in regq)),'central':{a.split(' /')[0]:{'90d':next(float(r['funded_roman90d_inherited']) for r in coalsq if r['preset']=='Central' and r['alignment']==a),'365d':next(float(r['funded_roman365d_inherited']) for r in coalsq if r['preset']=='Central' and r['alignment']==a)} for a in sorted(set(r['alignment'] for r in coalsq))}}
(OUT/'QA_SUMMARY.json').write_text(json.dumps(check,indent=2),encoding='utf-8')
print(json.dumps(check,indent=2))
