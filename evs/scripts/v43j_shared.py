"""Candidate shared in-transit reservation for explicit civilian and military freight only."""
import csv,json,collections
from pathlib import Path
import campaign as c,campaign_tools as t,economic_runtime as e,campaign_session as session
R=Path(__file__).resolve().parent
def reserved(s):
 out=collections.Counter()
 for x in s['economic_model']['transit']:
  for k in x['edges']:out[k]+=x['q']
 for x in s['shipments']:
  for a,b in zip(x['path'],x['path'][1:]):out[c.edge(a,b)]+=x['q']
 return out
def check(s,p,q):
 load=reserved(s);cap=s['economic_model']['edge_capacity_rations_month'];c.check(all(load[c.edge(a,b)]+q<=cap for a,b in zip(p,p[1:])),'Shared military/civilian in-transit capacity exhausted')
def civilian(s,f,b,q,p):
 check(s,p,q);e.dispatch(s,f,b,q,p,'shared capacity candidate regression')
def military(s,f,a,b,q,p):
 check(s,p,q);c.dispatch(s,f,a,b,q,p)
for order in ['civilian_first','military_first']:
 s=json.load(open(R/'economic_review/v39/geography_economic_state_v39.json'));c.begin(s);snap=session.audit(s);a,b='home-07','home-06';f=s['depots'][a]['owner'];p,_=t.shortest(s,f,s['depots'][a]['hex'],s['depots'][b]['hex'],'supply','fee');keys=set(c.edge(x,y) for x,y in zip(p,p[1:]));row=next(r for r in csv.DictReader(open(R/'v43j_flows.csv')) if r['Policy']=='baseline' and keys.intersection(c.edge(x,y) for x,y in zip(r['Path'].split('|'),r['Path'].split('|')[1:])))
 q=row['Path'].split('|');supplier,buyer=row['Supplier'],row['Buyer'];cap=s['economic_model']['edge_capacity_rations_month'];n=100000
 if order=='civilian_first':
  civilian(s,supplier,buyer,cap-n+1,q)
  try:military(s,f,a,b,n,p)
  except ValueError as ex:assert 'Shared' in str(ex)
  else:raise AssertionError('must reject')
  military(s,f,a,b,n-1,p)
 else:
  military(s,f,a,b,n,p)
  try:civilian(s,supplier,buyer,cap-n+1,q)
  except ValueError as ex:assert 'Shared' in str(ex)
  else:raise AssertionError('must reject')
  civilian(s,supplier,buyer,cap-n,q)
 assert max(reserved(s).values())==cap and session.audit(s)==snap
 turns=0
 while s['shipments'] or s['economic_model']['transit']:
  if turns:c.begin(s)
  assert c.advance(s) is None and session.audit(s)==snap;turns+=1;assert turns<12
 print(order,supplier,buyer,a,b,cap,turns,'PASS')
