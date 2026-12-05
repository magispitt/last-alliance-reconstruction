from research_supply_transactions import *
import networkx as nx,hashlib
import sys
ROOT=Path(sys.argv[1]) if len(sys.argv)>1 else Path('generated/supply-artifact-audit')
BOARDS={301:('301/map/lower_anduin_map_GAMEPLAY.json','301'),621:('621/caradhras_map_GAMEPLAY.json','resources')}
FACTIONS={'Gondor':('I2026-C121-R085',{'I2026-C119-R086':12,'I2026-C126-R084':10}),'Mordor':('I2026-C136-R080',{'I2026-C129-R084':4,'I2026-C136-R080':2}),'Imladris':('I2026-C092-R040',{'I2026-C092-R040':1}),'Lorinand':('I2026-C102-R054',{'I2026-C102-R054':1})}
def input_for(board,preset='Central',access=1):
    m,d=BOARDS[board];return load(ROOT/m,ROOT/d/'hex_resource_ledger.csv',ROOT/d/'sector_resource_ledger.csv',preset,access)
def oracle(m,l,f,c,e,d,ec,ic,blocked=(),cuts=()):
    # Independent max-flow library with direct tile sources rather than sector source nodes.
    g=nx.DiGraph();g.add_nodes_from(('source','sink','entry'))
    g.add_nodes_from(c)
    opened=lambda t:c[t]==f and t not in blocked
    for r in m['routes']:
        a,b=r['a'],r['b']
        if r['permission']=='EXERCISE_ONLY' and opened(a) and opened(b) and frozenset((a,b)) not in {frozenset(x) for x in cuts}:g.add_edge(a,b,capacity=ec);g.add_edge(b,a,capacity=ec)
    for t,x in l['stocks'].items():
        if x['owner']==f and c[t]==f:g.add_edge('source',t,capacity=x['kg'])
    if opened(e):g.add_edge('source','entry',capacity=min(ic,sum(x['kg'] for x in l['reserves'].values() if x['owner']==f)));g.add_edge('entry',e,capacity=ic)
    for t,kg in d.items():
        if c[t]==f:g.add_edge(t,'sink',capacity=kg)
    return nx.maximum_flow_value(g,'source','sink')
records=[];years=[];winter=[];stress=[]
for board in BOARDS:
 for preset in ('Minimal','Central','Maximal'):
  for access in (0,1,5):
   m,l=input_for(board,preset,access);c={t['id']:t['initial_occupation'] for t in m['tiles']}
   for f,(e,sp) in FACTIONS.items():
    if e not in c:continue
    d={t:n*850*30 for t,n in sp.items()}
    for case,blocked,ic in [('normal',[],1000000),('entry_blocked',[e],1000000),('local_only',[],0)]:
     r=plan(m,l,f,c,e,d,600000,ic,blocked);assert r['delivered_kg']==oracle(m,l,f,c,e,d,600000,ic,blocked)
     before=copy.deepcopy(l);out,a=replay(m,l,f,c,e,d,600000,ic,r,blocked);assert l==before and (a['paid'] or out==before)
     records.append(dict(board=board,preset=preset,access=access,faction=f,case=case,demand=r['demand_kg'],delivered=r['delivered_kg'],paid=a['paid'],transactions=len(r['transactions'])))
   if preset=='Central':
    for f,(e,sp) in FACTIONS.items():
     if e not in c:continue
     for mode,ec,ic in [('legacy',600000,1000000),('equal_daily',3700000,6166666)]:
      out,log=annual(m,l,f,c,e,sp,winter_edge_cap=ec,winter_entry_cap=ic)
      years.append(dict(board=board,access=access,faction=f,mode=mode,periods=log,paid_days=sum(x['days'] for x in log if x['paid']),consumed_kg=sum(x['consumed_kg'] for x in log if x['paid'])))
    for f,t,n in [('Gondor','I2026-C121-R085',109567.09205286398),('Mordor','I2026-C136-R080',233410/2)]:
     e=FACTIONS[f][0];d={t:__import__('math').ceil(n*.85*30)}
     for ic in (1000000,3000000):
      r=plan(m,l,f,c,e,d,600000,ic);assert r['delivered_kg']==oracle(m,l,f,c,e,d,600000,ic);replay(m,l,f,c,e,d,600000,ic,r)
      stress.append(dict(board=board,access=access,faction=f,entry_cap=ic,**{k:r[k] for k in ('demand_kg','delivered_kg','shortfall_kg')}))
 # explicit closure tests on central 1%
 m,l=input_for(board);c={t['id']:t['initial_occupation'] for t in m['tiles']};e,sp=FACTIONS['Gondor'];d={t:n*850*30 for t,n in sp.items()}
 for case,b,cut in [('bridge',[],[['I2026-C120-R085','I2026-C121-R085']]),('siege',['I2026-C126-R084'],[])]:
  r=plan(m,l,'Gondor',c,e,d,600000,1000000,b,cut);assert r['delivered_kg']==oracle(m,l,'Gondor',c,e,d,600000,1000000,b,cut);replay(m,l,'Gondor',c,e,d,600000,1000000,r,b,cut);records.append(dict(board=board,preset='Central',access=1,faction='Gondor',case=case,demand=r['demand_kg'],delivered=r['delivered_kg'],by_tile=r['by_tile'],transactions=len(r['transactions'])))
