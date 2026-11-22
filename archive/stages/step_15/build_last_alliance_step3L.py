#!/usr/bin/env python3
"""Step 3L. Historically sourced output-structure first shots, not a factual GDP census.
USAGE: python build_last_alliance_step3L.py --root /path/to/archive-unpacked --out /tmp/results
Dependencies: Python stdlib. Spreadsheet built separately with artifact_tool.
"""
import csv, collections, json, math, pathlib, argparse, hashlib, zipfile, os
P=pathlib.Path
ROOT=P(os.getenv('LA_STEP3K_ROOT','/mnt/data/LA_Step3K_First_Historical_Shots'))
OUT=P(os.getenv('LA_STEP3L_OUT','/mnt/data/LA_Step3L_All_Production_First_Shots'))
CATS=['cereal','other_field_crops','orchards_vineyards','livestock','forestry','fishing_hunting','mining','food_processing','textiles_leather','other_manufacturing','construction','trade_finance','transport_shipping','housing_domestic','public_other_services']
FACTIONS=['Gondor','Arnor','Lindon','Imladris','Greenwood','Lorinand','Khazad-dum','Mordor','Umbar','Harad','Khand','Rhun']
GOOD={'Gondor','Arnor','Lindon','Imladris','Greenwood','Lorinand','Khazad-dum'}
EVIL={'Mordor','Umbar','Harad','Khand','Rhun'}
def align(owner):return 'Good / Last Alliance' if owner in GOOD else ('Evil / Sauron-aligned' if owner in EVIL else ('Independent' if owner=='Independent' else 'Unassigned'))
def read(name):return list(csv.DictReader(open(ROOT/'results'/name,encoding='utf-8-sig')))
def write(name,rows,keys=None):
 p=OUT/name;p.parent.mkdir(exist_ok=True,parents=True)
 if not keys:keys=list(rows[0])
 with open(p,'w',encoding='utf-8-sig',newline='') as f:
  w=csv.DictWriter(f,fieldnames=keys,extrasaction='ignore');w.writeheader();w.writerows(rows)
 return p
SOURCES={
 'ENG1381':('England 1300s agriculture + England 1381 GDP, Sweden 1835 secondary detail','1300s / 1381 / Sweden 1835','https://ora.ox.ac.uk/objects/uuid%3A7492273c-857d-45b4-9702-3716fca15418/files/rj9602229v','Composite of historic crop/pastoral shares, England GDP shares; Swedish craft/service composition and forestry/fishing; 1381 England may not represent Eriador'),
 'SWEDEN1835':('Sweden historical national accounts','1835','https://www.historia.se/SPEH12.pdf?origin=publication_detail','Relative gross value added by source sector; later institutions and human settlement; Swedish vegetable produce not exactly cereals'),
 'NORWAY1835':('Norway historical national accounts, split farming into crop/animal by comparative Nordic table','1835','https://www.norges-bank.no/contentassets/ce8120e0663146128a7df50da4d9e189/workingpaper_gdp-by-industry-1830-1930.pdf?ft=.pdf&v=09032017123509','Historical Norwegian goods/services output; different coastal/Alpine ecology and industry; additional Norway split from Edvinsson 1835'),
 'ITALY1861':('Italy national accounts 1861 + Italian farm composition 1891 + Norway primary split','1861 / 1891 / Norway1835','https://academic.oup.com/edited-volume/28378/chapter/215290589','Italian 1891 farm shares are gross output, 1861 are GVA; Norway forestry/fisheries partition is an extra analogy; later than Roman/Gondor'),
 'MONGOLIA1992':('Mongolia 1992 crop-to-livestock gross output + Sweden 1835 nonfarm structure','1992 / 1835','https://www.elibrary.imf.org/view/journals/002/1997/092/article-A001-en.xml','Modern gross livestock/crop ratio is not ancient Khand; nonfarm structure from Sweden 1835; high uncertainty'),
 'ARCTIC1937':('Polar Inuit population density + East Greenland diet + Norway 1835 nonhunting structure','Late 19th c / 1936-37 / Norway1835','https://gwern.net/doc/sociology/2022-boyd.pdf','Hunting-food equivalent derived from density and caloric consumption; whole-economy ratios from 1835 Norway extremely tenuous, no market-price evidence')
}
# All values within a profile are historical nominal value-added components in compatible source units
# (except MONGOLIA mixed-year and ITALY historical composite, documented in profile notes).
# All ratios are normalized to one unit of the historical analogue's cereal/crop anchor.
SWEDEN={
 'cereal':1.61, 'other_field_crops':0.0, 'orchards_vineyards':0.0, 'livestock':0.96,
 'forestry':0.54,'fishing_hunting':0.02,'mining':0.16,
 'food_processing':0.54,'textiles_leather':0.60,'other_manufacturing':0.31,
 'construction':0.31,'trade_finance':0.38+0.04+0.03,
 'transport_shipping':0.12+0.20+0.01,
 'housing_domestic':0.29+0.48,
 'public_other_services':0.09+0.38 }
