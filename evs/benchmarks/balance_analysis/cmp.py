import gzip,json,collections as C,os
D='evs/benchmarks/balance_results/'
g=["Lindon","Eregion","Khazad-dûm","Mainland Númenóreans","Númenórean relief (1700)"]
W=set(g+["Native Eriador Men","Blue Mountains Dwarves","Bruinen valley local inhabitants","Men of Eryn Vorn"])
E4=["Rhûn","Khand","Near Harad","Far Harad"]
G=json.load(open('evs/benchmarks/balance_analysis/geo.json'));land=G['hexes'];tn={h:(o,n) for h,o,n in G['towns']}
WL=set(g+["Native Eriador Men","Blue Mountains Dwarves","Bruinen valley local inhabitants","Men of Eryn Vorn","Dunlending ancestors","Western woods","Hostile Mountain Men","Calenardhon allies","Men of Minhiriath and Enedwaith"])
for v in('again','pr229'):
    A=C.defaultdict(list)
    for s in range(1,11):
        r=[json.loads(l) for l in gzip.open(D+f'1693-{s}-{v}.jsonl.gz','rt')];z=r[-1];d=json.load(gzip.open(D+f'1693-{s}-{v}.talks.json.gz','rt'))
        x=min(r,key=lambda q:abs(q['t']-84));M=lambda q:q['men'].get('Mordor',0)/1e3;Q=lambda q:sum(q['men'].get(f,0) for f in g[:4])/1e3
        a={f:next((q['t'] for q in r if [f,'allied'] in q['mordor']),None) for f in E4}
        jw=[(t[0],t[2]) for t in d['talks'] if t[2] in E4 and t[3]=='join-war' and t[4] in g and t[6]]
        ask=[(t[0],t[1],t[2],t[3]) for t in d['talks'] if t[2] in E4 and (t[1]=='Mordor')]
        def own(q):
            while q not in G['groups'] and q in d['parent']:q=d['parent'][q]
            return G['groups'].get(q,[None])[0]
        west={}
        for y,at in d['at'].items():
            c=C.Counter(own(q) for q,h in at.items() if land.get(h) in WL and own(q) in E4)
            if c:west[y]=dict(c)
        b=[] ;cap={}
        if 'battles' in z:
            for q in z['battles']:
                for i,p in enumerate(q['sides']):
                    if set(p)&set(['Mordor']+E4) and set(q['sides'][1-i])&set(g):b.append((q['turn'],q['won']==i,bool(set(p)&set(E4)),q['lost'][i],q['lost'][1-i]))
            for c in z['captures']:
                if c['turn']<=81 and c['hex'] in tn and tn[c['hex']][0] in W:cap[c['hex']]=c['holder']
            ev=set(['Mordor','Dunlending ancestors','Hostile Mountain Men']+E4)
            held=[tn[h][1] for h,o in cap.items() if o in ev and tn[h][0]!=o]
            ost=[c['turn'] for c in z['captures'] if c['hex'] in('76,19','92,10','30,26') and c['holder'] in ev]
            key=[(tn[c['hex']][1][:12],c['turn'],c['holder']) for c in z['captures'] if c['hex'] in('76,19','92,10','30,26') and c['turn']<107]
        else:held=None;key=None
        e=z.get('end');A['b'].append((len(b),sum(q[1] for q in b),sum(q[2] for q in b)))
        lost=lambda f:sum(z['lost'].get(f,{}).values())/1e3
        A['m84'].append(M(x));A['q84'].append(Q(x));A['mend'].append(M(z));A['qend'].append(Q(z)+z['men'].get(g[4],0)/1e3);A['ml'].append(lost('Mordor'));A['ql'].append(sum(lost(f) for f in g));A['el'].append(sum(lost(f) for f in E4))
        A['held'].append(None if held is None else len(held))
        print(v,s,e and(e['kind'],e.get('since')),'t',z['t'],'M84 %d West84 %d'%(M(x),Q(x)),'allied',a,'join v west',jw[:4],'n asks',len(ask),ask[:1],'\n     in west',{k:w for k,w in west.items()},'\n     1699 held',held,'keys',key,'battles v west',len(b),'won',sum(q[1] for q in b),'east in',sum(q[2] for q in b),'pre84',sum(q[0]<84 for q in b),sum(q[0]<84 and q[1] for q in b))
    n=lambda k:round(sum(A[k])/len(A[k]),1);print(v,{k:n(k) for k in('m84','q84','mend','qend','ml','ql','el')},'held',A['held'],'battles',[sum(q[i] for q in A['b']) for i in range(3)])
