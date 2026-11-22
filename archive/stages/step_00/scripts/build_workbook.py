"""Create Round D spreadsheet using artifact_tool, with editable dated evidence and formulas."""
import csv
from pathlib import Path
from artifact_tool import Workbook, SpreadsheetFile
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'outputs'
def read(n):
 with (OUT/n).open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
factions=read('39_Faction_D_Operational_Evidence_and_Comparators.csv')
phases=read('21_Phase_D_Cases_Three_Presets_NOT_DEPLOYMENTS.csv')
routes=read('5_Route_D_Operational_Access_Audit.csv')
objections=read('Round_D_16_Operational_Objections.csv')
sources=read('8_Source_and_Transfer_Notes.csv')
W=Workbook.create()
S={n:W.worksheets.add(n) for n in ['START','INPUTS','FACTIONS_39','PHASES_21','ROUTES_5','PROCUREMENT','OBJECTIONS_16','SOURCES_8']}
DARK='#203451';BLUE='#215D83';TINT='#EAF2F8';WHITE='#FFFFFF'
def heading(sh,cols):
 rng=sh.get_range('A1:'+chr(64+cols)+'1')
 rng.format={'fill':DARK,'font':{'bold':True,'color':WHITE},'row_height':29,'vertical_alignment':'center','wrap_text':True}
 sh.freeze_panes.freeze_rows(1)
 sh.get_range('A:'+chr(64+cols)).format.column_width=16
 sh.get_range('A1').format.column_width=20

def put(sh,headers,rows):
 n=len(headers);sh.get_range_by_indexes(0,0,1,n).values=[headers]
 if rows:sh.get_range_by_indexes(1,0,len(rows),n).values=rows
 heading(sh,n)

START=S['START']
START.get_range('A1:B1').values=[['ROUND D | SECOND-ORDER OPERATIONAL INTEGRATION','Model stage 4D']]
START.get_range('A1:B1').format={'fill':DARK,'font':{'bold':True,'color':WHITE},'row_height':34}
brief=[
 ['Scope','Separate historical force-pool comparators from attested faction participation, actual deployment and siege strength.'],
 ['Baseline','Entire unchanged C2 ZIP is embedded within the current cumulative archive; C2 includes all earlier stages.'],
 ['Critical distinction','No faction has a source-established count of soldiers actually present at Dagorlad in 3434.'],
 ['Accepted changes','None to population or army strength. The documented A2 census correction carries forward.'],
 ['A2 365d update','Annual manpower comparators linearly rescaled from Step3Q by A2 population ratio; derived, not newly validated.'],
 ['Alternative cases','1 soldier/6, /3, /2 historical tents, 5 people/tent from de la Vaissière (2017); Khand and Rhûn only.'],
 ['Rations','0.85 kg wheat/day per soldier, 90/365 day comparisons; wheat demand is not stock or available surplus.'],
 ['Siege','Seven-year static food requirement is optional hypothetical arithmetic only; NO fixed annual attrition applied.'],
 ['Geography','Routes are inherited Step3P comparators, not actual army routes; river freight cannot be inferred.'],
 ['Status','Round D evidence integration complete; deployment, food availability and actual soldiers remain unknown.'],
 ['Files','See sources/ and outputs/ CSVs; SHA256 manifest; nested previous checkpoint for full history.']]
START.get_range('A3:B13').values=brief
START.get_range('A3:A13').format={'fill':TINT,'font':{'bold':True},'column_width':24}
START.get_range('B3:B13').format={'column_width':100,'wrap_text':True}
START.get_range('3:13').format.row_height=32
START.get_range('A16:B16').values=[['Central cases (linked to PHASES_21)','Evidence-bound comparators, NOT actual armies']]
START.get_range('A16:B16').format={'fill':BLUE,'font':{'bold':True,'color':WHITE}}
for i,offset in enumerate(range(9,16),start=17):
 START.get_range(f'A{i}').formulas=[[f'=PHASES_21!B{offset}']]
 START.get_range(f'B{i}').formulas=[[f'=PHASES_21!F{offset}/PHASES_21!G{offset}']]
START.get_range('B17:B23').set_number_format('0.00')

