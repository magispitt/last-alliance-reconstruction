import unittest,copy
from test_me1990_banners import fixture,finish,first
from me1990_banners import *
from me1990_battles import *

def contact(dest='ITHIL'):
    s=fixture();s.banners['M1'].tile='WESTPASS';s.banners['G2'].tile=dest
    s=start_month(s,{'Good':1,'Evil':6})
    s=subsist(s,'Evil',{'M1':'baggage','M2':'forage'})
    s=scout(s,'Evil',{'M1':'ITHIL'})
    return move(s,'Evil',{'M1':'ITHIL'},{'M1':'safe'})
def row(s,p,t): return {'survivors':s,'permanent':p,'temporary':t}
class BattleTests(unittest.TestCase):
    def test_skirmish_then_field_and_month(self):
        s=contact()
        s=begin(s,'Evil','sk1','ITHIL','SBG',{'M1-u':2,'G2-u':3})
        s=resolve(s,'Evil','sk1',{'M1-u':row(1,1,0),'G2-u':row(1,1,1)},'draw')
        self.assertEqual((s.banners['M1'].strength,s.banners['G2'].strength),(3,8))
        self.assertEqual(s.control['ITHIL'],'Gondor')
        with self.assertRaises(ValueError): begin(s,'Evil','sk2','ITHIL','SBG',{'M1-u':1,'G2-u':1})
        s=begin(s,'Evil','field1','ITHIL','WOTR')
        self.assertEqual(s.pending_battle['committed'],{'M1-u':3,'G2-u':8})
        s=resolve(s,'Evil','field1',{'M1-u':row(2,1,0),'G2-u':row(5,2,1)},'attacker',{'G2':'NITH'})
        self.assertEqual(s.banners['G2'].tile,'NITH')
        self.assertEqual(s.banners['M1'].tile,'WESTPASS')
        self.assertEqual(s.control['ITHIL'],'Gondor')
        self.assertEqual(s.siege_contacts,{'M1':'ITHIL'})
        self.assertEqual(sum(b.strength for b in s.banners.values())+sum(s.permanent_losses.values())+sum(s.temporary_removals.values()),28)
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError): resolve(s,'Evil','field1',{},'attacker')
        self.assertEqual(s,before)
        s=close_battle_phase(s,'Evil')
        with self.assertRaises(ValueError): skip_unimplemented(s,'Evil')
        s=withdraw_siege_contacts(s,'Evil');s=finish(s,'Evil')
        s=subsist(s,'Good',{'G1':'forage','G2':'baggage'});s=scout(s,'Good',{});s=move(s,'Good',{});s=finish(s,'Good')
        self.assertEqual(s.calendar.month,2);self.assertEqual(s.banners['G2'].strength,5)
    def test_invalid_results_atomic(self):
        s=begin(contact(),'Evil','b','ITHIL','ABSTRACT');before=copy.deepcopy(s)
        with self.assertRaises(ValueError): cancel_contacts(s,'Evil',['M1'])
        for results,retreats in [({'M1-u':row(5,0,0),'G2-u':row(10,0,0)},{'G2':'NITH'}),({'M1-u':row(4,0,0),'G2-u':row(10,0,0)},{'G2':'PEL'}),({'M1-u':row(4,0,0),'G2-u':row(10,0,0)},{}),({'M1-u':row(4,0,0),'G2-u':row(10,0,0),'unknown':row(0,0,0)},{'G2':'NITH'})]:
            with self.assertRaises(ValueError): resolve(s,'Evil','b',results,'attacker',retreats)
            self.assertEqual(s,before)
        with self.assertRaises(ValueError): begin(s,'Evil','other','ITHIL','ABSTRACT')
    def test_occupation_not_ownership(self):
        s=fixture();s.banners['M1'].tile='UDUN';s.banners['G2'].tile='NITH'
        # Use existing legal G2 scout from NITH to DAG, occupied by M1 via synthetic placement.
        s.banners['M1'].tile='DAG';s.control['DAG']='Mordor'
        s=first(s);s=subsist(s,'Good',{'G1':'forage','G2':'baggage'});s=scout(s,'Good',{'G2':'DAG'});s=move(s,'Good',{'G2':'DAG'})
        s=begin(s,'Good','b','DAG','ABSTRACT')
        s=resolve(s,'Good','b',{'G2-u':row(9,1,0),'M1-u':row(0,4,0)},'attacker')
        self.assertEqual((s.control['DAG'],s.ownership['DAG'],s.banners['G2'].tile),('Gondor','Independent','DAG'))
        self.assertEqual(s.banners['M1'].strength,0)
    def test_empty_fort_not_captured(self):
        s=contact('OSG');s=empty_contact(s,'Evil','ITHIL')
        self.assertEqual(s.siege_contacts,{'M1':'ITHIL'});self.assertEqual(s.control['ITHIL'],'Gondor')
    def test_defender_win(self):
        s=begin(contact(),'Evil','b','ITHIL','ABSTRACT')
        s=resolve(s,'Evil','b',{'M1-u':row(2,2,0),'G2-u':row(9,1,0)},'defender')
        self.assertEqual(s.banners['M1'].tile,'WESTPASS');self.assertFalse(s.contacts);self.assertFalse(s.siege_contacts)
if __name__=='__main__': unittest.main()
