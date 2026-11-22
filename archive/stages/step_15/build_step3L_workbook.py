#!/usr/bin/env python3
"""Editable 74-sector sector-income first-shot workbook using artifact_tool only."""
import csv, pathlib, collections, os
from artifact_tool import Workbook,SpreadsheetFile
ROOT=pathlib.Path(os.getenv('LA_STEP3L_OUT','/mnt/data/LA_Step3L_All_Production_First_Shots'))
OLD=pathlib.Path(os.getenv('LA_STEP3K_ROOT','/mnt/data/LA_Step3K_First_Historical_Shots'))
def read(p):return list(csv.DictReader(open(p,encoding='utf-8-sig')))
sector_ro=read(ROOT/'SA3429_74_Sector_Economy_By_Preset.csv')
source_ro=read(ROOT/'Historical_Observed_Value_Added_Profiles.csv')
obj_ro=read(ROOT/'74_Region_Specific_Objections.csv')
CATS=['cereal','other_field_crops','orchards_vineyards','livestock','forestry','fishing_hunting','mining','food_processing','textiles_leather','other_manufacturing','construction','trade_finance','transport_shipping','housing_domestic','public_other_services']
FACTIONS=['Gondor','Arnor','Lindon','Imladris','Greenwood','Lorinand','Khazad-dum','Mordor','Umbar','Harad','Khand','Rhun','Independent']
GOOD=['Gondor','Arnor','Lindon','Imladris','Greenwood','Lorinand','Khazad-dum']
EVIL=['Mordor','Umbar','Harad','Khand','Rhun']
bysec={}
for r in sector_ro:bysec.setdefault(r['sector_id'],{})[r['preset']]=r
byobj={r['sector_id']:r for r in obj_ro}
byprof={r['profile']:r for r in source_ro}
w=Workbook.create()
intro=w.worksheets.add('OVERVIEW')
sec=w.worksheets.add('EDIT_74_SECTORS')
pro=w.worksheets.add('PROFILE_SOURCES')
fac=w.worksheets.add('FACTIONS_LIVE')
side=w.worksheets.add('GOOD_EVIL_LIVE')
obj=w.worksheets.add('OBJECTIONS_74')
raw=w.worksheets.add('PRESET_RAW_178')
# Intro controls
intro.get_range('A1').values=[['LAST ALLIANCE · HISTORICAL FIRST SHOTS / ALL ECONOMIC SECTORS']]
intro.get_range('A3:B13').values=[
 ['Territory preset (editable)','Central'],
 ['Method','Observed historical sector value added / source crop value × Step3K crop anchor'],
 ['Valuation unit','tGVE / year, not commodity tonnes'],
 ['Include independent areas?','Tracked separately in Good/Evil summary'],
 ['Arctic comparison controls','Only affects NE11 — Forochel'],
 ['Polar Inuit persons per 100 km²',0.5],
 ['East Greenland kcal per adult per day',2951],
 ['USDA dry-wheat kcal per tonne',3400000],
 ['Main scenario','Profile ratios and sub-area owners can be changed on editable sheets'],
 ['Do not add Step3B to Step3L','Step3B physical capacities overlap with historic income proxies'],
 ['Hay is separate','Maximal Arnor includes fodder not added to grain or GDP']]
# Intro B3 scenario; Arctic B8 0.5 B9 2951 B10 3400000
intro.get_range('B3').data_validation={'rule':{'type':'list','values':['Minimal','Central','Maximal']}}
intro.get_range('A15:B21').values=[
 ['IMPORTANT','Historical analogues are a starting comparison, not measured Second Age GDP'],
 ['Crops','Original Step3K first-shot crop figures retained, no new land-development multipliers'],
 ['Values','Other goods and services derived from historically observed share/ratio profiles'],
 ['Exceptions','Forochel uses observed Arctic density + caloric food intake as a non-cereal anchor'],
 ['Mixed dates','Italy 1861/1891; England 1300s/1381/Sweden 1835; Mongolia 1992/Sweden 1835'],
 ['Excluded','No GDP or crown target, military numbers, or speculative mithril prices'],
 ['Territory','Switch three presets or assign owner/visibility per subarea. Deep cell-claim edits remain in prior archive']]
