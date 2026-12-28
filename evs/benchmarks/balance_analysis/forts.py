"""How each fortress fell in the first five years: python3 -I forts.py <variant or empty>"""
import json,gzip,sys,collections as C,os
v=sys.argv[1] if len(sys.argv)>1 else '';v=v and '-'+v
A='evs/benchmarks/balance_analysis/';G=json.load(open(A+'geo3.json'));tn={h:(o,n) for h,o,n in G['towns']}
OLD={'la-126,21':'Minas Ithil','la-122,23':'Osgiliath'}
for s in range(1,11):
    f=f'evs/benchmarks/balance_results/3429-{s}{v}'
    if not os.path.exists(f+'.prisoners.json'):continue
    d=json.load(open(f+'.prisoners.json'));P=d['parent']
    def own(g):
        while g not in G['groups'] and g in P:g=P[g]
        return G['groups'].get(g,['?'])[0]
    print('##',s,v)
    cap=C.Counter()
    for e in d['events']:
        k=e['kind'];o=own(e['groups'][0]) if e['groups'][0] else '?'
        if k in('siege','lift','capture-site','surrender-site') and any(x in (e['site'] or e['siege'] or '') for x in('minas','osgil','angren','aglar','belfal','pelar','gundabad','home-18','home-27','home-28','home-20','umbar','fornost','amon-sul','tharbad','rivendell')):
            print('  ',e['turn'],k,e['site'] or e['siege'],'by',o,e['men'] or '',e['why'][:110])
        if k=='overrun':cap[o,own(e['to'])]+=1
        if k=='capitulate':cap['capit',o]+=1
    print('   overrun',dict(cap))
