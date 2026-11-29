import unittest,json,csv,copy
from me1990_opening_map import validate,MAP,SEED
class MapTests(unittest.TestCase):
    def setUp(self):
        self.m=json.loads(MAP.read_text(encoding='utf-8'))
        with SEED.open(encoding='utf-8',newline='') as f: self.s={r['sector_id']:r for r in csv.DictReader(f)}
    def test_actual_map(self): self.assertEqual(validate(self.m,self.s),(13,14,8,9))
    def test_reject_unclassified_touch(self):
        self.m['blocked_contacts'].pop()
        with self.assertRaises(ValueError): validate(self.m,self.s)
    def test_reject_wrong_owner(self):
        self.m['tiles'][0]['owner']='Mordor'
        with self.assertRaises(ValueError): validate(self.m,self.s)
    def test_reject_economic_duplication(self):
        self.m['tiles'][0]['economic_allocation']=1
        with self.assertRaises(ValueError): validate(self.m,self.s)
    def test_reject_route_nonadjacent(self):
        self.m['routes'][0]['b']='BARAD'
        with self.assertRaises(ValueError): validate(self.m,self.s)
if __name__=='__main__': unittest.main()