# 1835 Norwegian nominal GDP 1000 kroner as recorded in bank's detailed industry table.
# Agriculture output split from Nordic comparative national accounts vegetable1.09, animal1.02.
NORWAY={
 'cereal':51569*(1.09/(1.09+1.02)), 'livestock':51569*(1.02/(1.09+1.02)),
 'other_field_crops':0,'orchards_vineyards':0,
 'forestry':14150,'fishing_hunting':7223+499,'mining':2800,
 'food_processing':19000*(0.54/(0.54+0.60+0.31)),
 'textiles_leather':19000*(0.60/(0.54+0.60+0.31)),
 'other_manufacturing':19000*(0.31/(0.54+0.60+0.31)),
 'construction':8000,'trade_finance':12612+2868,
 'transport_shipping':8603+6200,
 'housing_domestic':19430+9783,
 'public_other_services':4008+1877+3568+4205+4772}
# Italy A+F+fish combined1851m? 1861 reported 8,615,517; split by Norwegian historical primary sector proportions.
italy_ag=8615517
nor_primary=51569+14150+7223+499
italy_farm=italy_ag*51569/nor_primary
italy_wood=italy_ag*14150/nor_primary
italy_fish=italy_ag*(7223+499)/nor_primary
# Italian 1891 shares (% of gross FARM product) 19.7 wheat+9.7 other cereal/pulses, 9.6 other field crops;
# 34.6 wine olives other trees; livestock 23.4; cocoons 3.1 artisan raw products.
# division by 100.1 due published rounded components.
italy_norm=29.4+9.6+34.6+23.4+3.1
ITALY={
 'cereal':italy_farm*29.4/italy_norm, 'other_field_crops':italy_farm*9.6/italy_norm,
 'orchards_vineyards':italy_farm*34.6/italy_norm,
 'livestock':italy_farm*23.4/italy_norm,
 'forestry':italy_wood,'fishing_hunting':italy_fish,'mining':25189,
 'food_processing':2080548*(0.54/(0.54+0.60+0.31)),
 'textiles_leather':2080548*(0.60/(0.54+0.60+0.31)),
 'other_manufacturing':2080548*(0.31/(0.54+0.60+0.31)),
 'construction':199769+2237,
 'trade_finance':672819+6631,
 'transport_shipping':238015,
 'housing_domestic':864378,
 'public_other_services':162144}
# England 1381 agriculture 45.5, industry 28.8, services25.7 GDP shares;
# England 1300s agricultural crop 51.2 pastoral 48.8. Split industry + services with
# Sweden1835 detailed shares (same components), add Sweden forest/fish analogues (outside
# 1381 England 3-sector GDP so stated hybrid ratio is not equivalent to 1381 GDP shares).
eng_ag=1/.512
eng_ind=eng_ag*.288/.455
eng_srv=eng_ag*.257/.455
sw_ind={k:SWEDEN[k] for k in ['mining','food_processing','textiles_leather','other_manufacturing','construction']}
sw_srv={k:SWEDEN[k] for k in ['trade_finance','transport_shipping','housing_domestic','public_other_services']}
ENG={'cereal':1.0,'other_field_crops':0.0,'orchards_vineyards':0.0,'livestock':.488/.512,
 'forestry':SWEDEN['forestry']/SWEDEN['cereal'],
 'fishing_hunting':SWEDEN['fishing_hunting']/SWEDEN['cereal']}
