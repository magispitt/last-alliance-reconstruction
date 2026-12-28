"""One line for each Last Alliance war of the pair: python3 -I la.py [last month to read]"""
import gzip,json,sys
cap=int(sys.argv[1]) if len(sys.argv)>1 else 999
for v in('plain','trials'):
  for s in range(1,11):
    try:r=[json.loads(l) for l in gzip.open(f'evs/benchmarks/balance_results/3429-{s}-{v}.jsonl.gz','rt')]
    except Exception:print(v,s,'-');continue
    r=[q for q in r if q['t']<=cap];z=r[-1]
    print(v,s,z['t'],z.get('end'),'Gondor',z['towns'].get('Gondor',0),'Arnor',z['towns'].get('Arnor',0),'Mordor towns',z['towns'].get('Mordor',0),'men',z['men'].get('Mordor'),'elves at war',{p:next((q['t'] for q in r if [p,'hostile'] in q['mordor']),None) for p in('Lindon','Imladris','Greenwood','Lórinand')})