# Profile catalog
pro_header=['Profile ID','Observed comparison','Time period','Original research URL']+[x.replace('_',' ').title()+' / anchor' for x in CATS]+['Total / anchor','Transfer qualification']
pro_rows=[]
for r in source_ro:
 pro_rows.append([r['profile'],r['historical_comparison'],r['period'],r['source_url']]+[float(r[x+'_per_crop_anchor']) for x in CATS]+[float(r['total_per_anchor']),r['scope_warning']])
pro.get_range_by_indexes(0,0,1,len(pro_header)).values=[pro_header]
pro.get_range_by_indexes(1,0,len(pro_rows),len(pro_header)).values=pro_rows
# Editable region rows, area and crop numbers by preset, include and owner
colnames=['ID','Sub-area','Owner EDIT','Alliance alignment','Historical profile EDIT','Include 1/0 EDIT','Agriculture scale EDIT','Non-agriculture scale EDIT','Minimal km²','Central km²','Maximal km²','Minimal crops t','Central crops t','Maximal crops t','Active area km²','Active crop t','Forochel hunting tGVE','Income anchor tGVE']+[c.replace('_',' ').title()+' tGVE' for c in CATS]+['Total income tGVE','Active hay t','Historical benchmark','Transfer objection','Historical source URL']
assert len(colnames)==38,(len(colnames),colnames)
sec.get_range_by_indexes(0,0,1,len(colnames)).values=[colnames]
sec_rows=[]
for sid in sorted(bysec):
 arr=bysec[sid];d=next(iter(arr.values()))
 m=arr.get('Minimal',{});mid=arr.get('Central',{});mx=arr.get('Maximal',{})
 owner=mid.get('owner',m.get('owner',mx.get('owner', 'Independent')))
 r=[sid,d['subarea'],owner,None,d['economic_profile'],1,1,1,
    float(m.get('allocated_km2',0)),float(mid.get('allocated_km2',0)),float(mx.get('allocated_km2',0)),
    float(m.get('anchor_crop_t',0)),float(mid.get('anchor_crop_t',0)),float(mx.get('anchor_crop_t',0)),
    None,None,None,None]
 r.extend([None]*len(CATS))
 r.extend([None,None,d['step3k_original_analogue'],d['step3L_main_objection'],d['historical_source_url']]);sec_rows.append(r)
sec.get_range_by_indexes(1,0,len(sec_rows),len(colnames)).values=sec_rows
# Formula col mapping: D alignment, O active area, P active crop, Q hunter anchor, R income anchor,
# S:AG = 15 categories; AH total; AI hay.
for i in range(2,76):
 goodcheck=','.join(f'C{i}="{q}"' for q in GOOD)
 evilcheck=','.join(f'C{i}="{q}"' for q in EVIL)
 sec.get_range(f'D{i}').formulas=[[f'=IF(OR({goodcheck}),"Good",IF(OR({evilcheck}),"Evil","Independent"))']]
 sec.get_range(f'O{i}').formulas=[[f'=IF(F{i}=0,0,IF(OVERVIEW!$B$3="Minimal",I{i},IF(OVERVIEW!$B$3="Central",J{i},K{i})))']]
 sec.get_range(f'P{i}').formulas=[[f'=IF(F{i}=0,0,IF(OVERVIEW!$B$3="Minimal",L{i},IF(OVERVIEW!$B$3="Central",M{i},N{i})))']]
 sec.get_range(f'Q{i}').formulas=[[f'=IF(A{i}="NE11",O{i}*OVERVIEW!$B$8/100*OVERVIEW!$B$9*365/OVERVIEW!$B$10,0)']]
 sec.get_range(f'R{i}').formulas=[[f'=P{i}+Q{i}']]
 for j,cat in enumerate(CATS):
  # PROFILE_SOURCES A:D labels and E:S = 15 numeric ratios; catalog ends U qualification
  # VLOOKUP range A:S, index 5..19
  xlcol=chr(ord('S')+j) if j<8 else None
  # Column indices beginning S=19, AG=33; convert number to Excel letters.
  idx=19+j
  def col(n):
   v=''
   while n: n,rr=divmod(n-1,26);v=chr(65+rr)+v
   return v
  target=col(idx);mult=f'$G{i}' if j<=3 else f'$H{i}'
  sec.get_range(f'{target}{i}').formulas=[[f'=IF(F{i}=0,0,R{i}*VLOOKUP(E{i},PROFILE_SOURCES!$A$2:$S$7,{5+j},FALSE)*{mult})']]
 sec.get_range(f'AH{i}').formulas=[[f'=SUM(S{i}:AG{i})']]
 # hay value does not automatically get added
 sec.get_range(f'AI{i}').formulas=[[f'=IF(F{i}=0,0,IF(OVERVIEW!$B$3="Maximal",{float(mx.get("hay_t",0))},0))']]