for k,v in sw_ind.items():ENG[k]=eng_ind*v/sum(sw_ind.values())
for k,v in sw_srv.items():ENG[k]=eng_srv*v/sum(sw_srv.values())
# Modern Mongolia 1992 statistical gross values agriculture output = 422 crops and 1800 livestock.
# No evidence-based non-farm sector outputs for ancient steppe; borrow measured Swedish 1835 ratios.
MONG={'cereal':1.0,'livestock':1800/422,'other_field_crops':0,'orchards_vineyards':0}
for k in CATS:
 if k not in MONG:MONG[k]=SWEDEN[k]/SWEDEN['cereal']
# Arctic base: anchor is calorie-equivalent food from hunting; use observed Norway GDP composition
# per fishing+whaling, extremely weak for estimating full hunter gatherer economic structure.
ARCTIC={k: NORWAY[k]/NORWAY['fishing_hunting'] for k in CATS}
ARCTIC['cereal']=0.0
ARCTIC['other_field_crops']=0.0
ARCTIC['orchards_vineyards']=0.0
ARCTIC['livestock']=0.0
ARCTIC['forestry']=0.0
ARCTIC['fishing_hunting']=1.0
PROFILES={'ENG1381':ENG,'SWEDEN1835':SWEDEN,'NORWAY1835':NORWAY,'ITALY1861':ITALY,'MONGOLIA1992':MONG,'ARCTIC1937':ARCTIC}
for id,p in PROFILES.items():
 assert set(p)==set(CATS),(id,set(CATS)-set(p))
# Define exactly which empirical national/region dataset is transferred to each sub-area.
# Specific overriding sources follow the Step3H/3J historical place and Tolkien settlement context.
NORWAY_IDS=set('LI02 LI03 LI05 IM02 KD01 KD02 KD03 KD04 LO02 GO07 MO03 MO04 NE03 NE09 NE12 NE14 UM01 UM03'.split())
SWEDEN_IDS=set('LI01 AR07 GW01 GW02 GW03 GW04 LO01 NE02 NE07'.split())
ENGLAND_IDS=set('LI04 AR01 AR02 AR03 AR04 AR05 AR06 AR08 GO06 GO08 GO09 GO10 GO11 NE01 NE06 NE08'.split())
ITALY_IDS=set('GO01 GO02 GO03 GO04 GO05 GO12 MO05 UM02 HA01 HA02 HA03 HA04 HA05 NE05 NE10 IM01'.split())
MONGOLIA_IDS=set('MO01 MO02 MO06 MO07 KH01 KH02 KH03 RH01 RH02 RH03 RH04 RH05 NE04 NE13'.split())
ARCTIC_IDS={'NE11'}
# Special case: Mordor volcanic core more like drylands than national economy; documented comparator for productive
# peripheral area still weak, retained in the explicit objection.
# Independent Dorwinion mixed vine agriculture Italy; Entwives garden Italy and enormous counterfactual cereal proxy.
prof_ids={}
for profile,ids in [('NORWAY1835',NORWAY_IDS),('SWEDEN1835',SWEDEN_IDS),('ENG1381',ENGLAND_IDS),('ITALY1861',ITALY_IDS),('MONGOLIA1992',MONGOLIA_IDS),('ARCTIC1937',ARCTIC_IDS)]:
 for s in ids:
  if s in prof_ids:raise ValueError('Duplicate '+s)
  prof_ids[s]=profile
