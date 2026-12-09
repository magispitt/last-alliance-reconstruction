#!/usr/bin/env python3
"""Build v19 from the preserved v18 checkout without changing v18 or saves."""
from pathlib import Path
import argparse,hashlib,json,shutil,subprocess,sys
ROOT=Path(__file__).resolve().parents[1]
OVERLAY=ROOT/'campaigns/evs/v0.19'
BASE=ROOT/'campaigns/evs/v0.18'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--base',type=Path,default=BASE);p.add_argument('--out',type=Path,required=True);p.add_argument('--test',action='store_true');a=p.parse_args()
 base=a.base.resolve();out=a.out.resolve();manifest=json.loads((OVERLAY/'BUILD_MANIFEST.json').read_text())
 for name,digest in manifest['base_sha256'].items():
  if not (base/name).is_file() or sha(base/name)!=digest:raise SystemExit('Restore pristine v18 first; missing or changed '+name)
 if out.exists() or out.is_relative_to(base):raise SystemExit('Use a new output folder outside v18')
 shutil.copytree(base,out,ignore=shutil.ignore_patterns('__pycache__','.git','campaign-save*.json','previous-campaign.json','IMPORT_MANIFEST.json'))
 for name in manifest['overlay_files']:
  dst=out/name;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(OVERLAY/name,dst)
 subprocess.run([sys.executable,'complete_affiliations_v19.py'],cwd=out,check=True)
 for name,digest in manifest['generated_sha256'].items():
  if sha(out/name)!=digest:raise SystemExit('Generated file mismatch: '+name)
 print('Verified exact generated v19 data:',out)
 if a.test:subprocess.run([sys.executable,'test_affiliations_v19.py',str(base)],cwd=out,check=True)
 print('Launch with python play.py or Start Campaign.bat. No Git push performed.')
if __name__=='__main__':main()
