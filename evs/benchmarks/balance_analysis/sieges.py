"""Siege lengths from *.sieges.json: python3 -I sieges.py <1693|3429> variants…"""
import json,glob,re,sys,statistics as S
st=sys.argv[1]
for v in sys.argv[2:]:
    F=[f for f in glob.glob(f'evs/benchmarks/balance_results/{st}-*-{v}.sieges.json') if re.search(rf'/{st}-\d+-{v}\.s',f)]
    A=[];L=[]
    for f in F:
        d=json.load(open(f));n={x[0]:x for x in d['forts']}
        for z in d['sieges']: A.append(z); z['months']=z['months'] or 0; z['months']>24 and L.append((f.split('-')[1],n.get(z['site'],[z['site']]*4)[1:],z['attacker'],z['status'],z['months']))
    by={k:sum(z['status']==k for z in A) for k in {z['status'] for z in A}}
    print(st,v,len(F),'wars',len(A),'sieges',by,'median months',S.median(z['months'] for z in A),'over 12:',sum(z['months']>12 for z in A),'over 24:',len(L))
    for l in sorted(L,key=lambda l:-l[-1]): print('    dice',*l)
