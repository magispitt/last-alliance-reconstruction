"""Short figures from every raid war under a folder, printed as notes on the job so they can be read there.
python3 raid_summary.py <folder> <0, 1, 2>"""
import base64,glob,gzip,json,os,sys
WEST={'1693':{"Lindon","Eregion","Khazad-dûm","Mainland Númenóreans","Númenórean relief (1700)"},'3429':{"Gondor","Arnor","Lindon","Imladris","Lórinand","Greenwood"}}
def fights(bs,start):
    """[battles, lost] by the smaller side's size, and Mordor's wins of its battles against the west"""
    o={k:[0,0] for k in('to300','to1000','more')};o['mordor']=[0,0]
    for b in bs:
        c=o['to300' if min(b['fought'])<=300 else 'to1000' if min(b['fought'])<=1000 else 'more'];c[0]+=1;c[1]+=sum(b['lost'])
        for i,p in enumerate(b['sides']):
            if 'Mordor' in p and set(b['sides'][1-i])&WEST[start]:o['mordor'][0]+=b['won']==i;o['mordor'][1]+=1
    return o
wars={}
for p in sorted(glob.glob(sys.argv[1]+'/**/data.jsonl',recursive=True)): # a later stretch replaces the earlier one
    d=os.path.dirname(p);rows=[json.loads(l) for l in open(p)]
    if not rows or 'end' not in rows[-1]:continue # not finished
    z=rows[-1];name=os.path.basename(d)
    snap=lambda q:{k:q.get(k) for k in('t','men','towns','raids','out')}|{'lost':{f:sum(v.values()) for f,v in q['lost'].items()}}
    at=[snap(min(rows,key=lambda q:abs(q['t']-m))) for m in(36,72)]+[snap(z)]
    wars[name]={'end':z.get('end'),'at':at,'bands':z.get('bands'),'short':z.get('short'),'robbed':z.get('robbed'),'mordor':z['mordor'],
        'battles':fights(z.get('battles',[]),name[:4]),'taken':z.get('taken'),
        'err':[l[:300] for l in open(d+'/log.txt') if l.startswith(('ERROR','STOP'))][:3]}
# GitHub keeps ten notes a step, each up to 4096 characters: the second argument says which ten.
data=base64.b64encode(gzip.compress(json.dumps(wars,ensure_ascii=False,separators=(',',':')).encode(),9)).decode();k=int(sys.argv[2])
if k==0:print(len(wars),'wars',len(data),'characters')
for i in range(k*10,k*10+10):
    if data[i*3800:]:print(f'::notice title=part {i:02d}::{data[i*3800:(i+1)*3800]}')
