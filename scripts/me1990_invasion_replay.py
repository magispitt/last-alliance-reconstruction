"""Two reproducible full-year 3429 exercises; all outcomes are referee inputs.
Uses existing conditional economy, not a historical casualty or campaign reconstruction.
"""
import argparse,json
from pathlib import Path
from copy import deepcopy
from test_me1990_fiscal import setup
from test_me1990_service import fund_all,P
from test_me1990_physical_supply import A,B,C,I,M,F,path,st
from me1990_service import initialize_service,change,audit as manpower_audit
from me1990_physical_supply import deliver,subsist_physical,quarters_physical,audit as grain_audit
from me1990_fiscal import audit as fiscal_audit
from me1990_banners import start_month,scout,skip_unimplemented
from me1990_march import march
from me1990_battles import begin,resolve,empty_contact,close_battle_phase
from me1990_sieges import shelter,invest,tick,assault,close_siege_phase
from me1990_winter import defer,revenue,recruit,recover,baggage,deploy
from me1990_calendar import Calendar
ROOT=Path(__file__).resolve().parents[1]
E='I2026-C127-R084';H='I2026-C128-R083'
def outcome(s,p=0,t=0):return {'survivors':s,'permanent':p,'temporary':t}
def snapshot(s,label):
    return {'period':label,'control_Ithil':s.control[I],'control_Osgiliath':s.control[C],
            'ownership_Ithil':s.ownership[I],'siege':I in s.sieges,'strength':{k:b.strength for k,b in s.banners.items()},
            'positions':{k:b.tile for k,b in s.banners.items()},'manpower':manpower_audit(s),'grain':grain_audit(s),'fiscal':fiscal_audit(s)}
def orders(s,actor,k=None,route=None):
    s=scout(s,actor,{k:route[0]} if route else {})
    return march(s,actor,{k:[st(t) for t in route]} if route else {},P)
def no_action(s,actor):
    while s.actor==actor:s=skip_unimplemented(s,actor)
    return s
def stock(s,kg):
    # Explicit source draw; use multiple sectors only if needed.
    for src,v in sorted(s.physical_supply['reserves'].items()):
        if kg and v['owner']=='Gondor' and v['kg']:
            draw=min(kg,v['kg']);s=deliver(s,'Good','Gondor',src,path(s,C,I),draw);kg-=draw
    assert kg==0
    return s
def replay(branch, initial=None, fund=fund_all):
    assert branch in ('capture','hold')
    s=initialize_service(setup() if initial is None else initial,{'classification':'GAMEPLAY_ASSUMPTION','levy_homes':{'G1-u':A,'G2-u':C if branch=='capture' else I,'M1-u':M,'M2-u':M}})
    results=[snapshot(s,'opening')]
    for month in range(1,7):
        s=start_month(s,{'Good':6,'Evil':1})
        s=fund(s,'Good')
        if branch=='hold' and month in (1,2):
            s=stock(s,300000 if month==1 else 592500)
        if branch=='hold' and month==3:
            before=deepcopy(s)
            try:deliver(s,'Good','Gondor','GO04',path(s,C,I),1)
            except ValueError:pass
            else:raise AssertionError('Blockade bypass')
            assert s==before
        s=subsist_physical(s,'Good')
        if branch=='capture' and month==2:
            s=orders(s,'Good','G2',path(s,I,C)[1:])
            assert s.banners['G2'].tile==C
        else:s=orders(s,'Good')
        s=no_action(s,'Good')
        s=fund(s,'Evil');s=subsist_physical(s,'Evil')
        if month==1:
            s=orders(s,'Evil','M1',[H,E,I])
            s=begin(s,'Evil','field-3429-1',I,'ABSTRACT')
            s=resolve(s,'Evil','field-3429-1',{'M1-u':outcome(3,1),'G2-u':outcome(9,0,1)},'defender')
            s=close_battle_phase(s,'Evil')
        elif month==2:
            s=orders(s,'Evil','M1',[I])
            if branch=='hold':s=shelter(s,'Evil',I,True)
            else:s=empty_contact(s,'Evil',I)
            s=close_battle_phase(s,'Evil');s=invest(s,'Evil',I);s=tick(s,'Evil',I,'hold')
            assert s.control[I]=='Gondor'
            s=close_siege_phase(s,'Evil')
        elif month==3:
            s=orders(s,'Evil');s=close_battle_phase(s,'Evil')
            assert s.sieges[I]['started']==(3429,2)
            s=tick(s,'Evil',I,'battery',roll=5);s=close_siege_phase(s,'Evil')
        elif month==4:
            s=orders(s,'Evil');s=close_battle_phase(s,'Evil')
            outcomes={'M1-u':outcome(3)}
            if branch=='hold':outcomes['G2-u']=outcome(8,1)
            s=assault(s,'Evil',I,'siege-3429-4','ABSTRACT',outcomes,'stormed' if branch=='capture' else 'repulsed')
            assert s.battle_results['siege-3429-4']['battery_bonus']==2
            s=close_siege_phase(s,'Evil')
        elif month==5 and branch=='hold':
            s=orders(s,'Evil');s=close_battle_phase(s,'Evil')
            s=tick(s,'Evil',I,'withdraw');s=close_siege_phase(s,'Evil')
        elif month==6 and branch=='hold':
            s=orders(s,'Evil','M1',path(s,E,M)[1:])
            assert s.banners['M1'].tile==M
        else:s=orders(s,'Evil')
        s=no_action(s,'Evil')
        results.append(snapshot(s,'month '+str(month)))
    assert s.calendar.season=='winter' and not s.sieges
    s=defer(s,'No autumn magic in exercise')
    s=change(s,'Good',{'G1-u':9,'G2-u':6 if branch=='capture' else 5})
    s=change(s,'Evil',{'M2-u':2} if branch=='capture' else {'M1-u':2,'M2-u':1})
    for actor in ('Good','Evil'):s=fund(s,actor)
    s=quarters_physical(s);results.append(snapshot(s,'winter quarters'))
    s=defer(s,'No random events in exercise');s=revenue(s);s=defer(s,'No diplomacy in exercise')
    s=recruit(s,{});s=recover(s,{'G2':{'G2-u':1}})
    s=defer(s,'No construction in exercise');s=baggage(s,{},{});s=deploy(s,{})
    s=defer(s,'No espionage in exercise');s=defer(s,'No spring magic in exercise')
    assert s.calendar==Calendar(3430) and s.control[C]=='Gondor'
    assert s.control[I]==('Mordor' if branch=='capture' else 'Gondor') and s.ownership[I]=='Gondor'
    assert len(s.battle_results)==2 and sum(s.temporary_removals.values())==0
    assert sum(s.permanent_losses.values())==(1 if branch=='capture' else 2)
    results.append(snapshot(s,'3430 opening'))
    return {'classification':'GAMEPLAY_ASSUMPTION','branch':branch,'snapshots':results,'battle_results':s.battle_results,'history':s.history}
def main(out):
    out.mkdir(parents=True,exist_ok=True)
    for branch in ('capture','hold'):
        result=replay(branch)
        (out/(branch+'.json')).write_text(json.dumps(result,indent=2)+'\n')
        print('INVASION_RESULT',json.dumps({'branch':branch,'final':result['snapshots'][-1],'timeline':[{k:v[k] for k in ('period','control_Ithil','siege','strength')} for v in result['snapshots']]}))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',type=Path,default=ROOT/'generated/3429-invasion');main(p.parse_args().out)
