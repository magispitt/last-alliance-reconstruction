"""Regression tests for neutral-aware turns (GAMEPLAY_ASSUMPTION)."""
import unittest
from alpha_engine import State
from neutral_policy import NeutralPolicy
from neutral_turn import play_neutral_turn

class NeutralTurnTests(unittest.TestCase):
    def setup_state(self):
        return State(graph={'A':{'N'},'N':{'A','D'},'D':{'N'}},
                     control={'A':'Good','N':'Independent','D':'Evil'},
                     armies={'Good':('A',3),'Evil':('D',2)},
                     depots={'Good':'A','Evil':'D'})

    def test_passage_preserves_control_and_income(self):
        s=self.setup_state(); p=NeutralPolicy({'N':2},{'N':frozenset({'Good'})})
        r,np=play_neutral_turn(s,p,{'Good':'MOVE:N','Evil':'HOLD'},neutral_actions={'Good':'PASS'})
        self.assertEqual(s.armies['Good'][0],'N')
        self.assertEqual(s.control['N'],'Independent')
        self.assertEqual(r['income']['Good'],1)
        self.assertEqual(np,p)
        r,np=play_neutral_turn(s,np,{'Good':'HOLD','Evil':'HOLD'})
        self.assertEqual(r['income']['Good'],1)
        self.assertEqual(s.control['N'],'Independent')

    def test_failed_then_successful_attack(self):
        s=self.setup_state(); p=NeutralPolicy({'N':2},{})
        r,p=play_neutral_turn(s,p,{'Good':'MOVE:N','Evil':'HOLD'},neutral_actions={'Good':'ATTACK'},neutral_rolls={'Good':2})
        self.assertEqual((s.armies['Good'][0],s.control['N']),('A','Independent'))
        self.assertEqual(r['neutral_outcomes']['Good'],'repelled')
        r,p=play_neutral_turn(s,p,{'Good':'MOVE:N','Evil':'HOLD'},neutral_actions={'Good':'ATTACK'},neutral_rolls={'Good':3})
        self.assertEqual((s.armies['Good'][0],s.control['N']),('N','Good'))
        self.assertNotIn('N',p.garrisons)

    def test_invalid_order_atomicity(self):
        s=self.setup_state(); p=NeutralPolicy({'N':2},{})
        before=repr(s)
        with self.assertRaises(ValueError):
            play_neutral_turn(s,p,{'Good':'MOVE:N','Evil':'HOLD'},neutral_actions={'Good':'PASS'})
        self.assertEqual(repr(s),before)

    def test_nonadjacent_failed_neutral_attack_rejected(self):
        s=self.setup_state()
        s.graph['X']=set()
        s.control['X']='Independent'
        p=NeutralPolicy({'X':99},{})
        before=repr(s)
        with self.assertRaisesRegex(ValueError,'Nonadjacent'):
            play_neutral_turn(s,p,{'Good':'MOVE:X','Evil':'HOLD'},
                              neutral_actions={'Good':'ATTACK'},neutral_rolls={'Good':1})
        self.assertEqual(repr(s),before)

    def test_simultaneous_neutral_entry_rejected(self):
        s=self.setup_state(); p=NeutralPolicy({}, {'N':frozenset({'Good','Evil'})})
        before=repr(s)
        with self.assertRaises(ValueError):
            play_neutral_turn(s,p,{'Good':'MOVE:N','Evil':'MOVE:N'},neutral_actions={'Good':'PASS','Evil':'PASS'})
        self.assertEqual(repr(s),before)

    def test_incoming_army_cannot_attack_occupied_neutral(self):
        s=self.setup_state()
        s.armies['Good']=('N',3)
        p=NeutralPolicy({'N':2},{'N':frozenset({'Good','Evil'})})
        before=repr(s)
        with self.assertRaisesRegex(ValueError, 'already occupied'):
            play_neutral_turn(s,p,{'Good':'HOLD','Evil':'MOVE:N'},
                              neutral_actions={'Evil':'ATTACK'},neutral_rolls={'Evil':6})
        self.assertEqual(repr(s),before)

    def test_passage_then_capture_changes_income_next_turn(self):
        s=self.setup_state()
        p=NeutralPolicy({'N':2},{'N':frozenset({'Good'})})
        first,p=play_neutral_turn(s,p,{'Good':'MOVE:N','Evil':'HOLD'},neutral_actions={'Good':'PASS'})
        self.assertEqual(first['income']['Good'],1)
        self.assertEqual(s.control['N'],'Independent')
        _,p=play_neutral_turn(s,p,{'Good':'MOVE:A','Evil':'HOLD'})
        third,p=play_neutral_turn(s,p,{'Good':'MOVE:N','Evil':'HOLD'},
                                  neutral_actions={'Good':'ATTACK'},neutral_rolls={'Good':3})
        self.assertEqual(third['income']['Good'],1)
        self.assertEqual(s.control['N'],'Good')
        self.assertNotIn('N',p.passage)
        fourth,p=play_neutral_turn(s,p,{'Good':'HOLD','Evil':'HOLD'})
        self.assertEqual(fourth['income']['Good'],2)

if __name__=='__main__': unittest.main()