INPUTS=S['INPUTS']
INPUTS.get_range('A1:B11').values=[
 ['Historical comparison input','Value'],
 ['Source-year','S.A. 3429-3441'],
 ['Source baseline','Step3Q + A2 + C2; do not treat as observed armies'],
 ['Soldier wheat kg per person-day',0.85],
 ['Short campaign days',90],
 ['Annual duration days',365],
 ['Siege years (chronicle)',7],
 ['Persons per historical tent (author assumption)',5],
 ['Historical tents per soldier case A',6],
 ['Historical tents per soldier case B',3],
 ['Historical tents per soldier case C',2]]
heading(INPUTS,2)
INPUTS.get_range('A:A').format.column_width=54
INPUTS.get_range('B:B').format.column_width=37
INPUTS.get_range('B4:B11').format={'fill':'#FFF4CF','font':{'color':'#204A60'}}

F=S['FACTIONS_39']
H=['Preset','Faction','Alignment','Original residents','A2 residents','A2 historical muster','A2 Roman 90d','Step3Q Roman 365d','A2-scaled Roman 365d','K/R 6-tent','K/R 3-tent','K/R 2-tent','90d wheat t','365d wheat t','7yr static wheat t','3429 lore','3434 lore','Siege lore','Lore source']
rows=[];F_row={}
for i,r in enumerate(factions,start=2):
 F_row[(r['preset'],r['faction'])]=i
 rows.append([r['preset'],r['faction'],r['alignment'],float(r['population_original']),float(r['population_A2_reference']),float(r['field_muster_A2_reference']),float(r['roman90_A2_not_deployment']),float(r['roman365_Q_original_not_deployment']),None,None,None,None,None,None,None,r['status3429'],r['status3434'],r['status3441'],r['source_lore']])
put(F,H,rows)
for i,r in enumerate(factions,start=2):
 special=r['faction'] in ('Khand','Rhûn')
 fs=[f'=H{i}*E{i}/D{i}']
 for cell in ('B9','B10','B11'):
  fs.append(f'=E{i}/(INPUTS!$B$8*INPUTS!${cell[0]}${cell[1:]})' if special else f'=G{i}')
 fs += [f'=G{i}*INPUTS!$B$4*INPUTS!$B$5/1000',f'=I{i}*INPUTS!$B$4*INPUTS!$B$6/1000',f'=N{i}*INPUTS!$B$7']
 F.get_range(f'I{i}:O{i}').formulas=[fs]
F.get_range('A:C').format.column_width=20
F.get_range('D:O').format.column_width=15
F.get_range('P:R').format.column_width=47
F.get_range('S:S').format.column_width=41
F.get_range('P2:S40').format.wrap_text=True
F.get_range('D2:O40').set_number_format('#,##0.0')
F.get_range('I2:O40').format.fill='#ECF6EF'

P=S['PHASES_21']
PH=['Preset','Scenario','Good included','Evil included','Days','Good conditional soldiers','Evil conditional soldiers','Good:Evil','Good soldier wheat t','Evil soldier wheat t','Unresolved status','Source URL']
put(P,PH,[[r['preset'],r['case'],r['good_inclusion'],r['evil_inclusion'],int(r['days']),None,None,None,None,None,r['empirical_status'],r['source']] for r in phases])
GOOD=['Gondor','Arnor','Lindon','Imladris','Greenwood','Lórinand','Khazad-dûm']
EVIL=['Mordor','Umbar','Harad','Khand','Rhûn']
for i,r in enumerate(phases,start=2):
 p=r['preset']; case=r['case'];annual='year-round' in case
 field='I' if annual else 'G'
 evil_field='J' if '6-tent' in case else ('K' if '3-tent' in case else ('L' if '2-tent' in case else field))
 gnames=['Gondor'] if r['good_inclusion']=='Gondor' else GOOD
 enames=['Mordor'] if r['evil_inclusion']=='Mordor only' else EVIL
 gf='=SUM('+','.join(f'FACTIONS_39!{field}{F_row[(p,n)]}' for n in gnames)+')'
 ef='=SUM('+','.join(f'FACTIONS_39!{evil_field}{F_row[(p,n)]}' for n in enames)+')'
 P.get_range(f'F{i}:J{i}').formulas=[[gf,ef,f'=IF(G{i}=0,"",F{i}/G{i})',f'=F{i}*E{i}*INPUTS!$B$4/1000',f'=G{i}*E{i}*INPUTS!$B$4/1000']]
