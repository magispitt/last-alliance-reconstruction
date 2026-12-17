"""Replay exact archived Step3K/L/M/N scripts at native and 2x linear scale.
Only area inputs are changed; whole-area historical fractions and institutions remain
fixed. Old Step3 terrain-model output columns are comparison-only, not recalculated.
No accepted historical files, A2 adjustments or actual deployments are changed.
"""
import csv,json,math,os,shutil,subprocess,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SRC=Path('/tmp/scale-source')
OUT=Path('/tmp/scale-rerun')
PRESETS=('Minimal','Central','Maximal')
def read(p):
    with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def scale_csv(src,dst,cols,factor):
    rows=read(src);assert rows and set(cols)<=rows[0].keys(),(src,cols)
    for r in rows:
        for c in cols:r[c]=str(float(r[c])*factor)
    with dst.open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
def run(p,env=None):
    subprocess.run([sys.executable,str(p)],cwd=p.parent,env=env,check=True)
def replay(name,factor):
    root=OUT/name;k=root/'K';l=root/'L';m=root/'M';n=root/'N'
    for p in [k/'inputs',l,m/'scripts',m/'inputs/step3L/outputs',m/'outputs',n/'scripts',n/'source_inputs',n/'outputs']:p.mkdir(parents=True,exist_ok=True)
    for f in ['Historical_Numeric_Source_Library.csv','Step3_Preset_Allocated_Subareas.csv','Step3_Standalone_Subarea.csv']:
        shutil.copyfile(SRC/f,k/'inputs'/f)
    scale_csv(SRC/'SA3429_Custom_Claim_Cells.csv',k/'inputs/SA3429_Custom_Claim_Cells.csv',['Area km2'],factor)
    scale_csv(SRC/'Step3J_74_Comparisons.csv',k/'inputs/Step3J_74_Comparisons.csv',['full_claim_km2'],factor)
    shutil.copyfile(SRC/'build_first_shots.py',k/'build_first_shots.py');run(k/'build_first_shots.py')
    shutil.copyfile(SRC/'build_last_alliance_step3L.py',l/'build_last_alliance_step3L.py')
    run(l/'build_last_alliance_step3L.py',dict(os.environ,LA_STEP3K_ROOT=str(k),LA_STEP3L_OUT=str(l)))
    for f in ['SA3429_74_Sector_Economy_By_Preset.csv','74_Region_Specific_Objections.csv','GOOD_EVIL_INDEPENDENT_All_Presets.csv']:
        shutil.copyfile(l/f,m/'inputs/step3L/outputs'/f)
    shutil.copyfile(SRC/'build_step3m.py',m/'scripts/build_step3m.py');run(m/'scripts/build_step3m.py')
    for f in ['SA3429_178_Regional_Population_Military_First_Shots.csv','74_Region_Population_Military_Objections_FOR_LATER.csv']:
        shutil.copyfile(m/'outputs'/f,n/'source_inputs'/f)
    shutil.copyfile(SRC/'build_step3n.py',n/'scripts/build_step3n.py');run(n/'scripts/build_step3n.py')
    return read(n/'outputs/SA3429_178_Region_First_Shot_Fiscal_Logistics.csv')
def main():
    OUT.mkdir(exist_ok=True)
    native=replay('native',1);double=replay('double',4)
    baseline=read(ROOT/'archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv')
    def index(rows):
        result={(r['preset'],r['sector_id']):r for r in rows}
        assert len(rows)==len(result)==178
        return result
    b,x,y=map(index,[baseline,native,double]);assert set(b)==set(x)==set(y)
    cols={'area_km2':'allocated_km2','grain_t':'step3K_grain_t','value_tGVE':'step3L_value_tGVE','population':'estimated_residents','field':'field_army_comparator','roman90':'roman_all_in_vs_step3M_field_comparator_90d','roman365':'roman_all_in_vs_step3M_field_comparator_365d'}
    worst_native={k:0 for k in cols};worst_double={k:0 for k in cols};records=[]
    for key in sorted(b):
        a,c,e=b[key],x[key],y[key]
        assert a['owner']==c['owner']==e['owner'] and a['alignment']==c['alignment']==e['alignment']
        z={'preset':key[0],'sector':key[1],'owner':a['owner'],'alignment':a['alignment'],'classification':'CONDITIONAL_CASE'}
        for k,v in cols.items():
            original,control,corrected=map(float,[a[v],c[v],e[v]])
            worst_native[k]=max(worst_native[k],abs(original-control))
            worst_double[k]=max(worst_double[k],abs(corrected-4*control))
            # Native rerun is essential: fails closed if original scripts do not reproduce Step3Q.
            assert math.isclose(original,control,rel_tol=1e-9,abs_tol=.02),(key,k,original,control)
            assert math.isclose(corrected,4*control,rel_tol=1e-5,abs_tol=.2),(key,k,corrected,4*control)
            z[k+'_native']=control;z[k+'_double']=corrected
        records.append(z)
    def aggregate(group):
        result=[]
        for preset in PRESETS:
            for g in sorted({z[group] for z in records if z['preset']==preset}):
                rows=[z for z in records if z['preset']==preset and z[group]==g]
                result.append({'preset':preset,group:g,**{k+'_'+s:sum(z[k+'_'+s] for z in rows) for k in cols for s in ('native','double')}})
        return result
    summary={'classification':'CONDITIONAL_CASE','method':'exact archived K,L,M,N scripts, native replay and area x4; not a terrain or A2 rerun','rows':len(records),'max_native_absolute_residual':worst_native,'max_double_vs_fourfold_absolute_residual':worst_double,'factions':aggregate('owner'),'coalitions':aggregate('alignment')}
    for name,data in [('sector_results.json',records),('summary.json',summary)]:
        (OUT/name).write_text(json.dumps(data,indent=2)+'\n')
    print('SCALE_REPLAY_RESULT',json.dumps(summary))
if __name__=='__main__':main()
