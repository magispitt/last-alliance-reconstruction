"""Extract exact source scripts and the inputs for a reproducible scale audit."""
import io,json,hashlib
from pathlib import Path
from zipfile import ZipFile
ROOT=Path(__file__).resolve().parents[1]
OUT=Path('/tmp/scale-source')
WANTED={'inputs/SA3429_Custom_Claim_Cells.csv','scripts/measure_subareas.py','scripts/match_historical_systems.py','build_first_shots.py','scripts/build_last_alliance_step3L.py','Last_Alliance_Step3M_First_Shot_Population_Military/scripts/build_step3m.py','Last_Alliance_Step3N_First_Shot_Fiscal_Logistics/scripts/build_step3n.py','scripts/model_economy.py','sources/dem.jpg','sources/dem.wld','outputs/SA3429_Step2_Terrain_Classes_400m.tif','inputs/Step3_Preset_Allocated_Subareas.csv','inputs/Step3_Standalone_Subarea.csv','inputs/Step3J_74_Comparisons.csv','inputs/Historical_Numeric_Source_Library.csv'}
def main():
    OUT.mkdir(exist_ok=True)
    seen={}
    def walk(z,depth=0):
        for m in z.infolist():
            if m.is_dir():continue
            if m.filename in WANTED:
                data=z.read(m); p=OUT/Path(m.filename).name
                if p.exists():assert p.read_bytes()==data,p
                else:p.write_bytes(data)
                seen[m.filename]=hashlib.sha256(data).hexdigest()
            if m.filename.endswith('.zip'):
                assert depth<64 and m.file_size<150_000_000
                with ZipFile(io.BytesIO(z.read(m))) as child:walk(child,depth+1)
    with ZipFile('/tmp/last_alliance_reconstruction_cumulative.zip') as z:walk(z)
    assert set(seen)==WANTED,WANTED-set(seen)
    (OUT/'manifest.json').write_text(json.dumps(seen,indent=2))
    for p in sorted(OUT.glob('*.py')):
        print('SOURCE_BEGIN',p.name)
        print(p.read_text())
        print('SOURCE_END',p.name)
if __name__=='__main__':main()
