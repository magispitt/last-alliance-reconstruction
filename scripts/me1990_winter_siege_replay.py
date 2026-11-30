"""Actual-grid two-year winter siege exercise; all strengths/orders/outcomes are draft inputs."""
import argparse,json
from copy import deepcopy
from pathlib import Path
from test_me1990_fiscal import setup
from test_me1990_service import fund_all,P
from test_me1990_annual import plan
from test_me1990_physical_supply import A,B,C,I,M,F,path
from me1990_invasion_replay import E,H,orders,no_action,stock,outcome,snapshot
from me1990_service import initialize_service,change,audit as service_audit
from me1990_physical_supply import deliver,subsist_physical,quarters_physical,audit as grain_audit,capacity
from me1990_annual import renew,release,cumulative
from me1990_banners import start_month
from me1990_battles import close_battle_phase
from me1990_sieges import shelter,invest,tick,assault,close_siege_phase
from me1990_winter import defer,revenue,recruit,recover,baggage,deploy
from me1990_calendar import Calendar
ROOT=Path(__file__).resolve().parents[1]
WINTER={'edge_capacity_kg':600000*185//30,'entry_capacity_kg':1000000*185//30,'provenance':'Equal daily throughput sensitivity, not historical winter capacity'}
def reject(s,fn,*args):
    before=deepcopy(s)
    try:fn(s,*args)
    except ValueError:pass
    else:raise AssertionError('Expected rejection')
    assert s==before
def finish_winter(s):
    s=defer(s,'No events');s=revenue(s);s=defer(s,'No diplomacy')
    s=recruit(s,{});s=recover(s,{});s=defer(s,'No construction');s=baggage(s,{},{});s=deploy(s,{})
    s=defer(s,'No espionage');return defer(s,'No spring magic')
def snap(s,label):
    return {**snapshot(s,label),'garrison_stock_kg':s.physical_supply['stores'][I],'siege_record':deepcopy(s.sieges.get(I)),'cumulative_fiscal':cumulative(s)}
def replay(winter=WINTER):
    s=initialize_service(setup(winter_capacity=winter),{'classification':'GAMEPLAY_ASSUMPTION','levy_homes':{'G1-u':A,'G2-u':I,'M1-u':M,'M2-u':M}})
    log=[snap(s,'opening')]
    for month in range(1,7):
        s=start_month(s,{'Good':6,'Evil':1})
        if month==1:s=change(s,'Good',{'G2-u':7})
        s=fund_all(s,'Good')
        if month in (4,5):s=stock(s,315000)
        s=subsist_physical(s,'Good');s=orders(s,'Good');s=no_action(s,'Good')
        if month==1:s=change(s,'Evil',{'M2-u':2})
        s=fund_all(s,'Evil');s=subsist_physical(s,'Evil')
        if month==6:
            s=orders(s,'Evil','M1',[H,E,I]);s=shelter(s,'Evil',I,True);s=close_battle_phase(s,'Evil')
            s=invest(s,'Evil',I);s=tick(s,'Evil',I,'hold');s=close_siege_phase(s,'Evil')
        else:s=orders(s,'Evil')
        s=no_action(s,'Evil');log.append(snap(s,'3429 month '+str(month)))
    assert s.sieges[I]['started']==(3429,6)
    s=defer(s,'No autumn magic');s=change(s,'Good',{'G1-u':9})
    reject(s,change,'Good',{'G2-u':1})
    reject(s,deliver,'Good','Gondor','GO04',path(s,C,I),1)
    reject(s,quarters_physical)
    s=fund_all(s,'Good');s=fund_all(s,'Evil')
    s=quarters_physical(s)
    assert s.winter_funded=={'G1','G2','M1'} and s.sieges[I]['started']==(3429,6)
    log.append(snap(s,'3429 winter funded'));s=finish_winter(s)
    assert s.calendar==Calendar(3430)
    old=deepcopy(s.sieges);reject(s,start_month,{'Good':6,'Evil':1})
    s=renew(s,plan(s));assert s.sieges==old
    reject(s,release,I)
    for source in sorted(s.fiscal['plan']['harvest']):
        if source!=I:s=release(s,source)
    log.append(snap(s,'3430 renewal'))
    for month in range(1,7):
        s=start_month(s,{'Good':6,'Evil':1})
        if month==1:
            reject(s,change,'Good',{'G2-u':1},True)
            reject(s,deliver,'Good','Gondor','GO04',path(s,C,I),1)
            s=change(s,'Good',{'G1-u':9},True)
        if month==3:s=change(s,'Good',{'G2-u':7},True)
        s=fund_all(s,'Good');s=subsist_physical(s,'Good');s=orders(s,'Good');s=no_action(s,'Good')
        s=fund_all(s,'Evil');s=subsist_physical(s,'Evil')
        if month==1:
            s=orders(s,'Evil');s=close_battle_phase(s,'Evil')
            assert s.sieges[I]['started']==(3429,6)
            s=assault(s,'Evil',I,'winter-siege-3430-1','ABSTRACT',{'M1-u':outcome(3,1),'G2-u':outcome(3)},'repulsed')
            assert s.sieges[I]['last_action']==(3430,1)
            s=close_siege_phase(s,'Evil')
        elif month==2:
            s=orders(s,'Evil');s=close_battle_phase(s,'Evil');s=tick(s,'Evil',I,'withdraw');s=close_siege_phase(s,'Evil')
        elif month==3:s=orders(s,'Evil','M1',path(s,E,M)[1:])
        else:s=orders(s,'Evil')
        s=no_action(s,'Evil');log.append(snap(s,'3430 month '+str(month)))
    s=defer(s,'No autumn magic');s=change(s,'Good',{'G1-u':9,'G2-u':7});s=change(s,'Evil',{'M1-u':2})
    for actor in ('Good','Evil'):s=fund_all(s,actor)
    s=quarters_physical(s);s=finish_winter(s)
    assert s.calendar==Calendar(3431) and not s.sieges and s.control[I]=='Gondor'
    assert service_audit(s)=={'active':7,'reserve':20,'permanent':1,'temporary':0,'recruited':0,'initial':28}
    log.append(snap(s,'3431 opening'))
    return {'classification':'GAMEPLAY_ASSUMPTION','winter_capacity':winter,'snapshots':log,'history':s.history,'battle_results':s.battle_results}

def main(out):
    out.mkdir(parents=True,exist_ok=True)
    data=replay()
    (out/'winter-siege.json').write_text(json.dumps(data,indent=2)+'\n')
    print('WINTER_SIEGE',json.dumps({'key':[x for x in data['snapshots'] if x['period'] in ('3429 month 6','3429 winter funded','3430 renewal','3430 month 1','3431 opening')]}))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',type=Path,default=ROOT/'generated/winter-siege');main(p.parse_args().out)
