"""Integrated GAMEPLAY_ASSUMPTION regressions, not historical validation."""
from copy import deepcopy
from pathlib import Path
import unittest
from alpha_engine import State, connected, income
from alpha_scenario import replay
from neutral_policy import NeutralPolicy
from neutral_turn import play_neutral_turn

class SiegeTests(unittest.TestCase):
    def setup_state(self):
        s=State(graph={'A':{'N'},'N':{'A','P'},'P':{'N','G'},'G':{'P','D'},'D':{'G'}},
                control={'A':'Good','N':'Independent','P':'Independent','G':'Evil','D':'Evil'},
                armies={'Good':('P',3),'Evil':('G',2)},depots={'Good':'A','Evil':'D'},
                fortifications={'G':2})
        p=NeutralPolicy({}, {'N':frozenset({'Good'}),'P':frozenset({'Good'})})
        return s,p

    def step(self,s,p,good='BESIEGE:G',evil='HOLD',**kwargs):
        return play_neutral_turn(s,p,{'Good':good,'Evil':evil},**kwargs)

    def test_separate_treaties_and_reset(self):
        s,p=self.setup_state()
        self.assertFalse(connected(s,'Good','P'))
        r,p=self.step(s,p)
        self.assertEqual(r['siege_outcomes'],{'Good':'unsupplied'})
        s.supply_treaties={'N':{'Good'}}
        self.assertFalse(connected(s,'Good','P'))
        s.supply_treaties['P']={'Good'}
        self.assertTrue(connected(s,'Good','P'))
        self.assertEqual(income(s)['Good'],1)
        r,p=self.step(s,p)
        self.assertEqual(r['siege'],{'Good':['G',1]})
        del s.supply_treaties['N']
        r,p=self.step(s,p)
        self.assertEqual(r['siege'],{})
        self.assertEqual(s.control['P'],'Independent')

    def test_occupied_capture_and_atomicity(self):
        s,p=self.setup_state()
        s.supply_treaties={'N':{'Good'},'P':{'Good'}}
        r,p=self.step(s,p)
        for order,kwargs in [('MOVE:G',{}),('RECRUIT',{}),('BESIEGE:G',{}),
                             ('BESIEGE:G',{'siege_rolls':{'Good':7,'Evil':1}})]:
            before=deepcopy(s)
            with self.assertRaises(ValueError): self.step(s,p,good=order,**kwargs)
            self.assertEqual(s,before)
        r,p=self.step(s,p,siege_rolls={'Good':6,'Evil':1})
        self.assertEqual(s.control['G'],'Good')
        self.assertEqual(s.armies['Evil'],('D',1))
        self.assertEqual(r['next_income'],{'Good':2,'Evil':1})

    def test_sortie_interrupts(self):
        s,p=self.setup_state()
        s.control['P']='Good'
        p=NeutralPolicy({}, {'N':frozenset({'Good'})})
        s.supply_treaties={'N':{'Good'}}
        r,p=self.step(s,p)
        self.assertEqual(r['siege'],{'Good':['G',1]})
        r,p=self.step(s,p,evil='MOVE:P',rolls={'Good':6,'Evil':1})
        self.assertEqual(r['siege_outcomes'],{'Good':'interrupted'})
        self.assertEqual(s.control['G'],'Evil')
        self.assertEqual(s.siege,{})

    def test_abandon_and_unoccupied_capture(self):
        s,p=self.setup_state()
        s.supply_treaties={'N':{'Good'},'P':{'Good'}}
        r,p=self.step(s,p,evil='MOVE:D')
        r,p=self.step(s,p,good='HOLD')
        self.assertEqual(r['siege_outcomes'],{'Good':'abandoned'})
        r,p=self.step(s,p)
        r,p=self.step(s,p)
        self.assertEqual(r['siege_outcomes'],{'Good':'captured'})

    def test_unexpected_battle_rolls_rollback(self):
        s,p=self.setup_state()
        before=deepcopy(s)
        with self.assertRaisesRegex(ValueError,'Unexpected battle rolls'):
            self.step(s,p,good='HOLD',rolls={'Good':6,'Evil':1})
        self.assertEqual(s,before)

    def test_occupied_assault_tie_and_repulse(self):
        s,p=self.setup_state()
        s.supply_treaties={'N':{'Good'},'P':{'Good'}}
        _,p=self.step(s,p)
        r,p=self.step(s,p,siege_rolls={'Good':1,'Evil':2})
        self.assertEqual(r['siege_outcomes'],{'Good':'tie'})
        self.assertEqual(s.armies['Good'],('P',3))
        _,p=self.step(s,p)
        r,p=self.step(s,p,siege_rolls={'Good':1,'Evil':6})
        self.assertEqual(r['siege_outcomes'],{'Good':'repelled'})
        self.assertEqual(s.armies['Good'],('P',2))
        self.assertEqual(s.control['G'],'Evil')
        self.assertEqual(s.siege,{})

    def test_interrupted_json(self):
        trace=replay(Path(__file__).resolve().parents[1]/'deliverables/alpha_nine_sector_interrupted_siege.json')
        self.assertEqual(trace[3]['siege_outcomes'],{'Good':'interrupted'})
        self.assertEqual(trace[4]['siege'],{'Good':['MO02',1]})
        self.assertEqual(trace[5]['control']['MO02'],'Good')

    def test_json(self):
        trace=replay(Path(__file__).resolve().parents[1]/'deliverables/alpha_nine_sector_siege.json')
        self.assertEqual(trace[-1]['winner'],'Good')
        self.assertEqual(trace[3]['control']['NE13'],'Independent')

if __name__=='__main__': unittest.main()