# true map preservation and row equivalence
m301,l301=input_for(301);m621,l621=input_for(621);assert m621['tiles'][:301]==m301['tiles'] and m621['routes'][:674]==m301['routes'];assert all(l621['stocks'][k]==v for k,v in l301['stocks'].items())
# negative controls
c={t['id']:t['initial_occupation'] for t in m621['tiles']};e,sp=FACTIONS['Imladris'];d={'I2026-C128-R072':25500};r=plan(m621,l621,'Imladris',c,e,d,600000,1000000);assert r['delivered_kg']==0
# no more than available, no double-spend, tampered transaction rejected
f='Gondor';e,sp=FACTIONS[f];d={t:n*850*30 for t,n in sp.items()};r=plan(m621,l621,f,c,e,d,600000,1000000);bad=copy.deepcopy(r);bad['transactions'][0]['kg']+=10**9
try:replay(m621,l621,f,c,e,d,600000,1000000,bad)
except ValueError:pass
else:raise AssertionError('tampering accepted')
# zero-harvest 7 year stock test using existing equal-day capacity and explicit fixed force; not battle simulation
for f in ('Gondor','Mordor'):
 e,sp=FACTIONS[f];l=copy.deepcopy(l301);c={t['id']:t['initial_occupation'] for t in m301['tiles']};log=[]
 for year in range(1,8):
  l,periods=annual(m301,l,f,c,e,sp,winter_edge_cap=3700000,winter_entry_cap=6166666);days=sum(x['days'] for x in periods if x['paid']);log.append({'year':year,'paid_days':days,'consumed_kg':sum(x['consumed_kg'] for x in periods),'last':periods[-1]})
  if days<365:break
 winter.append({'faction':f,'zero_renewal':log})
# 7 annual stocks, existing monthly season: explicit stock additions at year start, no automatic rights
for f in ('Gondor','Mordor'):
 e,sp=FACTIONS[f];l=copy.deepcopy(l301);c={t['id']:t['initial_occupation'] for t in m301['tiles']};log=[]
 for year in range(1,8):
  released=0
  if year>1:
   for k in ('stocks','reserves'):
    for source,v in l301[k].items():
     if v['owner']==f:l[k][source]['kg']+=v['kg'];released+=v['kg']
  l,periods=annual(m301,l,f,c,e,sp,winter_edge_cap=3700000,winter_entry_cap=6166666);days=sum(x['days'] for x in periods if x['paid']);log.append({'year':year,'paid_days':days,'released_kg':released,'consumed_kg':sum(x['consumed_kg'] for x in periods),'last':periods[-1]})
  if days<365:break
 winter.append({'faction':f,'explicit_year_start_release':log})
result={'classification':'GAMEPLAY_ASSUMPTION','source_artifacts':[15341418971,15344107375,15344593114],'tests':len(records),'records':records,'annual':years,'stress':stress,'seven_year':winter,'oracle':'networkx '+nx.__version__,'negative_controls':['neutral Dagorlad demand denied','tampered transaction rejected','original ledger unchanged on failure'],'source_sha256':{str(p.relative_to(ROOT)):hashlib.sha256(p.read_bytes()).hexdigest() for path,dr in BOARDS.values() for p in (ROOT/path,ROOT/dr/'hex_resource_ledger.csv',ROOT/dr/'sector_resource_ledger.csv')}}
(ROOT/'results.json').write_text(json.dumps(result,indent=2)+'\n')
print('PASS',len(records),len(years),len(stress));print('annual central 1%',[(x['board'],x['faction'],x['mode'],x['paid_days'],x['consumed_kg'],x['periods'][-1]['delivered_kg']) for x in years if x['access']==1]);print('central closure',[(x['board'],x['case'],x['by_tile']) for x in records if 'by_tile'in x]);print('stress 1%',[(x['board'],x['faction'],x['entry_cap'],x['delivered_kg']) for x in stress if x['access']==1]);print('7yr',winter)
