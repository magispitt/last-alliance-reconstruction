"""Versions of the fortress rules side by side, to one month: python3 -I fortcmp.py <1693|3429> <month> variants... ("old" = no variant)"""
import json,gzip,sys,os,collections as C,statistics as S
st,cap=sys.argv[1],int(sys.argv[2]);A='evs/benchmarks/balance_analysis/';G=json.load(open(A+('geo3.json' if st=='3429' else 'geo.json')))
CIT={'3429':{'osgiliath':'Osgiliath','minas-anor':'Minas Anor','minas-ithil':'Minas Ithil','belfalas':'Belfalas'},'1693':{'home-06':'Ost-in-Edhil','home-18':'Khazad-dûm','home-20':'Grey Havens'}}[st]
HEX={'osgiliath':'122,23','minas-anor':'119,26','minas-ithil':'126,21','belfalas':'88,51','home-06':'76,19','home-18':'92,10','home-20':'30,26'}
P=['Gondor','Arnor','Lindon','Mordor','Rhûn'] if st=='3429' else ['Lindon','Eregion','Khazad-dûm','Mordor','Khand']
for v in sys.argv[3:]:
    sfx='' if v=='old' else '-'+v;fell=C.defaultdict(C.Counter);held=C.defaultdict(list);first=C.defaultdict(list);back=[];prs=C.defaultdict(list);bat=[];ts=[];stv=C.defaultdict(list);still=[];end=[];allf=C.Counter();n=0;big=[]
    for s in range(1,11):
        f=f'evs/benchmarks/balance_results/{st}-{s}{sfx}'
        if not os.path.exists(f+'.prisoners.json'):continue
        r=[json.loads(l) for l in gzip.open(f+'.jsonl.gz','rt')];d=json.load(open(f+'.prisoners.json'));z=r[-1]
        n+=1;x=[q for q in r if q['t']<=cap][-1];end.append((z.get('end')or{}).get('kind') if z['t']<=cap else None)
        B=[b for b in z.get('battles',[]) if b['turn']<cap];bat.append(len(B) if 'battles' in z else None)
        big.append((sum(b['system']=='LB' for b in B),sum(1 for b in B if any(P[0] in q for q in b['sides']))) if 'battles' in z else None)
        for p in P:prs[p].append(x['lost'].get(p,{}).get('captured',0))
        ts.append([x['towns'].get(p,0) for p in P]);st0={};sur={};ff={}
        b=0
        for e in d['events']:
            if e['turn']>cap:break
            k,w=e['kind'],e['site']
            if k=='siege':
                st0[w]=e['turn'];b+='back inside' in e['why']
            if k=='surrender-site':sur[w]=(e['turn'],e['men'])
            if k=='capture-site' and (w in CIT or 1):
                how='starved' if sur.get(w,(None,))[0]==e['turn'] else None
                if w in CIT:
                    how=how or ('after a battle' if any(q['hex']==HEX[w] and e['turn']-2<=q['turn']<=e['turn'] for q in B) else 'empty')
                    fell[w][how]+=1;ff.setdefault(w,e['turn'])
                    if how=='starved':held[w].append(e['turn']-st0.get(w,e['turn']));stv[w].append(sur[w][1])
        back.append(b)
        for w in CIT:first[w].append(ff.get(w,None))
        if d.get('moved'):
            par=d['parent']
            def own(g):
                while g not in G['groups'] and g in par:g=par[g]
                return G['groups'].get(g,['?'])[0]
            mv=[t for t in range(min(cap,z['t'])) if sum(own(g)==P[0] for g in d['moved'].get(str(t),{}))>=3];still.append(min(cap,z['t'])-len(mv))
    print(f'== {st} {v}: {n} wars, ends',end)
    for w,nm in CIT.items():print('  ',nm,dict(fell[w]),'months held when starved',sorted(held[w]),'men',stv[w],'| never fell',first[w].count(None),'first fall',[q for q in first[w]],'median',S.median([q or cap for q in first[w]]) if first[w] else '')
    print('   back inside',back,'battles',bat,'LB/ours',big);print('   prisoners mean',{p:round(S.mean(q)/1e3,1) for p,q in prs.items()});print('   towns',P,[round(S.mean(c),1) for c in zip(*ts)],'first',[q[0] for q in ts]);print('   months with fewer than 3 armies of',P[0],'marching',still)
