"""Reproducible evidence-bounded Stage 4D operational integration.
Uses ONLY the frozen Step3Q, census A2, C2 and Step3P source snapshots.
Does not invent battlefield attendance fractions, surplus or army size.
"""
from pathlib import Path
import csv, json, math, shutil, hashlib
ROOT=Path(__file__).resolve().parents[1]
OUTPUT=ROOT/'outputs'; SOURCE=ROOT/'sources'
O=Path('/mnt/data')
P_C2=O/'Last_Alliance_Round_C2_Procurement_Logistics'/'outputs'
P_A2=O/'Last_Alliance_Round_A_Evidence_Corrections'/'outputs'
P_Q=O/'Last_Alliance_Step3Q_First_Order_Integrated'/'outputs'
P_P=O/'Last_Alliance_Step3P_First_Shot_Physical_Resources_Routes'/'outputs'
SOURCES={
 'C2_factions':P_C2/'39_Faction_C2_Procurement_Comparisons.csv',
 'C2_coalitions':P_C2/'9_Coalition_C2_Procurement_Comparisons.csv',
 'A2_factions':P_A2/'39_Faction_RoundA2_Comparison.csv',
 'Step3Q_factions':P_Q/'SA3429_39_Faction_First_Order_Integrated.csv',
 'Step3Q_phases':P_Q/'SA3429_Four_Campaign_Phases_Three_Presets.csv',
 'Step3P_routes':P_P/'Assembled_Campaign_Route_Comparators_NOT_ACTUAL_ARMY_ROUTES.csv',
 'Step3P_route_legs':P_P/'Measured_and_Inferred_Corridor_Legs_With_Uncertainty.csv'
}
for key,path in list(SOURCES.items()):
 snapshot=SOURCE/(key+'.csv')
 if snapshot.exists():
  SOURCES[key]=snapshot
 else:
  assert path.exists(),f'Missing source input {key}: {path}'
  shutil.copy2(path,snapshot)
  SOURCES[key]=snapshot

def read(path):
 with open(path,encoding='utf-8-sig',newline='') as fp:return list(csv.DictReader(fp))
def save(name,rows,fields=None):
 if not rows: raise ValueError(name)
 path=OUTPUT/name
 with path.open('w',encoding='utf-8',newline='') as fp:
  cw=csv.DictWriter(fp,fieldnames=fields or list(rows[0].keys()),extrasaction='ignore');cw.writeheader();cw.writerows(rows)
 return path

def asfloat(r,key):return float(r[key])
def normalize(s):return {'Rhun':'Rhûn','Khazad-dum':'Khazad-dûm','Lorinand':'Lórinand'}.get(s,s)

