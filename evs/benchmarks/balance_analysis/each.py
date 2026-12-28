"""What happened in each war: python3 -I each.py <1693|3429> <variant, may be empty> <geo file>"""
import gzip,json,sys,os
st,v,gf=sys.argv[1:];G=json.load(open(gf));tn={h:(o,n) for h,o,n in G['towns']};D='evs/benchmarks/balance_results/'
v=v and '-'+v;y0=int(st)
def date(t):m=(t+2)%12;return "JFMAMJJASOND"[m]+f"{m+1:02}/{y0+(t+2)//12}"
KEY={'1693':['Khazad-dûm','Ost-in-Edhil','Grey Havens','Barad-dûr','Morannon'],'3429':['Minas Ithil','Osgiliath','Minas Anor','Pelargir','Isengard','Annúminas','Fornost Erain','Rivendell','Khazad-dûm','Grey Havens','Amon Lanc','Barad-dûr','Morannon']}[st]
P=['Khand','Rhûn','Near Harad','Far Harad','Lindon','Imladris','Greenwood','Lórinand','Arnor','Khazad-dûm','Mainland Númenóreans']
for s in range(1,11):
    f=f'{D}{st}-{s}{v}'
    r=[json.loads(l) for l in gzip.open(f+'.jsonl.gz','rt')];z=r[-1]
    d=json.load(gzip.open(f+'.talks.json.gz','rt'));x=json.load(open(f+'.captures.json')) if os.path.exists(f+'.captures.json') else None
    cap=x['captures'] if x else z.get('captures',[]);t=x['turn'] if x else z['t'];tw=x['towns'] if x else z['towns']
    hist={k:[] for k in KEY};own={h:o for h,(o,n) in tn.items()}
    for c in cap:
        n=tn.get(c['hex'],(0,''))[1]
        if n in hist and own.get(c['hex'])!=c['holder']:hist[n].append(date(c['turn'])+' '+c['holder']);own[c['hex']]=c['holder']
    seen=lambda p,k:next((q['t'] for q in r if [p,k] in q['mordor']),None)
    joined={}
    for q in d['talks']:
        if q[3]=='join-war' and q[6]:joined.setdefault((q[2],q[4]),date(q[0]))
    print(f"#{s} t={t} {date(t)} end={z.get('end') and (z['end']['kind'],z['end'].get('since') is not None and date(z['end']['since']))}")
    print('   ',{k:h[:6] for k,h in hist.items() if h})
    print('    towns',{k:tw.get(k,0) for k in(['Lindon','Eregion','Mordor','Rhûn','Khand'] if st=='1693' else ['Gondor','Arnor','Lindon','Imladris','Mordor','Rhûn','Khand','Near Harad','Far Harad','Umbar'])},'men',{k:round(z['men'].get(k,0)/1000) for k in('Mordor','Gondor','Arnor','Lindon')})
    E=['Mordor'] if st=='3429' else ['Lindon','Eregion','Khazad-dûm','Mainland Númenóreans','Mordor']
    print('    joined',{f'{a} v {b}':q for (a,b),q in joined.items() if a in P and b in E},'hostile to Mordor',{p:date(seen(p,'hostile')) for p in P if seen(p,'hostile') is not None})
