"""Seven elapsed-year siege stress case on actual grid, NOT historical Barad-dur scenario."""
import argparse,json
from pathlib import Path
from copy import deepcopy
from test_me1990_fiscal import setup
from test_me1990_service import fund_all
from test_me1990_annual import plan
from test_me1990_physical_supply import A,C,I,M,path
from me1990_invasion_replay import E,H,orders,no_action,stock,outcome
from me1990_winter_siege_replay import WINTER,reject,finish_winter,snap
from me1990_service import initialize_service,change,audit as service_audit
from me1990_physical_supply import deliver,subsist_physical,quarters_physical,audit as grain_audit
from me1990_annual import renew,release,cumulative
from me1990_banners import start_month
from me1990_battles import close_battle_phase
from me1990_sieges import shelter,invest,tick,assault,close_siege_phase
from me1990_winter import defer
from me1990_calendar import Calendar
ROOT=Path(__file__).resolve().parents[1]
def replay(extra=400000):
    s=initialize_service(setup(winter_capacity=WINTER),{'classification':'GAMEPLAY_ASSUMPTION','levy_homes':{'G1-u':A,'G2-u':I,'M1-u':M,'M2-u':M}})
    elapsed=0;log=[];startstock=None
    def checkpoint(s,label):
        log.append({**snap(s,label),'siege_days':elapsed})
    def failure(s,days,label):
        need=s.banners['G2'].strength*850*days
        have=s.physical_supply['stores'][I]
        if I not in s.sieges or have>=need:return None
        reject(s,deliver,'Good','Gondor','GO04',path(s,C,I),1)
        checkpoint(s,label)
        return {'status':'blocked_grain_shortfall','elapsed_days':elapsed,'required_kg':need,'available_kg':have,'shortfall_kg':need-have,'snapshots':log,'history':s.history,'battle_results':s.battle_results}
    for y in range(3429,3437):
        if y>3429:
            assert s.calendar==Calendar(y) and s.sieges[I]['started']==(3429,6)
            reject(s,start_month,{'Good':6,'Evil':1})
            s=renew(s,plan(s));reject(s,release,I)
            for source in sorted(s.fiscal['plan']['harvest']):
                if source!=I:s=release(s,source)
            checkpoint(s,str(y)+' renewal')
        for m in range(1,7):
            s=start_month(s,{'Good':6,'Evil':1})
            if y==3429 and m==1:s=change(s,'Good',{'G1-u':9,'G2-u':9})
            fail=failure(s,30,f'{y} month {m} shortage')
            if fail:return fail
            s=fund_all(s,'Good')
            if y==3429:s=stock(s,extra)
            if I in s.sieges:
                reject(s,deliver,'Good','Gondor','GO04',path(s,C,I),1)
                reject(s,change,'Good',{'G2-u':1},True)
            s=subsist_physical(s,'Good');s=orders(s,'Good');s=no_action(s,'Good')
            if y==3429 and m==1:s=change(s,'Evil',{'M2-u':2})
            s=fund_all(s,'Evil');s=subsist_physical(s,'Evil')
            if y==3429 and m==6:
                s=orders(s,'Evil','M1',[H,E,I]);s=shelter(s,'Evil',I,True);s=close_battle_phase(s,'Evil')
                s=invest(s,'Evil',I);s=tick(s,'Evil',I,'hold');s=close_siege_phase(s,'Evil')
                startstock=s.physical_supply['stores'][I]
            elif y>3429:
                s=orders(s,'Evil');s=close_battle_phase(s,'Evil')
                assert s.sieges[I]['started']==(3429,6)
                elapsed+=30
                if (y,m)==(3433,1):
                    s=assault(s,'Evil',I,'stress-3433-1','ABSTRACT',{'M1-u':outcome(3,1),'G2-u':outcome(1)},'repulsed')
                elif (y,m)==(3436,6):s=tick(s,'Evil',I,'withdraw')
                else:s=tick(s,'Evil',I,'hold')
                s=close_siege_phase(s,'Evil')
            else:s=orders(s,'Evil')
            s=no_action(s,'Evil')
            service_audit(s);grain_audit(s);cumulative(s)
            if (y,m)==(3429,6):checkpoint(s,'investment')
        if y==3436:break
        s=defer(s,'No autumn magic in stress exercise')
        fail=failure(s,185,f'{y} winter shortage')
        if fail:return fail
        for actor in ('Good','Evil'):s=fund_all(s,actor)
        s=quarters_physical(s);elapsed+=185
        assert s.sieges[I]['started']==(3429,6)
        checkpoint(s,str(y)+' winter')
        s=finish_winter(s)
    assert elapsed==7*365 and s.calendar==Calendar(3436,'winter',None)
    assert not s.sieges and s.control[I]=='Gondor'
    assert startstock-s.physical_supply['stores'][I]==7*365*850
    assert service_audit(s)=={'active':7,'reserve':20,'permanent':1,'temporary':0,'recruited':0,'initial':28}
    checkpoint(s,'withdrawal')
    return {'status':'completed','elapsed_days':elapsed,'initial_garrison_stock_kg':startstock,'final_garrison_stock_kg':s.physical_supply['stores'][I],'snapshots':log,'history':s.history,'battle_results':s.battle_results}
def main(out):
    out.mkdir(parents=True,exist_ok=True)
    good=replay();bad=replay(200000)
    assert good['status']=='completed' and bad['status']=='blocked_grain_shortfall' and bad['elapsed_days']<2555
    for name,result in [('funded',good),('shortfall',bad)]:
        (out/(name+'.json')).write_text(json.dumps(result,indent=2)+'\n')
        print('SIEGE_STRESS',json.dumps({'case':name,**{k:v for k,v in result.items() if k not in ('history','snapshots','battle_results')},'final':result['snapshots'][-1],'stocks':[(x['siege_days'],x['garrison_stock_kg']) for x in result['snapshots']]}))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',type=Path,default=ROOT/'generated/seven-year-siege');main(p.parse_args().out)
