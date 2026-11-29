import unittest,copy
from test_me1990_battles import contact,row
from test_me1990_banners import finish
from me1990_banners import *
from me1990_battles import close_battle_phase,begin,resolve,withdraw_siege_contacts
from me1990_sieges import *

def start():
    s=shelter(contact(),'Evil','ITHIL',True)
    s=close_battle_phase(s,'Evil')
    return invest(s,'Evil','ITHIL')
def end_evil(s):
    s=close_siege_phase(s,'Evil');return finish(s,'Evil')
def good_turn(s,choices=None,shortfalls=None):
    s=subsist(s,'Good',choices or {'G1':'forage','G2':'baggage'},shortfalls)
    s=scout(s,'Good',{});s=move(s,'Good',{})
    return finish(s,'Good')
def next_evil(s):
    s=start_month(s,{'Evil':6,'Good':1})
    s=subsist(s,'Evil',{'M1':'baggage','M2':'forage'})
    s=scout(s,'Evil',{});s=move(s,'Evil',{})
    return close_battle_phase(s,'Evil')
class SiegeTests(unittest.TestCase):
    def test_battery_assault_capture(self):
        s=start();self.assertEqual(s.control['ITHIL'],'Gondor')
        s=tick(s,'Evil','ITHIL','battery',6)
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError): tick(s,'Evil','ITHIL','hold')
        self.assertEqual(s,before)
        s=end_evil(s);s=good_turn(s)
        self.assertEqual(s.calendar.month,2);s=next_evil(s)
        self.assertEqual(bonus(s,'ITHIL'),3)
        s=assault(s,'Evil','ITHIL','assault1','WOTR',{'M1-u':row(3,1,0),'G2-u':row(6,3,1)},'stormed',{'G2':'NITH'})
        self.assertEqual((s.control['ITHIL'],s.ownership['ITHIL'],s.banners['M1'].tile),('Mordor','Gondor','ITHIL'))
        self.assertFalse(s.sieges)
        self.assertEqual(sum(b.strength for b in s.banners.values())+sum(s.permanent_losses.values())+sum(s.temporary_removals.values()),28)
    def test_repulse_and_starvation(self):
        s=start();s.banners['G2'].baggage=0
        s=assault(s,'Evil','ITHIL','repulse','ABSTRACT',{'M1-u':row(3,1,0),'G2-u':row(9,1,0)},'repulsed')
        self.assertIn('ITHIL',s.sieges);s=end_evil(s)
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError): subsist(s,'Good',{'G1':'forage','G2':'forage'})
        self.assertEqual(s,before)
        s=good_turn(s,{'G1':'forage','G2':'shortfall'},{'G2':{'G2-u':2}})
        self.assertEqual(s.banners['G2'].strength,7);self.assertEqual(s.permanent_losses['G2-u'],3)
    def test_relief(self):
        s=start();s=tick(s,'Evil','ITHIL','hold');s=end_evil(s)
        # Relief force uses a schematic open approach from GORG; synthetic placement/control.
        s.banners['G1'].tile='GORG';s.control['GORG']='Gondor'
        s=subsist(s,'Good',{'G1':'baggage','G2':'baggage'})
        s=scout(s,'Good',{'G1':'WESTPASS'})
        s=move(s,'Good',{'G1':'WESTPASS'},{'G1':'safe'})
        s=begin(s,'Good','relief','WESTPASS','ABSTRACT')
        s=resolve(s,'Good','relief',{'G1-u':row(11,1,0),'M1-u':row(0,4,0)},'attacker')
        self.assertFalse(s.sieges);self.assertEqual(s.control['ITHIL'],'Gondor')
    def test_surrender_and_invalid_retreat(self):
        s=start();s=tick(s,'Evil','ITHIL','hold');s=end_evil(s)
        s=subsist(s,'Good',{'G1':'forage','G2':'baggage'})
        with self.assertRaises(ValueError): scout(s,'Good',{'G2':'NITH'})
        s=scout(s,'Good',{});s=move(s,'Good',{});s=close_battle_phase(s,'Good')
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError): surrender(s,'Good','ITHIL',{'G2':'BARAD'})
        self.assertEqual(s,before)
        s=surrender(s,'Good','ITHIL',{'G2':'NITH'})
        self.assertFalse(s.sieges);self.assertEqual(s.control['ITHIL'],'Mordor')
    def test_winter_boundary(self):
        s=start();s.calendar=Calendar(3429,'campaign',6,4)
        s=tick(s,'Evil','ITHIL','hold');s=end_evil(s);s=good_turn(s)
        self.assertEqual(s.calendar,Calendar(3429,'winter',None))
        self.assertIn('ITHIL',s.sieges)
    def test_new_contact_withdrawal_cannot_skip_existing_siege(self):
        s=start();s.siege_contacts['M2']='OSG' # synthetic pending contact to test phase gate
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError): withdraw_siege_contacts(s,'Evil')
        self.assertEqual(s,before)
    def test_assault_atomic_and_phase_gate(self):
        s=start();before=copy.deepcopy(s)
        with self.assertRaises(ValueError): close_siege_phase(s,'Evil')
        with self.assertRaises(ValueError): assault(s,'Evil','ITHIL','bad','ABSTRACT',{'M1-u':row(4,0,0),'G2-u':row(10,0,0)},'stormed',{'G2':'BARAD'})
        self.assertEqual(s,before)
if __name__=='__main__': unittest.main()
