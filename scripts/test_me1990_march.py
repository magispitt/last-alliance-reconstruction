import unittest,copy
from test_me1990_banners import fixture,first
from me1990_banners import subsist,scout,start_month,skip_unimplemented
from me1990_battles import begin,resolve,close_battle_phase
from me1990_march import march
P={'classification':'GAMEPLAY_ASSUMPTION','budget_ticks':30,'ration_interval_ticks':10,'edge_ticks':{'land':2,'river_crossing':4,'mountain_corridor':6,'fortified_gateway':4}}
def st(to,ration=None,scout='clear'):return {'to':to,'ration':ration,'scout':scout}
def good():
    s=first(fixture());s=subsist(s,'Good',{'G1':'forage','G2':'forage'});return scout(s,'Good',{'G1':'OSG'})
def evil():
    s=start_month(fixture(),{'Good':1,'Evil':6});s=subsist(s,'Evil',{'M1':'baggage','M2':'forage'});return scout(s,'Evil',{'M1':'WESTPASS'})
def report(s,k):return s.history[-1][-1]['multi_edge_march'][k]
class MarchTests(unittest.TestCase):
    def test_multiedge_and_cost(self):
        s=good();n=march(s,'Good',{'G1':[st('OSG','baggage'),st('ITHIL'),st('NITH')]},P)
        self.assertEqual(n.banners['G1'].tile,'NITH');self.assertEqual(n.banners['G1'].baggage,1)
        self.assertEqual(report(n,'G1')['ticks'],8);self.assertEqual(report(n,'G1')['visited'],['ANOR','OSG','ITHIL','NITH'])
        self.assertEqual(n.calendar.phase,'battle');self.assertEqual(s.banners['G1'].tile,'ANOR')
    def test_time_stop(self):
        n=march(good(),'Good',{'G1':[st('OSG','baggage'),st('ITHIL'),st('NITH')]},dict(P,budget_ticks=5))
        self.assertEqual(n.banners['G1'].tile,'OSG');self.assertEqual(report(n,'G1')['stop'],'time_exhausted')
    def test_supply_stop(self):
        s=good();s.banners['G1'].baggage=1
        n=march(s,'Good',{'G1':[st('OSG','baggage'),st('ITHIL'),st('NITH'),st('ITHIL'),st('OSG','baggage')]},P)
        self.assertEqual(n.banners['G1'].tile,'ITHIL');self.assertEqual(report(n,'G1')['ticks'],10);self.assertEqual(report(n,'G1')['stop'],'travel_supply_exhausted')
    def test_enemy_contact_interrupt(self):
        s=evil();n=march(s,'Evil',{'M1':[st('WESTPASS','baggage'),st('ITHIL','forage'),st('OSG')]},P)
        # second edge needs another ration; WESTPASS fixture has no forage: fund explicitly for this test
        self.assertEqual(report(n,'M1')['stop'],'travel_supply_exhausted')
        s.banners['M1'].baggage=2;s.banners['G2'].tile='ITHIL'
        n=march(s,'Evil',{'M1':[st('WESTPASS','baggage'),st('ITHIL','baggage'),st('OSG')]},P)
        self.assertEqual(n.contacts,{'M1':'ITHIL'});self.assertEqual(n.banners['M1'].tile,'WESTPASS');self.assertEqual(report(n,'M1')['ticks'],12)
        self.assertEqual(n.control['ITHIL'],'Gondor')
        with self.assertRaises(ValueError):skip_unimplemented(n,'Evil')
        n=begin(n,'Evil','march-field','ITHIL','ABSTRACT')
        n=resolve(n,'Evil','march-field',{'M1-u':{'survivors':3,'permanent':1,'temporary':0},'G2-u':{'survivors':9,'permanent':1,'temporary':0}},'defender')
        n=close_battle_phase(n,'Evil');self.assertEqual(n.calendar.phase,'siege');self.assertEqual(n.banners['M1'].strength,3)
    def test_blocked_scout_costs_time(self):
        s=evil();n=march(s,'Evil',{'M1':[st('WESTPASS','baggage','blocked'),st('ITHIL')]},P)
        self.assertEqual(n.banners['M1'].tile,'GORG');self.assertEqual(report(n,'M1')['ticks'],6)
    def test_invalid_atomic(self):
        s=good();before=copy.deepcopy(s)
        for orders in ({'G1':[st('ITHIL','baggage')]},{'G2':[st('ITHIL','baggage')]},{'M1':[st('BARAD','baggage')]},{'G1':[st('OSG','baggage'),st('ITHIL','baggage')]}):
            with self.assertRaises(ValueError):march(s,'Good',orders,P)
            self.assertEqual(s,before)
    def test_passage_not_forage(self):
        s=fixture();s.banners['G1'].tile='NITH';s.passage.add(('Gondor','DAG'));s.forage['DAG']=2
        s=first(s);s=subsist(s,'Good',{'G1':'baggage','G2':'forage'});s=scout(s,'Good',{'G1':'DAG'})
        n=march(s,'Good',{'G1':[st('DAG','baggage'),st('NITH','forage')]},dict(P,ration_interval_ticks=2,edge_ticks={k:2 for k in P['edge_ticks']}))
        self.assertEqual(n.banners['G1'].tile,'DAG');self.assertEqual(report(n,'G1')['stop'],'travel_supply_exhausted')
if __name__=='__main__':unittest.main()
