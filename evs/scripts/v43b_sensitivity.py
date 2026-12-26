"""Conditional broad-role wrapper. Requires original v42 optimizer, source workbook and state ZIP.
Usage: EVS_INPUT_ROOT=/path/to/replay python v43b_sensitivity.py /path/to/evs_roster_compare.py
No new eligible profiles; do not adopt as historical estimates.
"""
import pathlib, sys
src=pathlib.Path(sys.argv[1]).read_text()
roles={}
for role,ids in {'A':'ha galbow woodbow sent dwa dwr ered numa milbow huscbow orcbow track harbow watchbow mahblow khandbow gobbow eastbow','C':'westknight westknightbow galk galkbow rider out warg wargbase wargbow harc harcbow serpc serpcbow mahc mahcblow khandc eastc','X':'mum chariot chariotking'}.items():
 for i in ids.split():roles[i]=role
T={'Lindon':(65,30,5),'Eregion':(67,30,3),'Greenwood':(63,35,2),'Lórinand':(63,35,2),'Khazad-dûm':(85,15,0),'Iron Hills':(90,10,0),'Northern Longbeards':(80,20,0),'Blue Mountains Dwarves':(80,20,0),'Northmen':(45,20,35),'Mainland Númenóreans':(75,25,0),'Native Eriador Men':(70,25,5),'Calenardhon allies':(60,25,15),'Southern Westlands':(65,30,5),'Men of Minhiriath and Enedwaith':(60,38,2),'Hostile Mountain Men':(65,33,2),'Mordor':(65,30,5),'Northern Orcs':(60,35,5),'Harad':(49,26,25),'Rhûn':(40,25,35),'Khand':(45,25,30),'Dorwinion':(60,30,10),'Native peoples of future Umbar':(65,30,5)}
def role(q):return 'S' if q['e'] or not q['person'] else roles.get(q['id'],'M')
def calibrate(p,f,reg):
 target=dict(zip('MAC',T[reg] if reg in T else T[f])); totals={r:sum(q['weight'] for q in p if role(q)==r) for r in 'MAC'}
 missing=sum(target[r] for r in 'MAC' if not totals[r]); active=100-missing
 for q in p:
  r=role(q)
  if r in 'MAC':q['weight']=q['weight']*target[r]/totals[r]*100/active if totals[r] and active else 0
  if f=='Northmen' and q['id']=='out':q['weight']=target['C']*.07
  if f=='Northmen' and q['id']=='rider':q['weight']=target['C']*.93
 print('CALIBRATE',reg,target,totals,'unrepresented',missing,flush=True)
src=src.replace("# preserve original region, not pool jurisdictions", "calibrate(p,f,reg)\n # preserve original region, not pool jurisdictions")
src=src.replace("ROOT/'EVS_v42_roster_comparison'","ROOT/'EVS_v43b_sensitivity'")
exec(compile(src,'v42-conditional-wrapper','exec'))
