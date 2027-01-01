"""Two versions of the rules on the same dice over time: python3 -I pairs.py <1693|3429> <baseline> <variant>"""
import json,gzip,os,sys,statistics as S
st,a0,b0=sys.argv[1:4];EVIL=('Mordor','Near Harad','Far Harad','Harad','Umbar','Rhûn','Khand','Mountain Orcs');GOOD=('Gondor','Arnor','Lindon','Imladris','Greenwood','Lórinand') if st=='3429' else ('Lindon','Eregion','Khazad-dûm','Lórinand','Númenor','Númenóreans')
def load(s,v):
    f=f'evs/benchmarks/balance_results/{st}-{s}-{v}.jsonl.gz'
    return [json.loads(l) for l in gzip.open(f,'rt')] if os.path.exists(f) else None
W=[(load(s,a0),load(s,b0)) for s in range(1,11)];W=[(a,b) for a,b in W if a and b]
at=lambda r,m:[q for q in r if q['t']<=m][-1]
men=lambda ps:lambda x:sum(x['men'].get(p,0) for p in ps)/1e3
lost=lambda ps:lambda x:sum(x['lost'].get(p,{}).get(k,0) for p in ps for k in('dead','missing'))/1e3
main='Gondor' if st=='3429' else 'Eregion'
ROWS=[(main+' towns',lambda x:x['towns'].get(main,0)),('Mordor towns',lambda x:x['towns'].get('Mordor',0)),(main+' men k',men([main])),('west men k',men(GOOD)),('Mordor side men k',men(EVIL)),('west dead+missing k',lost(GOOD)),('Mordor side dead+missing k',lost(EVIL))]
print(st,a0,'v',b0,len(W),'pairs: mean, mean, difference (standard error)')
for n,f in ROWS:
    o=[]
    for m in(24,48,72,102):
        x=[f(at(a,m)) for a,_ in W];y=[f(at(b,m)) for _,b in W];d=[q-p for p,q in zip(x,y)];o.append(f'm{m}: {S.mean(x):.1f} {S.mean(y):.1f} {S.mean(d):+.1f} ({S.stdev(d)/len(d)**.5:.1f})')
    print('  ',n,' | '.join(o))
