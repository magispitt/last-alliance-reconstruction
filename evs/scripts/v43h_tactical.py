"""Strict printed faction/leader screening of provisional v43f bundles; not full certification."""
import csv,collections,sys
from pathlib import Path
R=Path(__file__).resolve().parent;F=Path(sys.argv[1]);read=lambda p:list(csv.DictReader(open(p,newline='')))
factions={}
for name,ids in [('Elven Kingdoms','he ha hc westknight westknightbow gal galbow galbase wood woodbow woodbase galk galkbow galguard sent'),('Dwarf Holds','dw dwa dwr dw2h dwrbase dwr2h khaz iron vault dball anc king ered'),('Gondor and Arnor','num numa fountain avenger treb'),('Kingdom of Rohan','mil milbow rider out'),('Isengard','husc huscshield huscbow wild'),('Mordor','orc orc2h orcbase orcbow mor morbase track warg wargbase wargbow stalk troll tdrum tchief cat siege ram gorgoroth'),('Misty Mountains','gob gobbase gobbow prowler pack spider bats queen cave giant brood blackshield drake dragon dragonmagic balrog'),('Fallen Realms','har harbow harc harcbow serp serpc serpcbow watch watchbow half halfbase mah mahblow mahc mahcblow mum khand khandbow khandc chariot chariotking east eastbase eastbow eastc rhun_light_candidate')]:
 for i in ids.split():factions[i]=name
side={f:'Good' if f in ['Elven Kingdoms','Dwarf Holds','Gondor and Arnor','Kingdom of Rohan'] else 'Evil' for f in factions.values()}
price={(r['Policy'],r['Method'],r['Region'],r['ID']):int(r['Ordinary price']) for r in read(F/'integrated_detail.csv')};out=[];by=collections.defaultdict(lambda:collections.Counter())
for r in read(F/'partition_detail.csv'):
 key=(r['Policy'],r['Method'],r['Region']);p=collections.Counter()
 for token in r['Profiles'].split():
  i,n=token.split(':');n=int(n);p[factions[i]]+=price[(*key,i)]*n
 base=sum(p.values());total=int(r['Points incl assigned card']);main=max(p,key=p.get);allied=base-p[main];cross=len({side[f] for f in p})>1;cap=allied*4>total;mix=len(p)>1
 out.append([*key,r['Bundle'],total,main,allied,int(mix),int(cross),int(cap),1]);g=by[key];g.update({'Bundles':1,'Mixed lists':int(mix),'Mixed allegiance lists':int(cross),'Allied pct fails best main':int(cap),'Missing eligible leader':1})
for k,v in by.items():
 if k[:2]==('continuity','C') and v['Mixed lists']:print(k,v)
for k in sorted(set(x[:2] for x in by)):
 print(k,sum((v for kk,v in by.items() if kk[:2]==k),collections.Counter()))
with open(R/'v43h_tactical_screen.csv','w',newline='') as f:csv.writer(f).writerows([['Policy','Method','Region','Bundles','Mixed printed lists','Mixed printed allegiances','Allied points exceed 25 pct even under largest list','Missing Epic or Legendary leader']]+[[*k,*[v[x] for x in ['Bundles','Mixed lists','Mixed allegiance lists','Allied pct fails best main','Missing eligible leader']]] for k,v in by.items()])
