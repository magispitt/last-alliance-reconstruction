#!/usr/bin/env python3
"""Reproduce v24 from a pristine v23 build; no private reference artwork required."""
from pathlib import Path
import argparse,hashlib,json,shutil,subprocess,sys
ROOT=Path(__file__).resolve().parents[1]
OVERLAY=ROOT/'campaigns/evs/v0.24'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--base',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--test',action='store_true');a=p.parse_args()
 base=a.base.resolve();out=a.out.resolve();manifest=json.loads((OVERLAY/'BUILD_MANIFEST_V24.json').read_text())
 for name,digest in manifest['base_sha256'].items():
  if not (base/name).is_file() or sha(base/name)!=digest:raise SystemExit('Build pristine v23 first; missing or changed '+name)
 if out.exists() or out.is_relative_to(base):raise SystemExit('Use a new output folder outside v23')
 shutil.copytree(base,out,ignore=shutil.ignore_patterns('__pycache__','.git','campaign-save*.json','previous-campaign.json','IMPORT_MANIFEST.json'))
 for name in manifest['overlay_files']:
  dst=out/name;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(OVERLAY/name,dst)
 subprocess.run([sys.executable,'refine_geography_v24.py'],cwd=out,check=True)
 for name,digest in manifest['generated_sha256'].items():
  if sha(out/name)!=digest:raise SystemExit('Generated file mismatch: '+name)
 print('Verified exact generated v24 data:',out)
 if a.test:subprocess.run([sys.executable,'test_geography_v24.py',str(base)],cwd=out,check=True)
 print('Launch with python play.py or Start Campaign.bat. No Git push performed.')
if __name__=='__main__':main()