inputrows=read('SA3429_All_74_FIRST_SHOT_Outputs.csv')
sectors={r['sector_id']:r for r in inputrows}
missing=set(sectors)-set(prof_ids);unknown=set(prof_ids)-set(sectors)
if missing or unknown:raise ValueError(('missing',missing,'unknown',unknown))
political=read('SA3429_74_Allocated_By_Preset.csv')
records=[]
for row in political:
 sid=row['sector_id'];pkey=prof_ids[sid];p=PROFILES[pkey];owner=row['owner']
 grain=float(row['first_shot_output_t']) if row['first_shot_output_kind'] in {'wheat_net_seed','barley_net_seed'} else 0.0
 extra={'cereal_mass_t':grain,'hay_t':float(row['first_shot_output_t']) if row['first_shot_output_kind'].startswith('hay') else 0.0}
 if sid=='NE11':
  # Polar Inuit 0.5 persons /100 km2, East Greenland non-trading adult medians: male3268, female2634 kcal/day,
  # reference dry wheat340 kcal per 100g from USDA.
  pop=float(row['alloc_km2'])*0.5/100
  anchor=pop*((3268+2634)/2)*365/3400000
 else: anchor=grain
 # For all other profiles, input key 'cereal' is crop-anchor; normalized to 1.0 for each.
 denom=1.0 if pkey in {'ENG1381','MONGOLIA1992','ARCTIC1937'} else p['cereal']
 values={k:anchor*(p[k]/denom) for k in CATS}
 # No gain from cross-industry double-count: source values are already value added, not gross outputs.
 if pkey=='ARCTIC1937':values['fishing_hunting']=anchor
 if row['first_shot_output_kind']=='hay_not_human_food':
  # Isolated fodder without observed cereal crop production; no comparison monetary output assumed here.
  values={k:0.0 for k in CATS}
 total=sum(values.values())
 if sid=='NE11':firstobj='High-uncertainty hunting-first model: Inuit density/diet plus Norwegian sector ratios are geographically and institutionally mismatched; crop=0 is not no economy.'
 elif pkey=='ITALY1861':firstobj='Composite: Italy 1861 value-added sectors, Italy 1891 gross crop mix, Norway 1835 forestry/fishing share and Sweden 1835 manufacturing split. Not a Roman census.'
 elif pkey=='ENG1381':firstobj='Composite: 1300s English crop/pastoral and 1381 GDP shares; Sweden 1835 supplies subindustry/subservice and add-on forestry/fishing. Cultivation example differs from 1381 national average.'
 elif pkey=='MONGOLIA1992':firstobj='Modern Mongolian 1992 livestock/crop gross ratio and 1835 Swedish nonfarm model; technological and territorial comparability especially weak.'
 elif pkey=='NORWAY1835':firstobj='Norway 1835 national accounts include very different industry/settlement patterns from Elves/Dwarves; mining specializations, shipbuilding and imports underrepresented.'
 else:firstobj='Sweden 1835 historical national accounts; woodland human population and industry may not transfer to Elves, Ents or wilderness.'
 r={'preset':row['political_preset'],'sector_id':sid,'subarea':row['subarea'],'owner':owner,'side':align(owner),
    'allocated_km2':float(row['alloc_km2']),'step3k_original_analogue':row['historical_place'],
    'economic_profile':pkey,'profile_observed_location':SOURCES[pkey][0],'profile_period':SOURCES[pkey][1],
    'historical_source_url':SOURCES[pkey][2],'anchor_crop_t':grain,'hay_t':extra['hay_t'],
    'historical_anchor_tGVE':anchor,'total_value_tGVE':total,'original_objection':row['objection'],'step3L_main_objection':firstobj,
    'transfer_method':'Arctic hunter food caloric benchmark / Norwegian service proportions' if sid=='NE11' else 'Empirical source-sector value-added ratios / source crop-value anchor; no GDP calibration',
    'note':'1 t net-grain proxy treated as value of 1 t wheat. Other outputs are tGVE (monetary proxy), NOT tonnes of commodity.'}
 r.update({k+'_tGVE':values[k] for k in CATS});records.append(r)
keys=['preset','sector_id','subarea','owner','side','allocated_km2','step3k_original_analogue','economic_profile','profile_observed_location','profile_period','historical_source_url','anchor_crop_t','hay_t','historical_anchor_tGVE']+[k+'_tGVE' for k in CATS]+['total_value_tGVE','original_objection','step3L_main_objection','transfer_method','note']
write('SA3429_74_Sector_Economy_By_Preset.csv',records,keys)
profrows=[]
for id,p in PROFILES.items():
 d={'profile':id,'historical_comparison':SOURCES[id][0],'period':SOURCES[id][1],'source_url':SOURCES[id][2], 'scope_warning':SOURCES[id][3]}
 for cat in CATS:
  denom=1 if id in ('ENG1381','MONGOLIA1992','ARCTIC1937') else p['cereal']
  d[cat+'_per_crop_anchor']=p[cat]/denom
 d['total_per_anchor']=sum(p.values())/denom
 profrows.append(d)