c2={(r['preset'],normalize(r['faction'])):r for r in read(SOURCES['C2_factions'])}
a2={(r['preset'],normalize(r['owner'])):r for r in read(SOURCES['A2_factions'])}
q={(r['preset'],normalize(r['faction'])):r for r in read(SOURCES['Step3Q_factions'])}
assert len(c2)==len(a2)==len(q)==39
GOOD=['Gondor','Arnor','Lindon','Imladris','Greenwood','Lórinand','Khazad-dûm']
EVIL=['Mordor','Umbar','Harad','Khand','Rhûn']
allf=GOOD+EVIL+['Independent']
PRESETS=['Minimal','Central','Maximal']
LORE={
 'Gondor':('3429: Anárion defends Osgiliath and Minas Anor','3434: Gondor/Isildur/Anárion aligned; share of troops unknown','Siege: Anárion killed 3440; surviving numbers unknown'),
 'Arnor':('3429: northern kingdom exists; no complete expedition established','3434: Elendil leads western host; exact contingent unknown','Siege: Elendil killed 3441; surviving numbers unknown'),
 'Lindon':('3429: Gil-galad not yet combined in 3430 Alliance','3434: Gil-galad leads host; exact Lindon share unknown','Siege: Gil-galad killed 3441; surviving numbers unknown'),
 'Imladris':('3429: Elrond resident; no distinct field force attested','3434: assembly at Imladris, Elrond present; local soldier share unknown','Siege: Elrond present; local soldier share unknown'),
 'Greenwood':('3429: no southern theater commitment quantified','3434: Oropher and Thranduil bring Silvan host','War: Oropher killed; two thirds of host lost over war'),
 'Lórinand':('3429: no southern theater commitment quantified','3434: Amdír Silvan host present','Dagorlad: Amdír and more than half his host perish'),
 'Khazad-dûm':('3429: participation in initial invasion not established','3434: Durin folk fight against Sauron; few Dwarves fight on either side','Siege: exact continuing contingent unknown'),
 'Mordor':('3429: Sauron attacks Gondor; force size unknown','3434: Sauron host defeated at Dagorlad; force size unknown','Siege: Barad-dûr defended; defenders and field survivors unknown'),
 'Umbar':('3429: individual participation not attested by name','3434: individual field host not attested by name','Siege: participation unknown'),
 'Harad':('3429: individual participation not attested by name','3434: individual field host not attested by name','Siege: participation unknown'),
 'Khand':('3429: individual participation not attested by name','3434: individual field host not attested by name','Siege: participation unknown'),
 'Rhûn':('3429: individual participation not attested by name','3434: individual field host not attested by name','Siege: participation unknown'),
 'Independent':('3429: not assigned to either camp','3434: not automatically available to either camp; Oathbreakers refused','Siege: no automatic combat force')
}
PRIMARY='https://martijn.coppoolse.com/books/paragraph/56354'
TIMELINE='https://www.encyclopedia-of-arda.com/chronicle.html?endage=2&endyear=3441&startage=2&startyear=3429'
WAR='https://tolkiengateway.net/wiki/War_of_the_Last_Alliance'
OPHER='https://tolkiengateway.net/wiki/Oropher'
Factions=[]
for preset in PRESETS:
 for faction in allf:
  rowc=c2[(preset,faction)];rowa=a2[(preset,faction)];rowq=q[(preset,faction)]
  raw=float(rowq['funded_roman365d_inherited'])
  old=float(rowa['original_population']);new=float(rowa['italy_adjusted_population'])
  updated=raw*new/old if old else 0
  pop=float(rowa['italy_adjusted_population']);roman90=float(rowa['italy_adjusted_roman90'])
  historical=float(rowa['italy_adjusted_field_muster'])
  alt={int(t):pop/(5*t) if faction in ('Khand','Rhûn') else roman90 for t in (6,3,2)}
  if faction in GOOD:al='Good / Last Alliance'
  elif faction in EVIL:al='Evil / Sauron-aligned'
  else: al='Independent'
  a,b,c=LORE[faction]
  Factions.append(dict(preset=preset,faction=faction,alignment=al,population_A2_reference=pop,
   population_original=old,field_muster_A2_reference=historical,roman90_A2_not_deployment=roman90,
   roman365_Q_original_not_deployment=raw,roman365_A2_population_scaled_derived=updated,
   KH_RH_6tent_institutional_test=alt[6],KH_RH_3tent_institutional_test=alt[3],KH_RH_2tent_institutional_test=alt[2],
   cereal_t_y_frozen=float(rowc['cereal_step3K_t_year_FROZEN']),
   soldier_grain_90d_t_demand=roman90*.85*90/1000,
   soldier_grain_365d_t_demand=updated*.85*365/1000,
   status3429=a,status3434=b,status3441=c,deployable_or_attending_troops='UNKNOWN',
   maximum_requisitionable_supply='UNKNOWN',source_lore=WAR,source_method='Step3Q + RoundA2 + Step4C2; de la Vaissiere source for historical tent arrangements'))
save('39_Faction_D_Operational_Evidence_and_Comparators.csv',Factions)
by={(r['preset'],r['faction']):r for r in Factions}

def sumf(preset,who,k):return sum(float(by[(preset,n)][k]) for n in who)
CASES=[
 ('3429: Gondor versus Mordor',3429,'Gondor', 'Mordor only','roman90_A2_not_deployment', 'roman90_A2_not_deployment', 90,'Attested opposing polities; neither force count established'),
 ('3429: Gondor versus all aligned',3429,'Gondor', 'All Evil','roman90_A2_not_deployment', 'roman90_A2_not_deployment',90,'Political maximum-inclusion sensitivity, NOT attested invasion force'),
 ('3434: Dagorlad, Roman comparator',3434,'All Good','All Evil','roman90_A2_not_deployment','roman90_A2_not_deployment',90,'Both FULL faction mobilizations hypothetical; arrival and supply unknown'),
 ('3434: pastoral 6-tent comparator',3434,'All Good','All Evil','roman90_A2_not_deployment','KH_RH_6tent_institutional_test',90,'Historical one soldier/six tents; not proven in Khand and Rhun'),
 ('3434: pastoral 3-tent comparator',3434,'All Good','All Evil','roman90_A2_not_deployment','KH_RH_3tent_institutional_test',90,'Historical one soldier/three tents; not proven in Khand and Rhun'),
 ('3434: pastoral 2-tent comparator',3434,'All Good','All Evil','roman90_A2_not_deployment','KH_RH_2tent_institutional_test',90,'Historical one soldier/two tents; not proven in Khand and Rhun'),
 ('3434-3441: year-round establishment',3441,'All Good','All Evil','roman365_A2_population_scaled_derived','roman365_A2_population_scaled_derived',365,'Empire-level annual finance case, NOT active siege army; no automatic attrition')]
