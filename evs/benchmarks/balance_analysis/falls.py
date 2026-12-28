"""Every fall of a fortress: empty after a lost battle there, left empty, or starved out. python3 -I falls.py <1693|3429> variants..."""
import json,gzip,sys,collections as C,os,statistics as S
st=sys.argv[1];A='evs/benchmarks/balance_analysis/';G=json.load(open(A+('geo3.json' if st=='3429' else 'geo.json')))
if st=='3429':F={'minas-ithil':('Minas Ithil','126,21'),'osgiliath':('Osgiliath','122,23'),'minas-anor':('Minas Anor','119,26'),'belfalas':('Belfalas','88,51'),'aglarond':('Aglarond','82,31'),'angrenost':('Isengard','82,24'),'fornost':('Fornost','59,3'),'tharbad':('Tharbad','63,25'),'home-18':('Khazad-dûm','92,10'),'home-27':('Morannon','126,13'),'gundabad':('Gundabad',''),'home-28':('Barad-dûr','151,4'),'home-20':('Grey Havens','30,26'),'umbar':('Umbar','')}
else:F={'home-06':('Ost-in-Edhil','76,19'),'home-18':('Khazad-dûm','92,10'),'home-20':('Grey Havens','30,26'),'home-33':('Gundabad',''),'home-27':('Morannon','126,13'),'home-28':('Barad-dûr','151,4')}
T=C.defaultdict(list)
for v in sys.argv[2:]:
    v='' if v=='old' else '-'+v
    for s in range(1,11):
        f=f'evs/benchmarks/balance_results/{st}-{s}{v}'
        if not os.path.exists(f+'.prisoners.json'):continue
        E=json.load(open(f+'.prisoners.json'))['events'];r=[json.loads(l) for l in gzip.open(f+'.jsonl.gz','rt')];B=r[-1].get('battles')
        start={};last=None
        for e in E:
            k=e['kind'];x=e['site']
            if k=='siege' and x in F:start.setdefault(x,e['turn']) if False else start.__setitem__(x,e['turn'])
            if k=='surrender-site' and x in F:last=(x,e['turn'],e['men'])
            if k=='capture-site' and x in F:
                if last and last[:2]==(x,e['turn']):T[F[x][0]].append(('starved',e['turn']-start.get(x,e['turn']),last[2],e['turn'],s,v))
                else:
                    b=[q for q in (B or []) if q['hex']==F[x][1] and e['turn']-2<=q['turn']<=e['turn']]
                    T[F[x][0]].append(('battle' if b else 'empty' if B is not None else 'empty?',e['turn']-start.get(x,e['turn']),max((max(q['fought']) and q['fought'] for q in b),default=None),e['turn'],s,v))
for k,l in T.items():
    c=C.Counter(x[0] for x in l);print(k,dict(c),'| starved: months',sorted(x[1] for x in l if x[0]=='starved'),'men',[x[2] for x in l if x[0]=='starved'],'| others: months',sorted(x[1] for x in l if x[0]!='starved'))
    print('    after battle',[(x[3],x[2]) for x in l if x[0]=='battle'][:14])
