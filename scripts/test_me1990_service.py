import unittest,copy
from me1990_service import *
from test_me1990_fiscal import setup
from test_me1990_physical_supply import fund,path,A,B,C,I,M,F
from me1990_banners import start_month,scout,skip_unimplemented
from me1990_march import march
from me1990_physical_supply import subsist_physical,quarters_physical,deliver
from me1990_winter import defer,revenue,recruit,recover,baggage,deploy
from me1990_calendar import Calendar
P={'classification':'GAMEPLAY_ASSUMPTION','budget_ticks':30,'ration_interval_ticks':10,'edge_ticks':{'land':2,'river_crossing':4,'mountain_corridor':6,'fortified_gateway':4}}
def opening():
    return initialize_service(setup(),{'classification':'GAMEPLAY_ASSUMPTION','levy_homes':{'G1-u':A,'G2-u':I,'M1-u':M,'M2-u':M}})
def fund_all(s,actor):
    days=s.physical_supply['policy']['month_days' if s.calendar.season=='campaign' else 'winter_days']
    for f in s.controllers:
        if s.controllers[f]!=actor:continue
        entry=s.physical_supply['policy']['entries'][f]
        targets={}
        for b in s.banners.values():
            if b.faction==f and b.strength:targets[b.tile]=targets.get(b.tile,0)+b.strength*days*850
        for t,need in sorted(targets.items()):
            kg=max(0,need-s.physical_supply['stores'][t])
            for src,v in sorted(s.physical_supply['reserves'].items()):
                if kg and v['owner']==f and v['kg']:
                    draw=min(kg,v['kg']);s=deliver(s,actor,f,src,path(s,entry,t),draw);kg-=draw
            if kg:raise ValueError('Insufficient reserve')
    return s
def year():
    s=opening()
    for month in range(1,7):
        s=start_month(s,{'Good':6,'Evil':1})
        for actor in ('Good','Evil'):
            s=fund_all(s,actor);s=subsist_physical(s,actor)
            # M1 returns to its designated home during the first month.
            if actor=='Evil' and month==1:
                route=path(s,F,M)[1:]
                s=scout(s,actor,{'M1':route[0]})
                s=march(s,actor,{'M1':[{'to':t,'scout':'clear','ration':None} for t in route]},P)
                assert s.banners['M1'].tile==M
            else:s=scout(s,actor,{});s=march(s,actor,{},P)
            while s.actor==actor:s=skip_unimplemented(s,actor)
    assert s.calendar.season=='winter'
    s=defer(s,'No autumn magic in exercise')
    s=change(s,'Good',{'G1-u':9,'G2-u':7})
    s=change(s,'Evil',{'M1-u':3,'M2-u':1})
    for actor in ('Good','Evil'):s=fund_all(s,actor)
    s=quarters_physical(s)
    s=defer(s,'No random events in exercise');s=revenue(s);s=defer(s,'No diplomacy in exercise')
    s=recruit(s,{});s=recover(s,{});s=defer(s,'No construction in exercise');s=baggage(s,{},{});s=deploy(s,{})
    s=defer(s,'No espionage in exercise');s=defer(s,'No spring magic in exercise')
    assert s.calendar==Calendar(3430)
    return s
class ServiceTests(unittest.TestCase):
    def test_recall_and_discharge(self):
        s=start_month(opening(),{'Good':6,'Evil':1})
        n=change(s,'Good',{'G1-u':12});self.assertEqual(n.banners['G1'].strength,0)
        self.assertEqual(audit(n)['reserve'],12);self.assertNotIn('G1',n.owned())
        n=change(n,'Good',{'G1-u':5},True);self.assertEqual(n.banners['G1'].strength,5)
        self.assertEqual(audit(n)['reserve'],7);self.assertEqual(n.permanent_losses,{})
    def test_invalid_home_and_siege(self):
        s=start_month(opening(),{'Good':6,'Evil':1})
        for changed in ('away','siege','enemy'):
            n=copy.deepcopy(s)
            if changed=='away':n.banners['G1'].tile=B
            elif changed=='siege':n.sieges[A]={'besiegers':{'M1':F}}
            else:n.control[A]='Mordor'
            before=copy.deepcopy(n)
            with self.assertRaises(ValueError):change(n,'Good',{'G1-u':1})
            self.assertEqual(n,before)
        with self.assertRaises(ValueError):change(s,'Good',{'M1-u':1})
    def test_shortfall_explicit(self):
        s=start_month(opening(),{'Good':6,'Evil':1});before=copy.deepcopy(s)
        self.assertTrue(any(shortages(s,'Good')['grain_kg'].values()))
        n=adjudicate_shortfall(s,'Good',{'G1-u':{'permanent':1,'temporary':2}},'Synthetic referee outcome')
        self.assertEqual(audit(n),{'active':25,'reserve':0,'permanent':1,'temporary':2,'recruited':0,'initial':28})
        self.assertEqual(s,before)
        n=fund_all(n,'Good');self.assertFalse(any(shortages(n,'Good')['grain_kg'].values()))
        with self.assertRaises(ValueError):adjudicate_shortfall(n,'Good',{'G1-u':{'permanent':1,'temporary':0}},'No shortfall')
        n=subsist_physical(n,'Good');self.assertEqual(n.physical_supply['consumed']['Gondor'],484500)
    def test_full_year(self):
        s=year();self.assertEqual(audit(s),{'active':8,'reserve':20,'permanent':0,'temporary':0,'recruited':0,'initial':28})
        self.assertEqual(grain_audit(s)['consumed_kg'],5542000)
        f=fiscal_audit(s)
        self.assertEqual(f['Gondor']['sp_days'],5070);self.assertEqual(f['Mordor']['sp_days'],1450)
        self.assertEqual(f['Gondor']['maintenance'],890);self.assertEqual(f['Mordor']['maintenance'],351)
        print('SEASONAL_YEAR',{'service':audit(s),'grain':grain_audit(s),'fiscal':f})
if __name__=='__main__':unittest.main()
