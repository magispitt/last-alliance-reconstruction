"""Whole-campaign referee actions, explicitly provisional; no automatic historical events."""
import campaign_tools as tools
import copy
from approved_upkeep import CREW_PER_ENGINE
core=tools.core
check=core.check

def configure_upkeep(s,k,rates,engine_food=0,confirm_zero=False,reason=''):
    check(s['phase']=='orders' and k in s['armies'] and bool(reason.strip()),'Referee reason required')
    a=s['armies'][k]; check(a['status']=='inactive','Configure inactive column before mobilisation')
    unknown={p for p,n in a['units'].items() if n and s['rates'].get(p) is None}
    check(set(rates)==unknown and all(core.integer(v) for v in rates.values()),'Resolve exactly the unknown profile rates')
    check(core.integer(engine_food) and (engine_food==0 if not a.get('engines') else True),'Specify additional crew ration-days per day; no new models')
    check(confirm_zero or not any((rates.get(p,s['rates'].get(p))==0) for p,n in a['units'].items() if n),'Confirm zero transported food for applicable profiles')
    s['rates'].update(rates); a['engine_food']=engine_food; a['setup_issues']=[]
    s.setdefault('referee_log',[]).append(dict(action='configure_upkeep',army=k,rates=rates,engine_food=engine_food,reason=reason))

def market(s,depot,monthly,reason):
    check(s['phase']=='orders' and depot in s['depots'] and core.integer(monthly) and bool(reason.strip()),'Invalid market adjudication')
    d=s['depots'][depot];check(d['owner']==s['hexes'][d['hex']]['controller'],'Market must be controlled')
    # Adjust only purchase ceiling, never create food or cash.
    used=max(0,d['market']-d.get('market_left',d['market'])); d['market']=monthly;d['market_left']=max(0,monthly-used)
    s.setdefault('referee_log',[]).append(dict(action='market',depot=depot,monthly=monthly,reason=reason))

def route(s,a,b,mp,days,winter,reason):
    check(s['phase']=='orders' and bool(reason.strip()),'Referee reason required')
    key=core.edge(a,b);review=s.get('review_links',{}).get(key)
    check(review is not None,'Only registered review contacts are eligible')
    check(core.integer(mp) and mp>=2 and core.integer(days) and days>=1 and winter in (0,.25,.5,.75,1),'Invalid route parameters')
    for h in (a,b):
        if h not in s['hexes']:
            t=review['terrain'][h]; check(t not in (None,'water'),'Non-land endpoint');s['hexes'][h]=dict(owner=None,controller=None,terrain=t,basis='explicit referee route endpoint; unassigned')
    s['edges'][key]=dict(mp=mp,days=days,summer=1,winter=winter,fee=.09501567,classification='explicit referee route',reason=reason)
    s.setdefault('referee_log',[]).append(dict(action='route',edge=key,reason=reason))

def release_reserve(s,k,sponsor,hex_id,engine_food=None,confirm_zero=False,reason=''):
    check(s['phase']=='orders' and k in s.get('reserve_rosters',{}) and k not in s['armies'] and bool(reason.strip()),'Invalid reserve release')
    check(sponsor in s['factions'] and hex_id in s['hexes'] and s['hexes'][hex_id]['controller']==sponsor,'Sponsor must control arrival site')
    r=s['reserve_rosters'][k]; f=r['faction'];check(all(core.integer(v) for v in r['food_rates'].values()),'Unknown reserve food rate')
    check(confirm_zero or all(v>0 for v in r['food_rates'].values()),'Confirm local subsistence for zero-food profiles')
    approved=CREW_PER_ENGINE*r['engines']
    if engine_food is None:engine_food=approved
    check(engine_food==approved,'Approved crew requirement: three SP/day per siege engine')
    # No grant of a new budget; sponsor may transfer existing treasury SP.
    if f not in s['factions']:s['factions'][f]=dict(cash=0,income=0,transit=[],supply=[],enemies=[])
    if f!=sponsor:
        check(not core.hostile(s,sponsor,f),'Hostile sponsor')
        for a,b in ((sponsor,f),(f,sponsor)):
            for field in ('transit','supply'):
                s['factions'][a][field]=sorted(set(s['factions'][a].get(field,[]))|{b})
    units={f+'/'+p:n for p,n in r['units'].items()};s['rates'].update({f+'/'+p:v for p,v in r['food_rates'].items()})
    s['armies'][k]=dict(faction=f,hex=hex_id,home=hex_id,move=r['move'],units=units,status='active',baggage=0,lost={},captured={},efficiency=100,zero=0,engines=r['engines'],engine_profiles=copy.deepcopy(r['engine_profiles']),heroes=[f+'/'+p for p in r['heroes']],hosts=r['hosts'],setup_issues=[],engine_food=engine_food,required=0,consumed=0,credit=0,path=[],purpose='hold')
    del s['reserve_rosters'][k];s['excluded_columns'].remove(k);s['unplaced_models']-=r['models'];s.setdefault('referee_log',[]).append(dict(action='reserve_release',army=k,sponsor=sponsor,hex=hex_id,reason=reason))

def verdict(s,result,reason):
    check(s['phase']=='orders' and result in ('Good victory','Evil victory','Negotiated peace','Stalemate') and bool(reason.strip()),'Explicit referee verdict required')
    s['campaign_verdict']=dict(result=result,reason=reason,year=s['year'],month=s['month'])

ACTIONS={'configure_upkeep':configure_upkeep,'set_market':market,'referee_route':route,'release_reserve':release_reserve,'campaign_verdict':verdict}