PH=[]
for p in PRESETS:
 for case,year,g_type,e_type,gkey,ekey,days,note in CASES:
  g=sumf(p,['Gondor'] if g_type=='Gondor' else GOOD,gkey)
  e=sumf(p,['Mordor'] if e_type=='Mordor only' else EVIL,ekey)
  PH.append(dict(preset=p,year_or_period=str(year) if year!=3441 else '3434-3441',case=case,
   good_inclusion=g_type,evil_inclusion=e_type,days=days,good_force_INSTITUTIONAL_COMPARATOR=g,
   evil_force_INSTITUTIONAL_COMPARATOR=e,good_to_evil_ratio_IF_HYPOTHETICAL=g/e if e else '',
   good_wheat_t_DEMAND_ONLY=g*days*.85/1000,evil_wheat_t_DEMAND_ONLY=e*days*.85/1000,
   exact_deployed_good='UNKNOWN',exact_deployed_evil='UNKNOWN',empirical_status=note,
   source=TIMELINE+' | '+WAR))
save('21_Phase_D_Cases_Three_Presets_NOT_DEPLOYMENTS.csv',PH)

ROUTES=[]
for r in read(SOURCES['Step3P_routes']):
 ROUTES.append(dict(route=r['route'],reported_center_miles=r['center_miles'],reported_uncertainty_plusminus_miles=r['plus_minus_miles'],
  low_miles=r['range_low_miles'],high_miles=r['range_high_miles'],reported_calendar_days=r['normal_25kmday_rest_days'],
  phase_relevance='3431 assembly' if 'Fornost' in r['route'] else ('3434 Alliance concentration' if 'Rivendell' in r['route'] or 'Lórien' in r['route'] else '3429 defense / 3434 reinforcement'),
  route_accuracy='Published-map-derived or Fellowship-era extrapolation, NOT measured Last Alliance military route',
  actual_army_route_attested='UNKNOWN',sea_or_river_supply_access='UNKNOWN',source='Step3P corridor leg records; Tolkien: Silmarillion Of the Rings of Power and Third Age'))
save('5_Route_D_Operational_Access_Audit.csv',ROUTES)

OBS=[
 ('D01','3429 force participation','Very high','Mordor attacks Gondor; non-Mordor allied mobilizations unconfirmed','Keep Mordor-only and all-aligned cases separate; never interpret as range of real attackers',WAR),
 ('D02','3434 faction attendance','Very high','Tolkien explicitly names western, woodland and Durin Dwarf contingents; not numeric','Classify presence independently of whole-faction force comparator',PRIMARY),
 ('D03','Sauron eastern allies','Very high','Harad/Umbar/Khand/Rhun 3434 participation fractions undocumented','Entire Evil army is conditional political accounting, not a field roster',WAR),
 ('D04','Pastoral institution mismatch','Very high','Mongol military household examples need not match Khand/Rhun','Retain 2/3/6 tent cases as alternative references; no adopted rate','https://brill.com/view/journals/jesh/60/6/article-p788_788.pdf'),
 ('D05','Actual military supplies','Very high','No demonstrated local surplus after civilian needs and feed','No food-based deployment cap computed','Step4C2 archive'),
 ('D06','Transport capacity','High','No verified fleet/port/road freight or crossing capacity','No throughput-based deployment cap','Step3P, Step4C2 archives'),
 ('D07','Map marching routes','High','977 mi reference uses Fellowship paths; actual Alliance crossed multiple passes','No guaranteed arrival times, only sensitivity from inherited comparisons',PRIMARY),
 ('D08','Three-year assembly period','High','Chronicle states 3431 gathering and 3434 advance','Time availability does not prove all factions mobilized or equipped',TIMELINE),
 ('D09','Siege army versus national establishment','Very high','Annual military comparator not equal to Barad-dur siege/besieging troops','Label empire-wide annual case, active siege army UNKNOWN',TIMELINE),
 ('D10','Siege losses and replacements','High','Tolkien describes losses, not annual casualty rates; no population replacements inferred','No automatic 5% or other invented attrition',OPHER),
 ('D11','Silvan war losses','High','Oropher lost two-thirds over war; Amdir more than half at Dagorlad','Keep outcome fractions attached to their own forces, do not apply to all factions',OPHER+' | https://www.tolkienfile.com/figures/amdir'),
 ('D12','Oathbreakers','Medium','Men of Mountains refused Isildur; independent not automatically recruited','Do not transfer independent comparison to Good',WAR),
 ('D13','Seven-year supply','Very high','Annual wheat use can be arithmetically multiplied; no deliveries demonstrated','Show explicitly counterfactual seven-year constant strength case only',TIMELINE),
 ('D14','Military effectiveness','High','Tolkien gives qualitative arms/command differences Silvan vs Noldor','No equal-strength combat power asserted',OPHER),
 ('D15','Armies at individual engagements','Very high','Sauron attack, Dagorlad, and Barad-dur involve different force shares','Unknown attendance in each phase is not zero',WAR),
 ('D16','Second Age local infrastructure','High','Later Third Age routes, ports, farms not verified for Second Age','Do not treat T.A. sites as guaranteed same-era transport capacity',PRIMARY)
]
save('Round_D_16_Operational_Objections.csv',[dict(id=i,topic=t,impact=imp,evidence_problem=issue,decision=decision,source_url=url) for i,t,imp,issue,decision,url in OBS])

