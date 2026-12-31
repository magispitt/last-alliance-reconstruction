"""Why wars under a folder did not finish: the end of each log and its errors, as notes on the job. python3 raid_stops.py <folder>"""
import glob,os,sys
last={}
for p in sorted(glob.glob(sys.argv[1]+'/**/log.txt',recursive=True)):last[os.path.basename(os.path.dirname(p))]=p
for k,p in last.items():
    if os.path.exists(os.path.dirname(p)+'/done.json'):continue
    ls=open(p,errors='replace').read().split('\n');bad=[i for i,l in enumerate(ls) if l.startswith(('ERROR','STOP'))]
    t=' // '.join(l[:300] for i in bad[-2:] for l in ls[i:i+7])+' ## '+' // '.join(l[:200] for l in ls[-6:])
    print(f'::notice title=stop {k}::{t[:3500]}')
