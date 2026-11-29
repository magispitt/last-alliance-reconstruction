import json,csv,unittest,copy
from pathlib import Path
from me1990_banners import *
ROOT=Path(__file__).resolve().parents[1]
MAP=ROOT/'deliverables/03_ME1990_3429_OPENING_HEX_GAMEPLAY.json'
SETUP=ROOT/'deliverables/05_ME1990_3429_BANNER_EXERCISE_GAMEPLAY.json'
def fixture(): return make_state(json.loads(MAP.read_text()),json.loads(SETUP.read_text()))
def finish(s,actor):
    while s.actor==actor: s=skip_unimplemented(s,actor)
    return s
def first(s): return start_month(s,{'Good':6,'Evil':1})
class BannerTests(unittest.TestCase):
    def test_month_and_budget(self):
        s=fixture()
        with (ROOT/'deliverables/02_phase_starting_contingents_GAMEPLAY.csv').open() as f:
            rows=[r for r in csv.DictReader(f) if r['preset']=='Central' and r['phase_year']=='3429' and r['inclusion_mode']=='core' and r['faction'] in s.controllers]
        self.assertEqual({r['faction']:int(r['sp_scale_1000']) for r in rows},{f:sum(b.strength for b in s.banners.values() if b.faction==f) for f in s.controllers})
        s=first(s)
        s=subsist(s,'Good',{'G1':'forage','G2':'forage'})
        s=scout(s,'Good',{'G1':'OSG','G2':'ITHIL'})
        s=move(s,'Good',{'G1':'OSG','G2':'ITHIL'})
        s=finish(s,'Good')
        self.assertEqual((s.actor,s.calendar.month,s.calendar.phase),('Evil',1,'subsistence'))
        s=subsist(s,'Evil',{'M1':'baggage','M2':'forage'})
        s=scout(s,'Evil',{'M1':'WESTPASS','M2':'GORG'})
        s=move(s,'Evil',{'M1':'WESTPASS','M2':'GORG'},{'M1':'safe'})
        s=finish(s,'Evil')
        self.assertEqual((s.actor,s.calendar.month,s.calendar.phase),(None,2,'subsistence'))
        self.assertEqual({k:b.tile for k,b in s.banners.items()},{'G1':'OSG','G2':'ITHIL','M1':'WESTPASS','M2':'GORG'})
        self.assertEqual(sum(b.strength for b in s.banners.values()),28)
        self.assertEqual(s.banners['M1'].baggage,1)
        self.assertFalse(s.used_forage);self.assertFalse(s.scouted)
    def test_wrong_actor_and_tie(self):
        s=fixture()
        for rolls in ({'Good':2,'Evil':2},{'Good':7,'Evil':1}):
            with self.assertRaises(ValueError): start_month(s,rolls)
        s=first(s);before=copy.deepcopy(s)
        with self.assertRaises(ValueError): subsist(s,'Evil',{})
        self.assertEqual(s,before)
    def test_atomic_forage(self):
        s=fixture();s.banners['G1'].tile=s.banners['G2'].tile='OSG';s.forage['OSG']=1;s=first(s);before=copy.deepcopy(s)
        with self.assertRaises(ValueError): subsist(s,'Good',{'G1':'forage','G2':'forage'})
        self.assertEqual(s,before)
    def test_movement_blocked_and_scouting(self):
        s=first(fixture());s=subsist(s,'Good',{'G1':'forage','G2':'forage'})
        with self.assertRaises(ValueError): scout(s,'Good',{'G2':'NITH'})
        s=scout(s,'Good',{'G1':'OSG'});before=copy.deepcopy(s)
        with self.assertRaises(ValueError): move(s,'Good',{'G1':'OSG','G2':'ITHIL'})
        self.assertEqual(s,before)
    def test_contact_not_capture(self):
        s=fixture();s.banners['M1'].tile='WESTPASS';s= start_month(s,{'Good':1,'Evil':6})
        s=subsist(s,'Evil',{'M1':'baggage','M2':'forage'})
        s=scout(s,'Evil',{'M1':'ITHIL'})
        s=move(s,'Evil',{'M1':'ITHIL'},{'M1':'safe'})
        self.assertEqual(s.contacts,{'M1':'ITHIL'});self.assertEqual(s.banners['M1'].tile,'WESTPASS');self.assertEqual(s.control['ITHIL'],'Gondor')
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError): skip_unimplemented(s,'Evil')
        self.assertEqual(s,before)
        s=cancel_contacts(s,'Evil',['M1']);self.assertEqual(s.calendar.phase,'siege')
    def test_neutral_passage_not_supply(self):
        s=fixture();s.banners['G1'].tile='NITH';s.passage.add(('Gondor','DAG'));s.forage['DAG']=1
        s=first(s);s=subsist(s,'Good',{'G1':'baggage','G2':'forage'});s=scout(s,'Good',{'G1':'DAG'});s=move(s,'Good',{'G1':'DAG'})
        self.assertEqual(s.banners['G1'].tile,'DAG');self.assertEqual(s.control['DAG'],'Independent')
        s=finish(s,'Good');s=subsist(s,'Evil',{'M1':'baggage','M2':'forage'});s=scout(s,'Evil',{});s=move(s,'Evil',{});s=finish(s,'Evil');s=first(s)
        with self.assertRaises(ValueError): subsist(s,'Good',{'G1':'forage','G2':'forage'})
    def test_month_six_to_winter(self):
        s=fixture();s.calendar=Calendar(3429,'campaign',6);s=first(s)
        for actor,choices in [('Good',{'G1':'forage','G2':'forage'}),('Evil',{'M1':'baggage','M2':'forage'})]:
            s=subsist(s,actor,choices);s=scout(s,actor,{});s=move(s,actor,{});s=finish(s,actor)
        self.assertEqual(s.calendar,Calendar(3429,'winter',None))
        with self.assertRaises(ValueError): start_month(s,{'Good':6,'Evil':1})
    def test_duplicate_units(self):
        m=json.loads(MAP.read_text());d=json.loads(SETUP.read_text());d['banners'][1]['units']=d['banners'][0]['units']
        with self.assertRaises(ValueError): make_state(m,d)
if __name__=='__main__': unittest.main()