write('Historical_Observed_Value_Added_Profiles.csv',profrows)
agg=collections.defaultdict(lambda:collections.defaultdict(float))
for r in records:
 k=(r['preset'],r['owner'])
 for cat in CATS:agg[k][cat]+=r[cat+'_tGVE']
 agg[k]['total']+=r['total_value_tGVE']
 agg[k]['grain']+=r['anchor_crop_t']
 agg[k]['hay']+=r['hay_t']
 agg[k]['km2']+=r['allocated_km2']
fo=[]
for preset in ['Minimal','Central','Maximal']:
 for owner in FACTIONS+['Independent']:
  d=agg[(preset,owner)]
  rec={'preset':preset,'faction':owner,'side':align(owner),'allocated_km2':d['km2'],'first_shot_grain_t':d['grain'],'hay_t':d['hay']}
  rec.update({cat+'_tGVE':d[cat] for cat in CATS});rec['total_value_tGVE']=d['total'];fo.append(rec)
write('Faction_All_Outputs_Min_Central_Max.csv',fo)
side=[]
for preset in ['Minimal','Central','Maximal']:
 for a in ['Good / Last Alliance','Evil / Sauron-aligned','Independent']:
  v=[x for x in fo if x['preset']==preset and x['side']==a]
  d={'preset':preset,'alignment':a,'allocated_km2':sum(x['allocated_km2'] for x in v),'first_shot_grain_t':sum(x['first_shot_grain_t'] for x in v),'hay_t':sum(x['hay_t'] for x in v)}
  d.update({cat+'_tGVE':sum(x[cat+'_tGVE'] for x in v) for cat in CATS});d['total_value_tGVE']=sum(x['total_value_tGVE'] for x in v)
  side.append(d)
write('GOOD_EVIL_INDEPENDENT_All_Presets.csv',side)
ob=[]
for s,raw in sectors.items():
 prof=prof_ids[s];ob.append({'sector_id':s,'faction_step3k':raw['faction_original'],'subarea':raw['subarea'],
 'step3k_land_analogue':raw['historical_place_used'],'new_output_profile':prof,'historic_year':SOURCES[prof][1],
 'source_url':SOURCES[prof][2],'historical_transfer_issue':SOURCES[prof][3],
 'first_land_use_objection':raw['FIRST_OBJECTION'],'second_land_use_objection':raw['SECOND_OBJECTION'],
 'third_land_use_objection':raw['THIRD_OBJECTION'],
 'next_specific_test':('Seek mining district-specific accounts and food imports' if s.startswith('KD') or s in ['NE09','NE14'] else 'Obtain settlement scale or freshwater evidence' if s in ['MO05','RH01','RH02','KH02'] else 'Check climate and product mix against era-specific lore')})
