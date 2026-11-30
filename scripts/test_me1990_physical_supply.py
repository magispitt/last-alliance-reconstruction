import unittest,copy,json
from me1990_physical_supply import *
from me1990_branching_resources import build,SETUP
from me1990_banners import make_state,start_month,scout,subsist,skip_unimplemented
from me1990_march import march
P={'classification':'GAMEPLAY_ASSUMPTION','budget_ticks':30,'ration_interval_ticks':10,'edge_ticks':{'land':2,'river_crossing':4,'mountain_corridor':6,'fortified_gateway':4}}
def st(to):return {'to':to,'scout':'clear','ration':None}
from me1990_calendar import Calendar
from me1990_winter import initialize,quarters

A='I2026-C119-R086';B='I2026-C120-R085';C='I2026-C121-R085';I='I2026-C126-R084';M='I2026-C136-R080';F='I2026-C129-R084'
def fixture(winter_capacity=None):
    c,m,rows,tiles,_=build();d=json.loads(SETUP.read_text())
    d['forage'].update({t['id']:0 for t in m['tiles'] if t['id'] not in d['forage']})
    s=make_state(m,d)
    reserves={x['sector_id']:{'owner':x['source_owner'],'kg':x['grain_access_1pct_kg_GAMEPLAY_off_map']} for x in rows if x['preset']=='Central' and x['source_owner'] in s.controllers}
    stores={x['hex_id']:x['grain_access_1pct_kg_GAMEPLAY'] if x['initial_owner'] in s.controllers else 0 for x in tiles if x['preset']=='Central'}
    policy={'classification':'GAMEPLAY_ASSUMPTION','kg_per_sp_day':850,'month_days':30,'winter_days':185,'edge_capacity_kg':600000,'entry_capacity_kg':1000000,'entries':{'Gondor':C,'Mordor':M}}
    if winter_capacity is not None:policy['winter_capacity']=winter_capacity
    return initialize_supply(s,reserves,stores,policy)
def path(s,a,b):
    queue=[[a]];seen=set()
    while queue:
        p=queue.pop(0);x=p[-1]
        if x==b:return p
        if x in seen:continue
        seen.add(x)
        for e in s.routes:
            if x in e:
                y=next(iter(e-{x}))
                if y not in seen and s.control[y]==s.control[a]:queue.append(p+[y])
    raise ValueError('no path')
def start():return start_month(fixture(),{'Good':6,'Evil':1})
def fund(s,actor,f,sector,entry,targets):
    for t,need in targets:
        kg=max(0,need-s.physical_supply['stores'][t])
        if kg:s=deliver(s,actor,f,sector,path(s,entry,t),kg)
    return s
class PhysicalTests(unittest.TestCase):
    def test_real_month_conservation(self):
        s=start();s=fund(s,'Good','Gondor','GO04',C,[(A,306000),(I,255000)])
        s=subsist_physical(s,'Good');self.assertEqual(s.physical_supply['consumed']['Gondor'],561000)
        bag=s.banners['G1'].baggage
        s=scout(s,'Good',{'G1':B});s=march(s,'Good',{'G1':[st(B),st(C)]},P)
        self.assertEqual(s.banners['G1'].tile,C);self.assertEqual(s.banners['G1'].baggage,bag)
        while s.actor=='Good':s=skip_unimplemented(s,'Good')
        s=fund(s,'Evil','Mordor','MO05',M,[(F,102000),(M,51000)])
        s=subsist_physical(s,'Evil');s=scout(s,'Evil',{});s=march(s,'Evil',{},P)
        while s.actor=='Evil':s=skip_unimplemented(s,'Evil')
        self.assertEqual(s.calendar.month,2);self.assertEqual(audit(s)['consumed_kg'],714000)
        print('PHYSICAL_MONTH',audit(s))
        # Second month demand follows current strength, not number of banners.
        s.banners['G1'].units['G1-u']=10
        s=start_month(s,{'Good':6,'Evil':1})
        s=fund(s,'Good','Gondor','GO04',C,[(C,255000),(I,255000)])
        s=subsist_physical(s,'Good');self.assertEqual(s.physical_supply['consumed']['Gondor'],1071000)
    def test_atomic_shortfall_and_no_legacy_bypass(self):
        s=start();before=copy.deepcopy(s)
        with self.assertRaises(ValueError):subsist_physical(s,'Good')
        with self.assertRaises(ValueError):subsist(s,'Good',{'G1':'forage','G2':'forage'})
        self.assertEqual(s,before)
    def test_blockade_and_capacity(self):
        s=start();s.control[B]='Mordor';before=copy.deepcopy(s)
        with self.assertRaises(ValueError):deliver(s,'Good','Gondor','GO04',[C,B,A],1000)
        self.assertEqual(s,before);s.control[B]='Gondor'
        s=deliver(s,'Good','Gondor','GO04',[C,B,A],500000);before=copy.deepcopy(s)
        with self.assertRaises(ValueError):deliver(s,'Good','Gondor','GO04',[C,B,A],100001)
        with self.assertRaises(ValueError):deliver(s,'Good','Gondor','MO05',[C],1)
        self.assertEqual(s,before)
    def test_siege_stores_only(self):
        s=start();s.sieges[I]={'besiegers':{'M1':F}}
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError):deliver(s,'Good','Gondor','GO04',path(s,C,I),1)
        self.assertEqual(s,before)
    def test_winter_physical_quarters(self):
        s=fixture()
        # Smaller artificial banners solely to exercise winter transport within test limits.
        for b in s.banners.values():
            for u in b.units:b.units[u]=1
        cfg={'classification':'GAMEPLAY_ASSUMPTION','treasury':dict.fromkeys(s.controllers,0),'manpower':dict.fromkeys(s.controllers,0),'stockpiles':dict.fromkeys(s.control,0),'revenue':dict.fromkeys(s.control,0),'seats':{'Gondor':C,'Mordor':M},'winter_rations':3,'siege_extra':1,'recruit_cost':1,'stockpile_cost':1}
        s=initialize(s,cfg)
        s.calendar=Calendar(3429,'winter',None,1)
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError):quarters_physical(s)
        with self.assertRaises(ValueError):quarters(s,{})
        self.assertEqual(s,before)
        need=157250
        s=fund(s,'Good','Gondor','GO04',C,[(A,need),(I,need)])
        s=fund(s,'Evil','Mordor','MO05',M,[(F,need),(M,need)])
        n=quarters_physical(s)
        self.assertEqual(n.calendar.phase,'events')
        self.assertEqual(n.winter_funded,set(n.banners))
        self.assertEqual(audit(n)['consumed_kg'],629000)
        self.assertEqual(sum(n.stockpiles.values()),0)
    def test_no_automatic_replenishment(self):
        s=start();s=deliver(s,'Good','Gondor','GO04',[C],1000)
        a=s.physical_supply['reserves']['GO04']['kg']
        s.calendar=Calendar(3430);s.order=()
        s=start_month(s,{'Good':6,'Evil':1})
        self.assertEqual(s.physical_supply['reserves']['GO04']['kg'],a);audit(s)
if __name__=='__main__':unittest.main()
