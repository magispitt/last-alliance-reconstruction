"""Build an editable Step 3Q decision workbook with artifact_tool only."""
from pathlib import Path
import csv
from artifact_tool import Workbook,SpreadsheetFile
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'outputs'
def data(fname):
 with open(OUT/fname,encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def val(row,k):
 x=row[k]
 if x=='':return None
 try:return float(x)
 except: return x
def put(sheet,headers,rows,widths=None):
 n=len(headers)
 sheet.get_range_by_indexes(0,0,1,n).values=[headers]
 if rows: sheet.get_range_by_indexes(1,0,len(rows),n).values=rows
 sheet.get_range_by_indexes(0,0,1,n).format={'fill':'#193752','font':{'bold':True,'color':'#FFFFFF'},'row_height':33,'wrap_text':True,'vertical_alignment':'center'}
 sheet.get_range_by_indexes(1,0,len(rows),n).format.row_height=19
 sheet.freeze_panes.freeze_rows(1)
 for j,w in enumerate(widths or [18]*n):sheet.get_range_by_indexes(0,j,len(rows)+1,1).format.column_width=w

w=Workbook.create()
read=w.worksheets.add('READ ME')
read.get_range('A1:G1').merge();read.get_range('A1').values=[['LAST ALLIANCE · STEP 3Q · FIRST-ORDER INTEGRATION']]
read.get_range('A1:G1').format={'fill':'#193752','font':{'bold':True,'color':'#FFFFFF','size':16},'row_height':40}
read.get_range('A3:B19').values=[
 ['Status','FIRST-ORDER INTEGRATION CHECKPOINT — NOT HISTORICALLY VERIFIED FIELD ARMY SIZE'],
 ['Scope','SA 3429 invasion; SA 3434 Dagorlad; SA 3434–3441 Barad-dur siege'],
 ['Territorial presets','Minimal 43 regions; Central 61 regions; Maximal 74 regions'],
 ['What is calculated','Unchanged first-shot population and recruitment/fiscal capacity; grain ration demand; gross-harvest access thresholds; horse transport and kit-demand comparators'],
 ['What is NOT calculated','Actual recruited soldiers, army-compatible equipment inventories, accessible grain stores, tax regime, transport fleets, reliable Last Alliance route or battle attrition'],
 ['Phase Comparisons','Gondor versus Mordor / whole Evil comparison at invasion; both coalitions at Dagorlad and siege'],
 ['Factions','13 faction rows x 3 territorial interpretations; modeled military-finance and first-shot physical comparisons'],
 ['Coalitions','Good, Evil and Independent totals; these are conditional outputs, not actual deployments'],
 ['Regions','178 region–preset rows preserving regional detail and provenance'],
 ['Routes','Inherited 12 tentative route segments; later Fellowship routes MUST NOT be treated as verified Second Age army roads'],
 ['Harvest sensitivities','Optional gross annual cereal crop hypotheticals; fractional access is never assumed in primary army figures'],
 ['Objection Flags','74 unresolved 3Q integration objections; full preserved register is in companion CSV'],
 ['Assumptions','Blue-styled editable numerical historical comparison factors; no annual attrition penalty'],
 ['Provenance','See prior Step 3P complete archive nested in final ZIP'],
 ['Input dates','Second Age 3429, 3434, 3441; static historical analogues not time-varying demographic forecasts'],
 ['Rule for revision','Do not silently tune first-order figures. Second-order pass will investigate objections as a separate version.'],
 ['Military interpretation','The working ceiling requires BOTH historical muster and Roman professional military budget; pastoral armies would be funded differently.']]
read.get_range('A3:A19').format={'fill':'#E3EAF0','font':{'bold':True,'color':'#193752'},'row_height':32,'wrap_text':True}
read.get_range('B3:B19').format={'wrap_text':True,'row_height':32}
read.get_range('A:A').format.column_width=30
read.get_range('B:B').format.column_width=108

settings=w.worksheets.add('Assumptions')
settings.get_range('A1:D1').values=[['Parameter','Editable value','Units','Source / warning']]
settings.get_range('A2:D9').values=[
 ['Daily cereal ration per soldier',0.85,'kg/day','Roman comparison from Brill 2025; different actual rations possible'],
 ['90-day operational campaigning',90,'days','Reference duration, not observed Second Age campaign length'],
 ['Year-round establishment',365,'days','Annual budget convention, not constant siege-headcount claim'],
 ['Packhorses per soldier, 26-mi overland supply',0.062,'packhorses/infantry','Inherited Step 3N all-land hypothetical; not actual pack inventory'],
 ['Packhorses per soldier, 52-mi overland supply',0.375,'packhorses/infantry','Inherited Step 3N all-land hypothetical; no waterways or depots'],
 ['Roman-equivalent iron kit',0.0076,'tonnes/soldier','Inherited Step 3O equipment demand only; inventories unknown'],
 ['Years of siege comparison',7,'years','SA 3434–3441 (duration 7 years); not constant force'],
 ['Fixed annual mortality rate',0,'none','Zero: intentionally no unsupported fixed attrition; tabletop combat losses separate']]
settings.get_range('A1:D1').format={'fill':'#193752','font':{'color':'#FFFFFF','bold':True},'row_height':26}
for c,ww in zip('ABCD',[42,18,22,80]):settings.get_range(f'{c}:{c}').format.column_width=ww
settings.get_range('B2:B9').format={'fill':'#E5F2FB','font':{'color':'#085B9B','bold':True}}
settings.get_range('D2:D9').format.wrap_text=True
settings.get_range('A2:D9').format.row_height=40
settings.freeze_panes.freeze_rows(1)

facdata=data('SA3429_39_Faction_First_Order_Integrated.csv')
fac=w.worksheets.add('Factions')
frows=[]
for r in facdata:
 frows.append([r['preset'],r['alignment'],r['faction'],val(r,'residents'),val(r,'step3K_cereals_t_year'),val(r,'step3L_GDP_tGVE_year'),val(r,'field_muster_inherited'),val(r,'funded_roman90d_inherited'),val(r,'funded_roman365d_inherited'),None,None,None,None,val(r,'step3P_horses_head_analogue'),None,None,None,'Financial/muster comparator only; no established troop arrival or supply'])
put(fac,['Preset','Alignment','Faction','Residents','Annual cereals t','Value tGVE/year','Historical muster','90-day funded max','365-day funded max','90-day grain t','90-day crop share','365-day grain t','365-day crop share','Gross equine herd','26-mi packhorse demand','52-mi packhorse demand','90-day iron kit t','Important limitation'],frows,[14,24,22,16,18,20,17,19,18,17,18,17,18,19,19,19,18,65])
for i in range(2,len(frows)+2):
 fac.get_range(f'J{i}:M{i}').formulas=[[f'=H{i}*Assumptions!$B$2*Assumptions!$B$3/1000',f'=IF(E{i}>0,J{i}/E{i},0)',f'=I{i}*Assumptions!$B$2*Assumptions!$B$4/1000',f'=IF(E{i}>0,L{i}/E{i},0)']]
 fac.get_range(f'O{i}:Q{i}').formulas=[[f'=H{i}*Assumptions!$B$5',f'=H{i}*Assumptions!$B$6',f'=H{i}*Assumptions!$B$7']]
fac.get_range(f'K2:K{len(frows)+1}').set_number_format('0.000%')
fac.get_range(f'M2:M{len(frows)+1}').set_number_format('0.000%')
fac.get_range(f'D2:J{len(frows)+1}').set_number_format('#,##0.0')
fac.get_range(f'N2:Q{len(frows)+1}').set_number_format('#,##0.0')

coadata=data('SA3429_9_Coalition_First_Order_Integrated.csv')
coal=w.worksheets.add('Coalitions')
corows=[]
for r in coadata:
 corows.append([r['preset'],r['alignment'],val(r,'residents'),val(r,'step3K_cereals_t_year'),val(r,'step3L_GDP_tGVE_year'),val(r,'field_muster_inherited'),val(r,'funded_roman90d_inherited'),val(r,'funded_roman365d_inherited'),None,None,None,None,val(r,'step3P_horses_head_analogue'),None,None,None,None])
put(coal,['Preset','Alignment','Population','Annual cereals t','Value tGVE/year','Historical muster','90-day funded max','365-day funded max','90-day grain t','90-day crop share','365-day grain t','365-day crop share','Gross equine herd','26-mi packhorse demand','52-mi packhorse demand','90-day kit iron t','7-year stationary grain IF constant t'],corows,[14,25,20,20,23,20,20,20,19,20,19,20,21,23,23,20,29])
for i in range(2,len(corows)+2):
 coal.get_range(f'I{i}:L{i}').formulas=[[f'=G{i}*Assumptions!$B$2*Assumptions!$B$3/1000',f'=IF(D{i}>0,I{i}/D{i},0)',f'=H{i}*Assumptions!$B$2*Assumptions!$B$4/1000',f'=IF(D{i}>0,K{i}/D{i},0)']]
 coal.get_range(f'N{i}:Q{i}').formulas=[[f'=G{i}*Assumptions!$B$5',f'=G{i}*Assumptions!$B$6',f'=G{i}*Assumptions!$B$7',f'=K{i}*Assumptions!$B$8']]
coal.get_range(f'J2:J{len(corows)+1}').set_number_format('0.000%');coal.get_range(f'L2:L{len(corows)+1}').set_number_format('0.000%')
coal.get_range(f'C2:Q{len(corows)+1}').set_number_format('#,##0.0')
coal.get_range(f'J2:J{len(corows)+1}').set_number_format('0.000%');coal.get_range(f'L2:L{len(corows)+1}').set_number_format('0.000%')

phase=w.worksheets.add('Phase Comparisons')
phdata=data('SA3429_Four_Campaign_Phases_Three_Presets.csv')
phrows=[]
for r in phdata:
 phrows.append([r['preset'],r['date'],r['event'],r['Good_component'],r['Evil_component'],val(r,'days'),val(r,'Good_historical_funded_recruitment_COMPARATOR'),val(r,'Evil_historical_funded_recruitment_COMPARATOR'),None,None,None,r['notes']])
put(phase,['Preset','Age','Episode','Good scope','Evil scope','Days','Good funded comparator','Evil funded comparator','Good/Evil ratio','Good cereal-ration t','Evil cereal-ration t','Caution'],phrows,[14,20,58,18,20,12,21,21,17,20,20,85])
for i in range(2,len(phrows)+2):
 phase.get_range(f'I{i}:K{i}').formulas=[[f'=IF(H{i}>0,G{i}/H{i},0)',f'=G{i}*F{i}*Assumptions!$B$2/1000',f'=H{i}*F{i}*Assumptions!$B$2/1000']]
phase.get_range('G2:K13').set_number_format('#,##0.0')
phase.get_range('L2:L13').format.wrap_text=True;phase.get_range('A2:L13').format.row_height=37

regdata=data('SA3429_178_Region_First_Order_Integrated.csv')
reg=w.worksheets.add('Regions 178')
regrows=[]
for r in regdata:
 regrows.append([r['preset'],r['sector_id'],r['subarea'],r['owner'],r['alignment'],val(r,'estimated_residents'),val(r,'step3K_grain_t'),val(r,'step3L_value_tGVE'),val(r,'field_army_comparator'),val(r,'roman_all_in_vs_step3M_field_comparator_90d'),val(r,'roman_all_in_vs_step3M_field_comparator_365d'),None,None,None,val(r,'step3P_horses_head_analogue'),val(r,'step3P_iron_t_yr_analogue_PARTIAL'),r.get('step3O_corridor',''),r.get('step3O_route_certainty','')])
put(reg,['Preset','Region ID','Subregion','Faction','Alignment','Residents','Cereal t/year','Value tGVE/year','Historical muster','90-day funded','365-day funded','90-day grain t','Share of harvest','365-day grain t','Gross horse herd','Iron t/year PARTIAL','Prior corridor','Route confidence'],regrows,[15,13,51,20,24,18,17,19,20,19,19,17,18,17,19,20,35,28])
for i in range(2,len(regrows)+2):
 reg.get_range(f'L{i}:N{i}').formulas=[[f'=J{i}*Assumptions!$B$2*Assumptions!$B$3/1000',f'=IF(G{i}>0,L{i}/G{i},0)',f'=K{i}*Assumptions!$B$2*Assumptions!$B$4/1000']]
reg.get_range(f'M2:M{len(regrows)+1}').set_number_format('0.000%')

sensdata=data('Gross_Harvest_Access_Illustrative_Sensitivity_NOT_Actual_Surplus.csv')
sens=w.worksheets.add('Harvest Sensitivities')
sensrows=[[r['preset'],r['alignment'],val(r,'illustrative_access_to_GROSS_annual_cereal_harvest'),val(r,'hypothetical_grain_only_capacity_90d_soldiers'),val(r,'min_inherited_recruitment_finance_and_HYPOTHETICAL_grain'),r['classification']] for r in sensdata]
put(sens,['Preset','Alignment','Hypothetical fraction of gross annual harvest','90-day grain-only headcount','Capped with inherited comparator','Warning'],sensrows,[15,25,28,27,29,84]);sens.get_range('C2:C37').set_number_format('0.00%')

routes=w.worksheets.add('Route legs')
rtdata=data('SA3429_Four_Campaign_Phases_Three_Presets.csv')
with open(ROOT/'source_inputs'/'Measured_and_Inferred_Corridor_Legs_With_Uncertainty.csv',encoding='utf-8-sig',newline='') as f:legs=list(csv.DictReader(f))
rtrows=[[r['route_id'],r['start'],r['end'],val(r,'distance_miles_REFERENCE'),val(r,'uncertainty_miles_PLUS_MINUS'),val(r,'historical_normal_25kmday_with_rest_calendar_days'),r['mode'],r['estimation_method'],r['note'],r['reference_url']] for r in legs]
put(routes,['ID','Start','Destination','Route mi estimate','± miles','Days at ref pace','Mode','Measurement provenance','Main caveat','Source URL'],rtrows,[11,26,28,18,14,18,20,48,85,65])
routes.get_range('G2:J13').format.wrap_text=True;routes.get_range('A2:J13').format.row_height=56

objs=data('74_Cumulative_Objections_Through_3Q_For_Later.csv')
ob=w.worksheets.add('Objection Flags')
obrows=[[r['sector_id'],r['subarea'],r['owner'],r['step3Q_integrated_first_order_objection']] for r in objs]
put(ob,['ID','Subregion','Faction','Step 3Q added objection (full accumulated objections in companion CSV)'],obrows,[12,49,18,115]);ob.get_range('D2:D75').format.wrap_text=True;ob.get_range('A2:D75').format.row_height=55

sr=w.worksheets.add('Research sources')
ss=data('Integrated_First_Order_Source_Notes.csv')
put(sr,['Historical source','URL / inherited file','Purpose and limitations'],[[r['label'],r['URL'],r['status']] for r in ss],[40,110,95]);sr.get_range('A2:C4').format.row_height=45;sr.get_range('A2:C4').format.wrap_text=True

# Highlight uncertainty through text rather than opaque certainty indicators.
output=OUT/'Last_Alliance_Step3Q_First_Order_Integrated_EDITABLE.xlsx'
SpreadsheetFile.export_xlsx(w).save(str(output))
print('EXPORTED',output,output.stat().st_size)
for name,rng in [('Coalitions','A1:L4'),('Phase Comparisons','A1:K5'),('Assumptions','A1:D9')]:
 try:
  txt=w.inspect({'kind':'table','range':f"'{name}'!{rng}",'include':'values,formulas','table_max_rows':9,'table_max_cols':12}).ndjson
  print(name,txt[:2000])
 except Exception as e: print('inspect failure',name,str(e)[:400])