SOURCES_LORE=[
 ('LORE-01','The Silmarillion, Of the Rings of Power and the Third Age','Many passes; Anduin; Durin Dwarves; Elves undivided',PRIMARY,'Tolkien text; narrator does not assign troop numbers'),
 ('LORE-02','Return of the King, Appendix B: Tale of Years','3429, 3430, 3431, 3434, 3440, 3441 timeline',TIMELINE,'Chronology corroborated by scholarly indexes'),
 ('LORE-03','War of Last Alliance, Tolkien Gateway with underlying Tolkien refs','Assembly, military leaders, Oathbreakers, Sauron campaigns',WAR,'Secondary compendium; citations refer to Tolkien books'),
 ('LORE-04','Oropher narrative, Unfinished Tales: History of Galadriel and Celeborn','Greenwood troop losses over war; command problems',OPHER,'Do not project losses as yearly percent'),
 ('LORE-05','Amdir narrative, Unfinished Tales','More than half host lost at Dagorlad','https://www.tolkienfile.com/figures/amdir','Not all Elven hosts'),
 ('MODEL-01','C2: physical procurement benchmarks','Erdkamp and Roth baggage cases, no supplies calculated','source_previous_checkpoint/Last_Alliance_Step4C2_Procurement_Logistics_CUMULATIVE.zip','Embedded prior archive'),
 ('MODEL-02','Round A2 census','Adopted Italian population denominator; narrow correction','https://www.istat.it/','Population shares and financing remain uncertain'),
 ('MODEL-03','A3 Central Asian households','Military recruitment per 2/3/6 tents and five per tent','https://brill.com/view/journals/jesh/60/6/article-p788_788.pdf','Observed historical arrangements plus author household estimate, not Middle-earth rate')]
save('8_Source_and_Transfer_Notes.csv',[dict(source_id=i,title=t,source_supported_claim=claim,source_url=url,application_caveat=cav) for i,t,claim,url,cav in SOURCES_LORE])

qa={
 'version':'Step4D Round D evidence-bounded operational integration',
 'faction_rows':len(Factions),'phase_rows':len(PH),'route_rows':len(ROUTES),'objection_rows':len(OBS),
 'regions_carried_forward':'178 records in unmodified C2 archive',
 'source_snapshots_sha256':{k:hashlib.sha256(v.read_bytes()).hexdigest() for k,v in SOURCES.items()},
 'all_three_presets':len(set(r['preset'] for r in Factions))==3,
 'maximum_90d_diff_C2_vs_D':max(abs(float(by[(p,n)]['roman90_A2_not_deployment'])-float(c2[(p,n)]['legacy_90d_force_NOT_DEPLOYMENT'])) for p in PRESETS for n in allf),
 'maximum_good_evil_totals_diff_C2':max(abs(sumf(p,GOOD if al.startswith('Good') else EVIL,'roman90_A2_not_deployment')-sum(float(r['legacy_90d_force_NOT_DEPLOYMENT']) for r in read(SOURCES['C2_coalitions']) if r['preset']==p and r['alignment']==al)) for p in PRESETS for al in ('Good / Last Alliance','Evil / Sauron-aligned')),
 'central_values':{c['case']:dict(good=c['good_force_INSTITUTIONAL_COMPARATOR'],evil=c['evil_force_INSTITUTIONAL_COMPARATOR']) for c in PH if c['preset']=='Central'},
 'no_fixed_attrition_applied':True,
 'military_attendance_is_unknown':True,
 'previous_zip_sha256':hashlib.sha256((ROOT/'source_previous_checkpoint/Last_Alliance_Step4C2_Procurement_Logistics_CUMULATIVE.zip').read_bytes()).hexdigest()
}
assert len(Factions)==39 and len(PH)==21 and len(ROUTES)==5 and len(OBS)==16
assert qa['maximum_90d_diff_C2_vs_D']<1e-7
assert qa['maximum_good_evil_totals_diff_C2']<1e-6
(OUTPUT/'QA_D.json').write_text(json.dumps(qa,indent=2),encoding='utf-8')
print(json.dumps({'factions':len(Factions),'phases':len(PH),'routes':len(ROUTES),'central':qa['central_values'],'maxdiff':qa['maximum_good_evil_totals_diff_C2']},indent=2))
