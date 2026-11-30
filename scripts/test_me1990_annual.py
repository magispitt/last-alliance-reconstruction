import unittest,copy,json
from me1990_annual import *
from test_me1990_service import year,fund_all,P
from me1990_branching_resources import build
from me1990_service import change,audit as service_audit
from me1990_banners import start_month,scout,skip_unimplemented
from me1990_march import march
from me1990_physical_supply import subsist_physical,quarters_physical
from me1990_winter import defer,revenue,recruit,recover,baggage,deploy
from test_me1990_physical_supply import A,B,C,I,M

def plan(s):
    _,_,rows,tiles,_=build()
    fs=s.controllers
    off={f:{x['sector_id']:{'ceiling':x['roman_fiscal_tokens_off_map'],'release':x['roman_fiscal_tokens_off_map']} for x in rows if x['preset']=='Central' and x['source_owner']==f} for f in fs}
    harvest={x['sector_id']:{'owner':x['source_owner'],'ceiling_kg':x['grain_access_1pct_kg_GAMEPLAY_off_map'],'release_kg':x['grain_access_1pct_kg_GAMEPLAY_off_map'],'month':1} for x in rows if x['preset']=='Central' and x['source_owner'] in fs}
    harvest.update({x['hex_id']:{'owner':x['initial_owner'],'ceiling_kg':x['grain_access_1pct_kg_GAMEPLAY'],'release_kg':x['grain_access_1pct_kg_GAMEPLAY'],'month':1} for x in tiles if x['preset']=='Central' and x['initial_owner'] in fs})
    return {'classification':'GAMEPLAY_ASSUMPTION','year':s.calendar.year,'provenance':'Constant 3429 Central Roman and hypothetical 1% grain ceilings, test only; not 3430 historical output','carryover':dict(s.treasury),'local_release_pct':dict.fromkeys(fs,100),'offmap':off,'harvest':harvest}

def second_year(s):
    s=renew(s,plan(s))
    for source in sorted(s.fiscal['plan']['harvest']):s=release(s,source)
    for month in range(1,7):
        s=start_month(s,{'Good':6,'Evil':1})
        for actor in ('Good','Evil'):
            if month==1:s=change(s,actor,{'G1-u':9,'G2-u':7} if actor=='Good' else {'M1-u':3,'M2-u':1},True)
            s=fund_all(s,actor);s=subsist_physical(s,actor);s=scout(s,actor,{});s=march(s,actor,{},P)
            while s.actor==actor:s=skip_unimplemented(s,actor)
    s=defer(s,'No autumn magic in exercise')
    s=change(s,'Good',{'G1-u':9,'G2-u':7});s=change(s,'Evil',{'M1-u':3,'M2-u':1})
    for actor in ('Good','Evil'):s=fund_all(s,actor)
    s=quarters_physical(s);s=defer(s,'No events');s=revenue(s);s=defer(s,'No diplomacy')
    s=recruit(s,{});s=recover(s,{});s=defer(s,'No construction');s=baggage(s,{},{});s=deploy(s,{})
    s=defer(s,'No espionage');s=defer(s,'No spring magic')
    return s

class AnnualTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):cls.s=year()
    def test_two_years(self):
        n=second_year(self.s)
        self.assertEqual(n.calendar,Calendar(3431))
        self.assertEqual(service_audit(n),service_audit(self.s))
        self.assertEqual(grain_audit(n)['consumed_kg'],11084000)
        self.assertEqual(grain_audit(n)['produced_kg'],11448668)
        self.assertEqual(n.treasury,{'Gondor':714,'Mordor':132})
        print('TWO_YEAR',json.dumps({'grain':grain_audit(n),'fiscal':cumulative(n),'service':service_audit(n)}))
    def test_required_and_duplicate(self):
        s=self.s;before=copy.deepcopy(s)
        with self.assertRaises(ValueError):start_month(s,{'Good':6,'Evil':1})
        n=renew(s,plan(s))
        with self.assertRaises(ValueError):renew(n,plan(n))
        self.assertEqual(s,before)
    def test_zero_remittance_and_release(self):
        p=plan(self.s);p['carryover']={'Gondor':0,'Mordor':0}
        p['local_release_pct']=dict.fromkeys(self.s.controllers,0)
        for rr in p['offmap'].values():
            for v in rr.values():v['release']=0
        p['harvest']['GO04']['release_kg']=0
        n=renew(self.s,p);self.assertEqual(n.treasury,{'Gondor':0,'Mordor':0})
        self.assertEqual(cumulative(n)['Gondor']['remitted'],357)
        a=grain_audit(n);n=release(n,'GO04');self.assertEqual(grain_audit(n),a)
        with self.assertRaises(ValueError):release(n,'GO04')
    def test_invalid_and_wrong_phase(self):
        s=self.s;p=plan(s);p['carryover']['Gondor']+=1;before=copy.deepcopy(s)
        with self.assertRaises(ValueError):renew(s,p)
        self.assertEqual(s,before)
        p=plan(s);p['harvest']['GO04']['release_kg']=p['harvest']['GO04']['ceiling_kg']+1
        with self.assertRaises(ValueError):renew(s,p)
        n=copy.deepcopy(s);n.calendar=Calendar(3432)
        with self.assertRaises(ValueError):renew(n,plan(n))
        n=renew(s,plan(s));n=start_month(n,{'Good':6,'Evil':1})
        with self.assertRaises(ValueError):release(n,'GO04')
    def test_captured_seat_and_occupied_home(self):
        s=copy.deepcopy(self.s);s.control[C]='Mordor';p=plan(s)
        with self.assertRaises(ValueError):renew(s,p)
        for v in p['offmap']['Gondor'].values():v['release']=0
        n=renew(s,p);self.assertEqual(n.fiscal['local']['Gondor'],0)
        self.assertEqual(n.fiscal['local']['Mordor'],11)
        s=copy.deepcopy(self.s);s.control[A]='Mordor';n=renew(s,plan(s))
        with self.assertRaises(ValueError):release(n,A)
        n=start_month(n,{'Good':6,'Evil':1})
        with self.assertRaises(ValueError):change(n,'Good',{'G1-u':1},True)
    def test_delayed_and_besieged_harvest(self):
        s=copy.deepcopy(self.s);p=plan(s);p['harvest']['GO04']['month']=2
        s.sieges[I]={'besiegers':{'M1':M}}
        n=renew(s,p);before=copy.deepcopy(n)
        with self.assertRaises(ValueError):release(n,I)
        with self.assertRaises(ValueError):release(n,'GO04')
        self.assertEqual(n,before)
        self.assertEqual(n.sieges,s.sieges)
if __name__=='__main__':unittest.main()
