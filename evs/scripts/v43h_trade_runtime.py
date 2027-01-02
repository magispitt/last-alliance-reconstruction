"""Isolated 12-month actual civilian LP route validation, no active armies."""
import json,csv,collections
from pathlib import Path
import campaign as c,economic_runtime as e,campaign_session as session
R=Path(__file__).resolve().parent;s=json.load(open(R/'economic_review/v39/geography_economic_state_v39.json'));paths=list(csv.DictReader(open(R/'v43h_trade_paths.csv')));snap=session.audit(s);rows=[]
for turn in range(12):
 c.begin(s);report=s['economic_model']['report'];y,m=s['year'],s['month'];delivered=sum(v['civilian_delivered'] for v in report.values());short=sum(v['civilian_shortfall'] for v in report.values());total=0
 for p in paths:
  q=int(p['Rations per month']);e.dispatch(s,p['Supplier'],p['Buyer'],q,p['Path'].split('|'),'conditional recurring LP test');total+=q
 assert c.advance(s) is None and session.audit(s)==snap
 rows.append([y,m,total,delivered,short,sum(v['q'] for v in s['economic_model']['transit'])]);print(rows[-1],flush=True)
with open(R/'v43h_trade_runtime.csv','w',newline='') as f:csv.writer(f).writerows([['Year','Month','Dispatched','Delivered','Civilian shortfall','In transit']]+rows)
