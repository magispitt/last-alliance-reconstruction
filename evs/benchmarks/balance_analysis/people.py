"""A people's battles, losses and towns to one month, per war: python3 -I people.py <1693|3429> <month> <people> variants..."""
import json,gzip,sys,os,statistics as S
st,cap,p=sys.argv[1],int(sys.argv[2]),sys.argv[3]
for v in sys.argv[4:]:
    rows=[]
    for s in range(1,11):
        f=f'evs/benchmarks/balance_results/{st}-{s}-{v}.jsonl.gz'
        if not os.path.exists(f):continue
        r=[json.loads(l) for l in gzip.open(f,'rt')];z=r[-1];x=[q for q in r if q['t']<=cap][-1];b=z.get('battles')
        l=x['lost'].get(p,{});rows.append((s,x['t'],None if b is None else sum(any(p in q for q in y['sides']) for y in b if y['turn']<cap),x['men'].get(p,0),l.get('dead',0)+l.get('missing',0),l.get('captured',0),x['towns'].get(p,0)))
    print('==',v,p,'(dice, month, battles, men, dead or missing, prisoners, towns)');print('  ',rows)
    if rows:print('   mean',[round(S.mean([q[i] for q in rows if q[i] is not None] or [0]),1) for i in range(2,7)])
