import unittest
from me1990_calendar import Calendar,CAMPAIGN_PHASES,WINTER_PHASES

class CalendarTests(unittest.TestCase):
    def test_year(self):
        c=Calendar(3429)
        for m in range(1,7):
            for phase in CAMPAIGN_PHASES:
                self.assertEqual((c.year,c.season,c.month,c.phase),(3429,"campaign",m,phase))
                c=c.advance()
        for phase in WINTER_PHASES:
            self.assertEqual((c.year,c.season,c.month,c.phase),(3429,"winter",None,phase))
            c=c.advance()
        self.assertEqual(c,Calendar(3430))
    def test_full_range_and_setting_independence(self):
        c=Calendar(3429)
        for _ in range(13*(6*7+12)): c=c.advance()
        self.assertEqual(c,Calendar(3442))
        c=Calendar(3018)
        for _ in range(6*7+12): c=c.advance()
        self.assertEqual(c,Calendar(3019))
    def test_invalid(self):
        for args in [(0,), (3429,"winter",1), (3429,"campaign",7),(3429,"campaign",True),(3429,"campaign",1,7),(3429,"winter",None,12),(3429,"other",1)]:
            with self.assertRaises(ValueError): Calendar(*args)

if __name__=="__main__": unittest.main()
