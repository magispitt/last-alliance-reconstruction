"""Build one self-contained cumulative ZIP, with SHA256 manifest and nested prior checkpoint."""
from pathlib import Path
import hashlib, zipfile, json
R=Path(__file__).resolve().parents[1];OUT=R.parent/'Last_Alliance_Step4D_Round_D_Operational_Integration_CUMULATIVE.zip'
manifest=R/'SHA256_MANIFEST.txt'
files=sorted(p for p in R.rglob('*') if p.is_file() and p!=manifest)
manifest.write_text('\n'.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+str(p.relative_to(R)) for p in files)+'\n',encoding='utf-8')
files.append(manifest)
with zipfile.ZipFile(OUT,'w',allowZip64=True) as z:
 for p in files:
  # Do not waste time re-compressing the already compressed 35MB historical archive.
  comp=zipfile.ZIP_STORED if p.suffix.lower() in ('.zip','.xlsx') else zipfile.ZIP_DEFLATED
  z.write(p,arcname=f'{R.name}/{p.relative_to(R)}',compress_type=comp,compresslevel=6 if comp==zipfile.ZIP_DEFLATED else None)
with zipfile.ZipFile(OUT) as z:
 assert z.testzip() is None,'ZIP integrity failure'
 data=z.read(f'{R.name}/{manifest.name}').decode().splitlines()
 assert len(data)==len(files)-1
 for line in data:
  h,name=line.split('  ',1)
  if hashlib.sha256(z.read(f'{R.name}/{name}')).hexdigest()!=h:raise AssertionError(name)
print(json.dumps({'path':str(OUT),'bytes':OUT.stat().st_size,'checked_files':len(data),'zip_ok':True},indent=2))
