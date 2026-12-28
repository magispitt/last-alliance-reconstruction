"""Battle sizes by the game that settled them: python3 -I sizes.py"""
import json,gzip,os,statistics as S,collections as C
for st,v,cap in(('1693','pr229',999),('1693','again',999),('3429','plain',999),('3429','',999)):
    R=C.defaultdict(list);n=0;tot=[];mix=C.Counter();months=0
    for s in range(1,11):
        f=f'evs/benchmarks/balance_results/{st}-{s}{v and "-"+v}.jsonl.gz'
        z=json.loads(gzip.open(f,'rt').read().strip().split('\n')[-1])
        if 'battles' not in z:continue
        n+=1;months+=z['t'];tot.append(len(z['battles']))
        for b in z['battles']:R[b['system']].append((sorted(b['fought']),b['lost'],s,b['turn'],b['hex'],b['sides'],b['fought']))
    N=sum(tot);print('==',st,v or 'old','wars',n,'battles',N,'per war',tot,'months',months)
    for k,l in R.items():
        sm=[x[0][0] for x in l];lg=[x[0][1] for x in l];q=lambda a,p:sorted(a)[int(p*(len(a)-1))]
        pw=C.Counter(x[2] for x in l);top=max(l,key=lambda x:sum(x[0]))
        print(k,len(l),'per war %.1f'%(len(l)/n),'%.0f%%'%(100*len(l)/N),'smaller med',S.median(sm),'10-90',q(sm,.1),q(sm,.9),'max',max(sm),'| larger med',S.median(lg),'10-90',q(lg,.1),q(lg,.9),'max',max(lg),'min',min(lg),'| both under 1500:',sum(x[0][1]<=1500 for x in l),'under 3000',sum(x[0][1]<=3000 for x in l),'| ratio med %.1f'%S.median(b/max(a,1) for a,b in zip(sm,lg)),'| deaths med',S.median(sum(x[1]) for x in l),'share of losses',sum(sum(x[1]) for x in l),'| top',top[3:], )
