#!/usr/bin/env python3
"""Tests of gameplay translation; no deployment inference."""
from collections import defaultdict
from phase_starting_contingents import build,render,OUTPUT,points
import unittest

class PhaseContingentTests(unittest.TestCase):
    def test_shape_and_staleness(self):
        rows=build()
        self.assertEqual(len(rows),234)
        self.assertEqual(len({(r['preset'],r['phase_year'],r['faction'],r['inclusion_mode']) for r in rows}),234)
        self.assertEqual(render(rows),OUTPUT.read_text(encoding='utf-8'))
        self.assertTrue(all(r['actual_deployed_troops']=='UNKNOWN' and r['classification']=='GAMEPLAY_ASSUMPTION' for r in rows))

    def test_selection(self):
        rows=build()
        for preset in ('Minimal','Central','Maximal'):
            for year,n in [('3429',2),('3434',8),('3441',5)]:
                for mode in ('core','expanded'):
                    subset=[r for r in rows if r['preset']==preset and r['phase_year']==year and r['inclusion_mode']==mode]
                    self.assertEqual(len(subset),13)
                    self.assertEqual(sum(r['selection']=='CORE' for r in subset),n)
                    self.assertEqual(sum(r['selection']=='OPTIONAL' for r in subset),0 if mode=='core' else (7 if year=='3441' else 4))
                    for r in subset:
                        if r['alignment']=='Independent':
                            self.assertEqual(r['selection'],'INDEPENDENT_NO_COALITION_SP')
                            self.assertEqual(r['sp_scale_1000'],0)
                        if r['selection'] in ('NOT_SELECTED','INDEPENDENT_NO_COALITION_SP'):
                            self.assertEqual(r['sp_scale_1000'],0)
                        if r['archive_period_flag'] and mode=='core':
                            self.assertEqual(r['selection'],'NOT_SELECTED')

    def test_quantization(self):
        self.assertEqual(points('1500',1000,True),2)
        self.assertEqual(points('1',1000,True),1)
        self.assertEqual(points('0',1000,True),0)
        self.assertEqual(points('99999',1000,False),0)
        with self.assertRaises(ValueError): points('-1',1000,True)
        for r in build():
            self.assertGreaterEqual(r['sp_scale_500'],r['sp_scale_1000'])
            self.assertGreaterEqual(r['sp_scale_1000'],r['sp_scale_2000'])
            self.assertEqual(r['comparator_key'],'roman365_A2_population_scaled_derived' if r['phase_year']=='3441' else 'roman90_A2_not_deployment')

if __name__=='__main__': unittest.main()