# Fix above columns: 18 base +15 cats + 5 tail = 38, not 37. Reverify before use.
# Summary
fac_headers=['Faction','Alignment','Income tGVE','Cereal tGVE','Livestock tGVE','Orchard tGVE','Forestry tGVE','Fishing/Hunting tGVE','Mining tGVE','Manufacturing tGVE','Construction tGVE','Trade/Transport tGVE','Services tGVE','Original cereal t','Territory km2','Hay t']
fac.get_range_by_indexes(0,0,1,len(fac_headers)).values=[fac_headers]
for j,faction in enumerate(FACTIONS,start=2):
 fac.get_range(f'A{j}').values=[[faction]]
 fac.get_range(f'B{j}').values=[['Good' if faction in GOOD else 'Evil' if faction in EVIL else 'Independent']]
 def sumcol(c):return f'SUMIF(EDIT_74_SECTORS!$C$2:$C$75,$A{j},EDIT_74_SECTORS!${c}$2:${c}$75)'
 forms={'C':sumcol('AH'),'D':sumcol('S'),'E':sumcol('V'),'F':sumcol('U'),
  'G':sumcol('W'),'H':sumcol('X'),'I':sumcol('Y'),'J':'+'.join(sumcol(c) for c in ['Z','AA','AB']),
  'K':sumcol('AC'),'L':'+'.join(sumcol(c) for c in ['AD','AE']),
  'M':'+'.join(sumcol(c) for c in ['AF','AG']),'N':sumcol('P'),'O':sumcol('O'),'P':sumcol('AI')}
 for coln,formula in forms.items():fac.get_range(f'{coln}{j}').formulas=[['='+formula]]
side_headers=['Alignment','Total income tGVE','Cereal tGVE','Other foods (incl livestock) tGVE','Mining/crafts/construction tGVE','Trade, transport & services tGVE','Faction count']
side.get_range_by_indexes(0,0,1,len(side_headers)).values=[side_headers]
for ri,a in enumerate(['Good','Evil','Independent'],start=2):
 side.get_range(f'A{ri}').values=[[a]]
 side.get_range(f'B{ri}').formulas=[[f'=SUMIF(FACTIONS_LIVE!$B$2:$B$14,$A{ri},FACTIONS_LIVE!$C$2:$C$14)']]
 side.get_range(f'C{ri}').formulas=[[f'=SUMIF(FACTIONS_LIVE!$B$2:$B$14,$A{ri},FACTIONS_LIVE!$D$2:$D$14)']]
 side.get_range(f'D{ri}').formulas=[[f'=SUMIF(FACTIONS_LIVE!$B$2:$B$14,$A{ri},FACTIONS_LIVE!$E$2:$E$14)+SUMIF(FACTIONS_LIVE!$B$2:$B$14,$A{ri},FACTIONS_LIVE!$F$2:$F$14)']]
 side.get_range(f'E{ri}').formulas=[[f'=SUMIF(FACTIONS_LIVE!$B$2:$B$14,$A{ri},FACTIONS_LIVE!$I$2:$I$14)+SUMIF(FACTIONS_LIVE!$B$2:$B$14,$A{ri},FACTIONS_LIVE!$J$2:$J$14)+SUMIF(FACTIONS_LIVE!$B$2:$B$14,$A{ri},FACTIONS_LIVE!$K$2:$K$14)']]
 side.get_range(f'F{ri}').formulas=[[f'=SUMIF(FACTIONS_LIVE!$B$2:$B$14,$A{ri},FACTIONS_LIVE!$L$2:$L$14)+SUMIF(FACTIONS_LIVE!$B$2:$B$14,$A{ri},FACTIONS_LIVE!$M$2:$M$14)']]
 side.get_range(f'G{ri}').formulas=[[f'=COUNTIF(FACTIONS_LIVE!$B$2:$B$14,$A{ri})']]
