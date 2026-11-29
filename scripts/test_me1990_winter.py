import json,copy,unittest
from pathlib import Path
from test_me1990_banners import fixture,finish
from test_me1990_sieges import start,end_evil,good_turn
from me1990_banners import *
from me1990_sieges import tick
from me1990_winter import *
ROOT=Path(__file__).resolve().parents[1]
CFG=json.loads((ROOT/'deliverables/05_ME1990_WINTER_EXERCISE_GAMEPLAY.json').read_text())
def winter(s):
    s.calendar=Calendar(3429,'winter',None);s.order=();s.actor_index=0
    return defer(s,'Warhammer magic excluded')
def full(s):
    return {k:{'baggage':min(b.baggage,3),'stockpile':3-min(b.baggage,3),'losses':{}} for k,b in s.banners.items() if b.strength}
class WinterTests(unittest.TestCase):
    def test_full_year(self):
        s=initialize(fixture(),CFG);s.banners['M1'].tile='NURN'
        for m in range(1,7):
            s=start_month(s,{'Good':6,'Evil':1})
            for actor in ('Good','Evil'):
                s=subsist(s,actor,{k:'forage' for k in s.owned()})
                s=scout(s,actor,{});s=move(s,actor,{});s=finish(s,actor)
        self.assertEqual(s.calendar,Calendar(3429,'winter',None))
        s=defer(s,'excluded');s=quarters(s,full(s))
        s=defer(s,'events pending');s=revenue(s)
        self.assertEqual(s.treasury,{'Gondor':23,'Mordor':19})
        s=defer(s,'diplomacy pending');s=recruit(s,{'G1':{'fresh':2}})
        self.assertEqual((s.treasury['Gondor'],s.manpower['Gondor'],s.recruited_sp),(19,3,2))
        s=recover(s,{});s=defer(s,'construction pending')
        s=baggage(s,{'ANOR':2},{'G1':2})
        self.assertEqual(s.treasury['Gondor'],17)
        s=deploy(s,{'G1':'OSG'});s=defer(s,'espionage pending');s=defer(s,'excluded')
        self.assertEqual(s.calendar,Calendar(3430))
        self.assertEqual(sum(b.strength for b in s.banners.values()),30)
        self.assertEqual(s.banners['G1'].tile,'OSG')
        self.assertEqual(s.control,s.ownership)
        s=start_month(s,{'Good':1,'Evil':6});self.assertEqual(s.actor,'Evil')
    def test_siege_funded_and_blocked_revenue(self):
        s=start()
        # Attach already initialized economy to fixture at its synthetic midyear point.
        e=initialize(fixture(),CFG)
        for k in ('economy','treasury','manpower','stockpiles'): setattr(s,k,copy.deepcopy(getattr(e,k)))
        s.calendar=Calendar(3429,'campaign',6,4)
        s=tick(s,'Evil','ITHIL','hold');s=end_evil(s);s=good_turn(s)
        s=defer(s,'excluded');p=full(s)
        for k in ('M1','G2'): p[k]['stockpile']+=1
        s=quarters(s,p);self.assertIn('ITHIL',s.sieges)
        self.assertIn('M1',s.winter_funded);self.assertIn('G2',s.winter_funded)
        s=defer(s,'events pending');s=revenue(s)
        self.assertEqual(s.treasury['Gondor'],21)
        s=defer(s,'diplomacy pending');s=recruit(s,{});s=recover(s,{})
        s=defer(s,'construction pending');s=baggage(s,{},{});s=deploy(s,{})
        s=defer(s,'espionage pending');s=defer(s,'excluded')
        self.assertEqual(s.calendar,Calendar(3430));self.assertIn('ITHIL',s.sieges)
    def test_unfunded_siege_rejected(self):
        s=start();e=initialize(fixture(),CFG)
        for k in ('economy','treasury','manpower','stockpiles'): setattr(s,k,copy.deepcopy(getattr(e,k)))
        s=winter(s);s.banners['M1'].baggage=0;s.stockpiles['WESTPASS']=0
        p=full(s);p['M1']={'baggage':0,'stockpile':0,'losses':{'M1-u':1}}
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError): quarters(s,p)
        self.assertEqual(s,before)
        s=lift(s,'ITHIL');self.assertFalse(s.sieges)
    def test_recovery_and_atomic_budget(self):
        s=initialize(fixture(),CFG);s.banners['G1'].units['G1-u']=9;s.temporary_removals={'G1-u':2};s.permanent_losses={'G1-u':1}
        s=winter(s);s=quarters(s,full(s));s=defer(s,'events pending');s=revenue(s);s=defer(s,'diplomacy pending')
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError): recruit(s,{'G1':{'new':6}})
        self.assertEqual(s,before);s=recruit(s,{})
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError): recover(s,{'G1':{'G1-u':3}})
        self.assertEqual(s,before);s=recover(s,{'G1':{'G1-u':2}})
        self.assertEqual(s.banners['G1'].strength,11)
        self.assertEqual(sum(b.strength for b in s.banners.values())+sum(s.permanent_losses.values())+sum(s.temporary_removals.values()),28)
    def test_phase_gates(self):
        s=winter(initialize(fixture(),CFG));before=copy.deepcopy(s)
        with self.assertRaises(ValueError): defer(s,'skip upkeep')
        with self.assertRaises(ValueError): revenue(s)
        self.assertEqual(s,before)
if __name__=='__main__': unittest.main()