write('74_Region_Specific_Objections.csv',ob)
# Separate physical benchmarks for products that do not turn into national GDP without identifying workshops/working populations.
physical=[
 {'sites':'KD01, NE09, NE14, MO01 (potential comparison)','output':'mining district silver','historical_place':'Kutná Hora, Bohemia','historical_period':'c. 1298–1350','observed_rate':'about 2 tonnes of silver per year per documented district, period average','source_url':'https://www.medievalists.net/2008/12/medieval-crafts-guilds-and-industrial-development-central-western-european-comparison/','status':'Independent physical analogue; not silently added to GDP','objection':'A historic silver mine does not establish mithril, iron or ore output in an invented number of Tolkien mines'},
 {'sites':'LI03, GO04, UM01','output':'large shipyard capacity','historical_place':'Venetian Arsenal','historical_period':'1590','observed_rate':'about 750 craftspeople, 118 light + 18 large galleys finished or under construction (stock, not annual completions)','source_url':'https://www.mpiwg-berlin.mpg.de/sites/default/files/Preprints/P179.pdf','status':'Separate physical comparison; included only via modeled manufacturing/construction sector proxy','objection':'No attested number of yards, shipwrights or annual hulls in Second Age ports'},
 {'sites':'Greenwood, Lorinand, Lindon, Gondor','output':'fleece per sheep','historical_place':'medieval England','historical_period':'1273–1350','observed_rate':'0.735 kg wool annually per sheep','source_url':'https://www.cambridge.org/core/books/british-economic-growth-12701870/agricultural-production/C02F09385E540C9E2A2D3DD47B5B2C1C','status':'Physical coefficient only; sheep numbers unmeasured','objection':'Silvan forest livestock may differ fundamentally from manorial England'},
 {'sites':'NE11 Forochel','output':'traditional food energy and settlement density','historical_place':'Polar Inuit / East Greenland','historical_period':'late 19th century / 1936–37','observed_rate':'0.5 persons per 100 km2; non-trade adult male 3268 kcal/d female 2634 kcal/d; 340 kcal/100g dry wheat','source_url':'https://gwern.net/doc/sociology/2022-boyd.pdf ; https://pmc.ncbi.nlm.nih.gov/articles/PMC8172218/ ; https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg20.pdf','status':'Used in conditional hunter-food anchor; Norwegian economy transfer very weak','objection':'Adult sex ratio assumed equal and whole-territory density transferred from one specific Inuit population'},
 {'sites':'GO04, AR04, MO05','output':'grain mill levy','historical_place':'Southern England','historical_period':'medieval','observed_rate':'one-sixteenth of grain milled as toll','source_url':'https://www.cambridge.org/core/books/british-economic-growth-12701870/agricultural-production/C02F09385E540C9E2A2D3DD47B5B2C1C','status':'Embedded within food processing value-added national accounts; not added separately','objection':'Mill share and share of grain milled commercially remain unknown'}]
write('Physical_Historical_Output_Benchmarks.csv',physical)
# profile portability instructions e.g if user imports older JSON scenario it can edit owner & area without recalculating physical land-use.
config={'method':'historical sector-value-added ratio multiplied by cereal anchor (grain-proxy), not direct local GDP observation',
        'default_border_preset':'Central','alignment_good':sorted(GOOD),'alignment_evil':sorted(EVIL),
        'independents':'Independent not assigned to Good or Evil; various people in the South/East are not intrinsically evil',
        'scenarios':['Minimal','Central','Maximal'], 'source_step3k':str(ROOT), 'categories':CATS,
        'hunter_calorie_reference_kcal_per_t_wheat':3400000,
        'arctic_population_density_person_per_100km2':.5,
        'arctic_intake_kcal_per_day':(3268+2634)/2,
        'warnings':['Cereal first shots sometimes proxies garden land or all agricultural land, not physically observed barley/wheat','Cross-era mixes of value added vs gross farm output and country-level structures','Poor transferability of 1835/1861/1992 analogues to the Second Age','GDP proxy accounts not independently constrained by nonfarm labor estimates','No crowns or population/army desired values used in calibration','Good/Evil is geopolitical alliance shorthand; Haradrim/Easterling peoples not inherently evil']}
(OUT/'MODEL_METHODS.json').write_text(json.dumps(config,indent=2))
qa={'count_sector_ids':len(sectors),'count_sector_records':len(records),'profiles':collections.Counter(prof_ids.values()),'preset_counts':collections.Counter(r['preset'] for r in records)}
for preset in ['Minimal','Central','Maximal']:
 qa[preset]={'grain_from_step3k':sum(float(r['first_shot_output_t']) for r in political if r['political_preset']==preset and r['first_shot_output_kind'] in {'wheat_net_seed','barley_net_seed'}),
    'grain_step3L':sum(r['anchor_crop_t'] for r in records if r['preset']==preset),
    'total_value_tGVE':sum(r['total_value_tGVE'] for r in records if r['preset']==preset),
    'unique_ids':len({r['sector_id'] for r in records if r['preset']==preset})}
 assert abs(qa[preset]['grain_from_step3k']-qa[preset]['grain_step3L'])<0.01
 assert abs(sum(f['total_value_tGVE'] for f in fo if f['preset']==preset)-qa[preset]['total_value_tGVE'])<.00001
 assert abs(sum(g['total_value_tGVE'] for g in side if g['preset']==preset)-qa[preset]['total_value_tGVE'])<.00001
(OUT/'QA_SUMMARY.json').write_text(json.dumps(qa,indent=2,default=dict))
print(json.dumps(qa,indent=2,default=dict))
