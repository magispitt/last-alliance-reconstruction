import unittest,copy
from me1990_winter_siege_replay import *
from test_me1990_physical_supply import fixture
class WinterSiegeTests(unittest.TestCase):
    def test_capacity_options(self):
        for policy,expected in [(None,600000),(WINTER,3700000)]:
            s=setup(winter_capacity=policy)
            self.assertEqual(capacity(s,'edge_capacity_kg'),600000)
            s.calendar=Calendar(3429,'winter',None,1)
            self.assertEqual(capacity(s,'edge_capacity_kg'),expected)
            if policy is None:reject(s,deliver,'Good','Gondor','GO04',path(s,C,A),629000)
            else:
                n=deliver(s,'Good','Gondor','GO04',path(s,C,A),629000)
                self.assertEqual(n.physical_supply['stores'][A]-s.physical_supply['stores'][A],629000)
    def test_invalid_capacity(self):
        with self.assertRaises(ValueError):fixture(dict(WINTER,edge_capacity_kg=-1))
        with self.assertRaises(ValueError):fixture(dict(WINTER,provenance=''))
    def test_legacy_full_siege_shortfall(self):
        with self.assertRaisesRegex(ValueError,'Shared edge capacity exceeded'):replay(None)
if __name__=='__main__':unittest.main()
