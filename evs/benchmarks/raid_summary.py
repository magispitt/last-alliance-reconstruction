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
    # Large armies fed by trains, by what raids took that month: months, their need, what they went without, what was
    # taken, and how many went hungry or were falling back in that month or one of the next two.
    big={}
    q=d+'/roads.jsonl'
    if os.path.exists(q):
        R=[json.loads(l) for l in open(q)];later={}
        for r in R:
            for g in r[10]:later[g,r[0]]=(r[4]>0.1*max(1,r[3]),r[9])
        for r in R:
            k='force' if r[6]>0 else 'army' if r[11]>0 else 'small' if r[7]>0 else 'none';c=big.setdefault(k,[0]*7)
            nx=[later.get((g,r[0]+i)) for g in r[10] for i in(0,1,2)];nx=[y for y in nx if y]
            for i,v in enumerate((1,r[3],r[4],r[6]+r[7]+r[11],any(y[0] for y in nx),any(y[1] for y in nx),r[8])):c[i]+=v
        big['each']=[[r[0],r[1],r[2],r[8],round((r[6])/max(1,r[3]),2),round(r[4]/max(1,r[3]),2),r[9]] for r in R if r[6]>0]
    # Raiding parties by the men they set out with: how many, months out, months in which they stopped food, rations stopped,
    # men at the start and at the end. Guards and hunters the same way.
    sizes={};q=d+'/parties.jsonl'
    if os.path.exists(q):
        P={}
        for l in open(q):
            x=json.loads(l);P.setdefault(x[1],[]).append(x)
        for k,v in P.items():
            n=v[0][3];b=k.rsplit('-',2)[1]+' '+next(str(m) for m in(100,300,1000,3000,10**6) if n<=m);c=sizes.setdefault(b,[0]*6)
            for i,y in enumerate((1,len(v),sum(x[4]>0 for x in v),sum(x[4] for x in v),n,v[-1][3])):c[i]+=y
    wars[name]={'sizes':sizes,'end':z.get('end'),'big':big,'at':at,'bands':z.get('bands'),'short':z.get('short'),'robbed':z.get('robbed'),'mordor':z['mordor'],
        'battles':fights(z.get('battles',[]),name[:4]),'taken':z.get('taken'),
        'err':[l[:300] for l in open(d+'/log.txt') if l.startswith(('ERROR','STOP'))][:3]}
# GitHub keeps ten notes a step, each up to 4096 characters: the second argument says which ten.
data=base64.b64encode(gzip.compress(json.dumps(wars,ensure_ascii=False,separators=(',',':')).encode(),9)).decode();k=int(sys.argv[2])
if k==0:print(len(wars),'wars',len(data),'characters')
for i in range(k*10,k*10+10):
    if data[i*3800:]:print(f'::notice title=part {i:02d}::{data[i*3800:(i+1)*3800]}')