side.get_range('A7:B10').values=[['Reading notes','Good/Evil are military alignments, not moral judgments on peoples'],
['Independent','Never automatically counted under either camp'],['Model','Cereal first shots and historical nonfarm national-income ratios'],
['GDP warning','These are analogical nominal-value indices, not verified actual Second Age national GDP']]
# Objections
ob_headers=['ID','Sub-area','Old owner','Step3K land comparison','New GDP analogue','Historic years','Source URL','Mismatch','Existing land objection','Second objection','Third objection','Next verification']
obj.get_range_by_indexes(0,0,1,len(ob_headers)).values=[ob_headers]
ob_rows=[[r['sector_id'],r['subarea'],r['faction_step3k'],r['step3k_land_analogue'],r['new_output_profile'],r['historic_year'],r['source_url'],r['historical_transfer_issue'],r['first_land_use_objection'],r['second_land_use_objection'],r['third_land_use_objection'],r['next_specific_test']] for r in obj_ro]
obj.get_range_by_indexes(1,0,len(ob_rows),len(ob_headers)).values=ob_rows
raw_keys=['preset','sector_id','subarea','owner','allocated_km2','anchor_crop_t','economic_profile','total_value_tGVE']
raw.get_range_by_indexes(0,0,1,len(raw_keys)).values=[raw_keys]
raw.get_range_by_indexes(1,0,len(sector_ro),len(raw_keys)).values=[[r[k] if k in ['preset','sector_id','subarea','owner','economic_profile'] else float(r[k]) for k in raw_keys] for r in sector_ro]
# Formatting
blue='#183153';green='#1F6C72';light='#EAF1F5'
for s,nc in [(intro,2),(sec,len(colnames)),(pro,len(pro_header)),(fac,len(fac_headers)),(side,len(side_headers)),(obj,len(ob_headers)),(raw,len(raw_keys))]:
 s.get_range_by_indexes(0,0,1,nc).format={'fill':blue,'font':{'bold':True,'color':'#FFFFFF'},'row_height':28}
 s.freeze_panes.freeze_rows(1)
 s.get_range_by_indexes(0,0,100 if s==sec else 30,1).format.column_width=17
sec.get_range('B1:B75').format.column_width=36
sec.get_range('C1:H75').format.column_width=18
sec.get_range('I1:AI75').format.column_width=17
sec.get_range('AJ1:AL75').format.column_width=44
sec.get_range('C2:C75').format.fill='#E3F2FD'
sec.get_range('E2:H75').format.fill='#E3F2FD'
sec.get_range('I2:N75').format.fill='#F3F5F7'
sec.get_range('O2:AI75').set_number_format('#,##0.0')
sec.get_range('I2:N75').set_number_format('#,##0.0')
pro.get_range('B1:D7').format.column_width=38
pro.get_range('E1:T7').format.column_width=16
pro.get_range('E2:T7').set_number_format('0.000')
fac.get_range('A1:B14').format.column_width=20
fac.get_range('C1:P14').format.column_width=23
fac.get_range('C2:P14').set_number_format('#,##0')
side.get_range('A1:G10').format.column_width=28
side.get_range('B2:F4').set_number_format('#,##0')
obj.get_range('B1:L75').format.column_width=34
raw.get_range('A1:H179').format.column_width=23
intro.get_range('A1:A21').format.column_width=52
intro.get_range('B1:B21').format.column_width=85
intro.get_range('B3').format.fill='#D7F1DA'
intro.get_range('B8:B10').format.fill='#D7F1DA'
# Data validation for edit columns
sec.get_range('C2:C75').data_validation={'rule':{'type':'list','values':FACTIONS}}
sec.get_range('E2:E75').data_validation={'rule':{'type':'list','values':[r['profile'] for r in source_ro]}}
sec.get_range('F2:F75').data_validation={'rule':{'type':'list','values':['0','1']}}
print('inspect',w.inspect({'kind':'table','range':'FACTIONS_LIVE!A1:D5','include':'values,formulas','table_max_rows':6,'table_max_cols':5}).ndjson[:1500])
try:
 e=w.inspect({'kind':'match','search_term':'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A','options':{'use_regex':True,'max_results':30},'summary':'formula check'})
 print('ERRORS',e.ndjson[:1000])
except Exception as e:print('scan issue',e)
p=ROOT/'Last_Alliance_Step3L_Historical_Whole_Economy_EDITABLE.xlsx'
SpreadsheetFile.export_xlsx(w).save(str(p))
print('Workbook saved',p,p.stat().st_size)
