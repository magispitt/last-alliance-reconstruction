"""Source-linked diagnostic and transaction tests; synthetic recruitment pool only in test."""
import csv,json,copy,unittest
from decimal import Decimal as D
from me1990_fiscal import *
from me1990_branching_resources import build,ROOT
from test_me1990_physical_supply import fixture,fund,A,I,C,M,F
from me1990_banners import start_month
from me1990_physical_supply import subsist_physical,quarters_physical,audit as grain_audit
from me1990_winter import initialize,revenue,recruit
from me1990_calendar import Calendar

def policies():
    c,m,sectors,tiles,cases=build()
    with (ROOT/c['source']).open(newline='') as f:src=list(csv.DictReader(f))
    results=[]
    for preset in ('Minimal','Central','Maximal'):
        for case,bc,cc in [('roman','step3N_roman_military_budget_tGVE_year','roman_all_in_capacity_person_years_UNQUALIFIED'),('english','step3N_english_military_budget_tGVE_year','english_foot_wages_capacity_person_years_UNQUALIFIED')]:
            for fac in ('Gondor','Mordor'):
                rr=[x for x in src if x['preset']==preset and x['owner']==fac]
                b=sum(D(x[bc]) for x in rr);cap=sum(D(x[cc]) for x in rr)
                rate=b/cap*10 # 1000 nominal persons / 100 tGVE token
                s=[x for x in cases if x['preset']==preset and x['faction']==fac][0]
                local=s[case+'_on_map_tokens'];off=s[case+'_off_map_tokens'];sp=s['nominal_starting_sp']
                results.append({'preset':preset,'case':case,'faction':fac,'local':local,'offmap':off,'sp':sp,'annual_rate':str(rate),'annual_charge':ceil(rate*sp),'90d_charge':ceil(rate*sp*90/365),'180d_charge':ceil(rate*sp*180/365),'annual_capacity_person_equiv':str(cap)})
    return results,tiles
def setup(case='roman',pool=0,release=100,winter_capacity=None):
    rows,tiles=policies();rr={x['faction']:x for x in rows if x['preset']=='Central' and x['case']==case}
    s=fixture(winter_capacity)
    cfg={'classification':'GAMEPLAY_ASSUMPTION','treasury':dict.fromkeys(s.controllers,0),'manpower':dict.fromkeys(s.controllers,pool),'stockpiles':dict.fromkeys(s.control,0),'revenue':{t['hex_id']:t[case+'_fiscal_tokens'] for t in tiles if t['preset']=='Central'},'seats':{'Gondor':C,'Mordor':M},'winter_rations':3,'siege_extra':1,'recruit_cost':10,'stockpile_cost':1}
    s=initialize(s,cfg)
    p={'classification':'GAMEPLAY_ASSUMPTION','case':case,'offmap_tokens':{f:x['offmap'] for f,x in rr.items()},'offmap_release_pct':dict.fromkeys(s.controllers,release),'annual_token_cost_per_sp':{f:x['annual_rate'] for f,x in rr.items()}}
    return initialize_fiscal(s,p)
class FiscalTests(unittest.TestCase):
    def test_diagnostics(self):
        rows,_=policies();self.assertEqual(len(rows),12)
        central=[r for r in rows if r['preset']=='Central']
        self.assertEqual({r['faction']:r['annual_charge'] for r in central if r['case']=='roman'},{'Gondor':1409,'Mordor':529})
        print('FISCAL_CASES',json.dumps(rows))
    def test_physical_and_fiscal_month(self):
        s=start_month(setup(),{'Good':6,'Evil':1})
        s=fund(s,'Good','Gondor','GO04',C,[(A,306000),(I,255000)])
        n=subsist_physical(s,'Good')
        self.assertEqual(n.fiscal['maintenance_paid']['Gondor'],116)
        self.assertEqual(n.treasury['Gondor'],1131)
        self.assertEqual(grain_audit(n)['consumed_kg'],561000)
        audit(n)
    def test_shortfall_atomic(self):
        s=setup(release=0)
        self.assertEqual(s.treasury['Gondor'],54)
        s=start_month(s,{'Good':6,'Evil':1})
        s=fund(s,'Good','Gondor','GO04',C,[(A,306000),(I,255000)])
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError):subsist_physical(s,'Good')
        self.assertEqual(s,before)
    def test_no_duplicate_revenue_and_no_inferred_pool(self):
        s=setup();s.calendar=Calendar(3429,'winter',None,3)
        n=revenue(s);self.assertEqual(n.treasury,s.treasury)
        n.calendar=Calendar(3429,'winter',None,5);before=copy.deepcopy(n)
        with self.assertRaises(ValueError):recruit(n,{'G1':{'new':1}})
        self.assertEqual(n,before)
    def test_recruitment_debit(self):
        s=setup(pool=2);s.calendar=Calendar(3429,'winter',None,5)
        n=recruit(s,{'G1':{'new':2}})
        self.assertEqual(n.fiscal['recruitment_paid']['Gondor'],20)
        self.assertEqual(n.manpower['Gondor'],0);self.assertEqual(n.treasury['Gondor'],1227)
        audit(n)
    def test_winter_joint_payment(self):
        s=setup()
        for b in s.banners.values():
            for u in b.units:b.units[u]=1
        s.calendar=Calendar(3429,'winter',None,1)
        need=157250
        s=fund(s,'Good','Gondor','GO04',C,[(A,need),(I,need)])
        s=fund(s,'Evil','Mordor','MO05',M,[(F,need),(M,need)])
        n=quarters_physical(s)
        self.assertEqual(n.fiscal['maintenance_paid'],{'Gondor':65,'Mordor':90})
        self.assertEqual(grain_audit(n)['consumed_kg'],629000)
        self.assertEqual(n.calendar.phase,'events')
        audit(n)
    def test_duplicate_period_and_new_year(self):
        s=setup();charge(s,'Good',30)
        with self.assertRaises(ValueError):charge(s,'Good',30)
        s.calendar=Calendar(3430)
        with self.assertRaises(ValueError):charge(s,'Good',30)
if __name__=='__main__':unittest.main()
