"""Re-execute archived Step2 terrain screen with physical metric interpreted at 1x/2x.
The underlying fictional GIS coordinates remain native for rasterization; ONLY
the physical pixel spacing and polygon area metadata change. No terrain classes
are treated as actual slope, arable hectares or measured Second Age vegetation.
"""
import csv,json,math,shutil,subprocess,sys
from pathlib import Path
from collections import defaultdict
ROOT=Path(__file__).resolve().parents[1]
SRC=Path('/tmp/scale-source'); GEO=Path('/tmp/economic-geometry')
OUT=Path('/tmp/scale-terrain')
def read(p):
    with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def replay(label,factor):
    root=OUT/label;base=root/'sources';scripts=root/'scripts'
    for p in [base,scripts]:p.mkdir(parents=True,exist_ok=True)
    for name in ['dem.jpg','dem.wld']:shutil.copyfile(SRC/name,base/name)
    shutil.copyfile(GEO/'Middle_Earth_geo_data.gpkg',base/'Middle_Earth_geo_data.gpkg')
    for name,prop in [('SA3429_Custom_Claim_Cells.geojson','Area km2'),('SA3429_SUBAREA_CLAIMS.geojson','gross_km2'),('SA3429_STUDY_DOMAIN.geojson',None)]:
        d=json.loads((GEO/name).read_text())
        if prop:
            for f in d['features']:f['properties'][prop]*=factor**2
        (base/name).write_text(json.dumps(d))
    src=(SRC/'measure_subareas.py').read_text()
    assert src.count('PIX_M=400.2')==1 and src.count('-2141911.5)<2')==1
    src=src.replace('PIX_M=400.2',f'PIX_M={400.2*factor}')
    src=src.replace('-2141911.5)<2',f'-{2141911.5*factor**2})<2')
    p=scripts/'measure_subareas.py';p.write_text(src)
    subprocess.run([sys.executable,str(p)],cwd=root,check=True)
    return read(root/'outputs/SA3429_Step2_Cell_Terrain.csv')
def main():
    native=replay('native',1);double=replay('double',2)
    original=read(GEO/'SA3429_Step2_Cell_Terrain.csv')
    def idx(rows):
        d={r['Cell ID']:r for r in rows};assert len(d)==len(rows)==777
        return d
    a,b,c=map(idx,[original,native,double]);assert a.keys()==b.keys()==c.keys()
    classes=[f'C{i} km2' for i in range(1,11)]
    overlays=['Within 8km mapped river all land km2','Tonal gradient <=3 all land km2','Tonal gradient 3-6 all land km2','Tonal gradient >6 all land km2','Near river gentle tonal including forest km2']
    cols=['Area km2',*classes,*overlays]
    worst={k:0 for k in cols};total_native_error={k:0 for k in cols}
    rows=[]
    for cid,x in a.items():
        y,z=b[cid],c[cid]
        for key in ['Minimal owner','Central owner','Maximal owner','Minimal sector','Central sector','Maximal sector','Sample pixel count']:
            assert x[key]==y[key]==z[key],(cid,key,x[key],y[key],z[key])
        for k in cols:
            err=abs(float(x[k])-float(y[k]))
            worst[k]=max(worst[k],err);total_native_error[k]+=err
        for v in (x,y,z):
            assert abs(sum(float(v[k]) for k in classes)-float(v['Area km2']))<.001
        assert math.isclose(float(z['Area km2']),4*float(y['Area km2']),abs_tol=.000001)
        rows.append({'cell':cid,'owner':x['Central owner'],**{k:{'native':float(y[k]),'double':float(z[k])} for k in cols}})
    # Fail closed for significant native replay differences; allow small floating-point/raster-library discrepancies.
    assert max(total_native_error.values())/2141911.5<.001,total_native_error
    result={'classification':'CONDITIONAL_CASE','scope':'Step2 screen only, not used to cap Step3K; physical pixel size 400.2 ->800.4m; fixed physical 8km buffer and 1.0005km smoothing; native rasterization unchanged','cells':len(rows),'max_native_cell_residual_km2':worst,'sum_abs_native_residual_km2':total_native_error,'groups':[]}
    for owner in ['ALL','Gondor','Arnor','Mordor','Lindon','Greenwood','Lorinand','Imladris','Harad','Khand','Rhun','Umbar']:
        rr=[r for r in rows if owner=='ALL' or r['owner']==owner]
        if not rr:continue
        result['groups'].append({'owner':owner,'cells':len(rr),**{k:{s:sum(r[k][s] for r in rr) for s in ('native','double')} for k in cols}})
    (OUT/'summary.json').write_text(json.dumps(result,indent=2)+'\n')
    (OUT/'cell_results.json').write_text(json.dumps(rows,indent=2)+'\n')
    print('TERRAIN_SCALE_RESULT',json.dumps(result))
if __name__=='__main__':main()
