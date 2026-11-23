#!/usr/bin/env python3
"""Executable neutral garrison/diplomacy examples; run with python3 -m unittest."""
import unittest
from neutral_policy import NeutralPolicy, enter_neutral, grant_passage, revoke_passage

class NeutralPolicyTests(unittest.TestCase):
    def setUp(self):
        self.control={'GO01':'Good','NE13':'Independent','MO02':'Evil'}
        self.policy=NeutralPolicy({'NE13':2},{})

    def test_treaty_passage_preserves_politics(self):
        treaty=grant_passage(self.policy,self.control,'NE13','Good')
        updated,outcome=enter_neutral(treaty,self.control,'NE13','Good',3,'PASS')
        self.assertEqual(outcome,'passage')
        self.assertEqual(updated,self.control)
        self.assertEqual(self.policy.passage,{})
        with self.assertRaises(ValueError):
            enter_neutral(treaty,self.control,'NE13','Evil',3,'PASS')
        revoked=revoke_passage(treaty,self.control,'NE13','Good')
        with self.assertRaises(ValueError):
            enter_neutral(revoked,self.control,'NE13','Good',3,'PASS')

    def test_attack_and_tie(self):
        same,outcome=enter_neutral(self.policy,self.control,'NE13','Good',3,'ATTACK',2)
        self.assertEqual((same,outcome),(self.control,'repelled'))
        conquered,outcome=enter_neutral(self.policy,self.control,'NE13','Good',3,'ATTACK',3)
        self.assertEqual((conquered['NE13'],outcome),('Good','captured'))
        self.assertEqual(self.control['NE13'],'Independent')

    def test_zero_garrison_and_roll_validation(self):
        p=NeutralPolicy({}, {})
        self.assertEqual(enter_neutral(p,self.control,'NE13','Evil',2,'ATTACK',2)[1],'captured')
        for roll in (True,0,7,1.5,None):
            with self.assertRaises(ValueError):
                enter_neutral(p,self.control,'NE13','Evil',2,'ATTACK',roll)

    def test_invalid_garrison_and_treaty(self):
        for n in (-1,True,1.5):
            with self.assertRaises(ValueError):
                NeutralPolicy({'NE13':n},{}).validate(self.control)
        with self.assertRaises(ValueError):
            grant_passage(self.policy,self.control,'GO01','Good')
        with self.assertRaises(ValueError):
            enter_neutral(self.policy,self.control,'MO02','Good',3,'ATTACK',4)

if __name__=='__main__':
    unittest.main()
