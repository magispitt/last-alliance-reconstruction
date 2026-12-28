"""Key towns in each unfinished Last Alliance war, from the siege extracts"""
import json,gzip,sys
N={'minas-ithil':'Minas Ithil','osgiliath':'Osgiliath','minas-anor':'Minas Anor','pelargir':'Pelargir','home-28':'BARAD-DUR','home-27':'Morannon','home-18':'Khazad-dum','fornost':'Fornost','tharbad':'Tharbad','rivendell':'Rivendell','home-20':'Grey Havens','gundabad':'Gundabad','annuminas':'Annuminas'}
G=json.load(open('evs/benchmarks/balance_analysis/geo3.json'))
M="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split();dt=lambda t:M[(t+2)%12]+' '+str(3429+(t+2)//12)
for v in sys.argv[1:]:
  for s in range(1,11):
    f=f'evs/benchmarks/balance_results/3429-{s}-{v}';d=json.load(open(f+'.prisoners.json'));P=d['parent'];z=[json.loads(l) for l in gzip.open(f+'.jsonl.gz','rt')][-1]
    def own(g):
        while g not in G['groups'] and g in P:g=P[g]
        return G['groups'].get(g,['?'])[0]
    h={};pr={}
    for e in d['events']:
        if e['kind']=='surrender-site':pr[e['site'],e['turn']]=e['men']
        if e['kind']=='capture-site' and e['site'] in N:h.setdefault(N[e['site']],[]).append(dt(e['turn'])+' '+own(e['groups'][0])+(f" (starved, {pr[e['site'],e['turn']]})" if (e['site'],e['turn']) in pr else ''))
    print(v,s,'last event',d['events'][-1]['turn'],'end month',z['t'],dt(z['t']),'Gondor',z['towns'].get('Gondor',0),'Arnor',z['towns'].get('Arnor',0));print('    ',h)