P.get_range('A:A').format.column_width=14
P.get_range('B:B').format.column_width=42
P.get_range('C:D').format.column_width=22
P.get_range('E:J').format.column_width=18
P.get_range('K:K').format.column_width=68
P.get_range('L:L').format.column_width=57
P.get_range('K2:L22').format.wrap_text=True
P.get_range('F2:G22').set_number_format('#,##0')
P.get_range('H2:H22').set_number_format('0.00')
P.get_range('I2:J22').set_number_format('#,##0.0')
P.get_range('F2:J22').format.fill='#ECF6EF'

R=S['ROUTES_5']; HR=['Corridor','Center miles','Low miles','High miles','Calendar days','Phase','Actual army route','Transport access','Route caveat']
put(R,HR,[[r['route'],float(r['reported_center_miles']),float(r['low_miles']),float(r['high_miles']),float(r['reported_calendar_days']),r['phase_relevance'],r['actual_army_route_attested'],r['sea_or_river_supply_access'],r['route_accuracy']] for r in routes]);R.get_range('A:A').format.column_width=67;R.get_range('B:E').format.column_width=17;R.get_range('F:H').format.column_width=24;R.get_range('I:I').format.column_width=72;R.get_range('F2:I6').format.wrap_text=True

SHEET=S['PROCUREMENT']; HP=['Preset','Faction','90d soldiers','90d wheat t','365d soldiers','Annual wheat t','7yr static t','Existing mule stock','Requisitionable cereal surplus','Deployed troops']
put(SHEET,HP,[[r['preset'],r['faction'],None,None,None,None,None,'UNKNOWN','UNKNOWN','UNKNOWN'] for r in factions])
for i,r in enumerate(factions,start=2):
 ref=F_row[(r['preset'],r['faction'])]
 SHEET.get_range(f'C{i}:G{i}').formulas=[[f'=FACTIONS_39!G{ref}',f'=FACTIONS_39!M{ref}',f'=FACTIONS_39!I{ref}',f'=FACTIONS_39!N{ref}',f'=FACTIONS_39!O{ref}']]
SHEET.get_range('A:B').format.column_width=18;SHEET.get_range('C:G').format.column_width=18;SHEET.get_range('H:J').format.column_width=31;SHEET.get_range('C2:G40').set_number_format('#,##0.0')

OB=S['OBJECTIONS_16'];put(OB,['ID','Topic','Impact','Evidence gap','Decision','Source'],[[r['id'],r['topic'],r['impact'],r['evidence_problem'],r['decision'],r['source_url']] for r in objections]);OB.get_range('A:A').format.column_width=11;OB.get_range('B:C').format.column_width=24;OB.get_range('D:E').format.column_width=70;OB.get_range('F:F').format.column_width=60;OB.get_range('D2:F17').format.wrap_text=True
SR=S['SOURCES_8'];put(SR,['ID','Source / bibliography','Supported claim','Source URL','Transfer limitations'],[[r['source_id'],r['title'],r['source_supported_claim'],r['source_url'],r['application_caveat']] for r in sources]);SR.get_range('A:A').format.column_width=12;SR.get_range('B:B').format.column_width=60;SR.get_range('C:C').format.column_width=69;SR.get_range('D:D').format.column_width=70;SR.get_range('E:E').format.column_width=70;SR.get_range('B2:E9').format.wrap_text=True

# The workbook includes formula-linked calculations; open in Excel or Numbers to recalculate if a client caches stale values.
fp=OUT/'Last_Alliance_Round_D_Operational_Integration_EDITABLE.xlsx'
SpreadsheetFile.export_xlsx(W).save(str(fp))
print(fp)
for kind,ran in [('table','PHASES_21!A9:J15'),('table','FACTIONS_39!A16:O16')]:
 try: print(W.inspect({'kind':kind,'range':ran,'include':'values,formulas','table_max_rows':8,'table_max_cols':12}).ndjson[:2000])
 except Exception as e:print('inspect issue',str(e)[:200])
try:
 er=W.inspect({'kind':'match','search_term':'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A','options':{'use_regex':True,'max_results':50}})
 print('ERROR CHECK',er.ndjson[:700])
except Exception as e:print('ERROR CHECK DIAGNOSTIC',str(e)[:200])
