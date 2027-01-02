"""Storms of weak garrisons and how they ended: python3 -I storms.py <1693|3429> variants…
Won: the place changed hands the same or the next month. Each siege is counted once by its last storm; tries are all storms."""
import json,os,sys,collections as C
st=sys.argv[1];R='evs/benchmarks/balance_results/'
for v in sys.argv[2:]:
    tries=won=n=0;S={};places=C.Counter();lost=C.Counter();gund=[]
    for s in range(1,11):
        f=f'{R}{st}-{s}-{v}'
        if not os.path.exists(f+'.prisoners.json'):print('missing',f);continue
        d=json.load(open(f+'.prisoners.json'));n+=1;site={}
        z=json.load(open(f+'.sieges.json')) if os.path.exists(f+'.sieges.json') else None
        hexof={x[0]:x[1] for x in z['forts']} if z else {}
        caps=C.defaultdict(list);by={}
        for e in d['events']:
            if e['kind']=='siege':site[e['siege']]=e['site']
            if e['kind']=='capture-site':caps[e['site']].append(e['turn'])
        for e in d['events']:
            if e['kind']!='storm' or e['turn']>102:continue
            w=site.get(e['siege']);tries+=1;ok=any(0<=c-e['turn']<=1 for c in caps[w]);won+=ok;by[e['siege']]=(w,ok)
        for w,ok in by.values():(places if ok else lost)[hexof.get(w,w)]+=1
        if z:
            g=[(q['status'],q['months']) for q in z['sieges'] if hexof.get(q['site'])=='98,-29'];gund.append((s,max(g,key=lambda q:q[1] or 0) if g else None))
    print(st,v,n,'wars; storms',tries,'won',won,'failed',tries-won,'| sieges ended by it',dict(places),'| never by it',dict(lost));print('   longest at Gundabad',gund)
