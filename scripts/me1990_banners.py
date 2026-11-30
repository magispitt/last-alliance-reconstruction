"""ME1990 monthly turn and persistent banners, draft (pp.15–25,32).
All transitions return a new state; input is unchanged on error.
Battle outcomes are applied by me1990_battles; no winter administration or historical scale.
"""
from dataclasses import dataclass,field
from copy import deepcopy
from me1990_calendar import Calendar,CAMPAIGN_PHASES

def integer(v,lo=0,hi=None):
    return type(v) is int and v>=lo and (hi is None or v<=hi)

def edge(a,b): return frozenset((a,b))

@dataclass
class Banner:
    id:str
    faction:str
    tile:str
    units:dict[str,int]
    baggage:int
    @property
    def strength(self): return sum(self.units.values())

@dataclass
class State:
    calendar:Calendar
    controllers:dict[str,str]
    control:dict[str,str]
    routes:dict[frozenset,str]
    forage:dict[str,int]
    banners:dict[str,Banner]
    passage:set[tuple[str,str]]=field(default_factory=set)
    supply:set[tuple[str,str]]=field(default_factory=set)
    order:tuple=()
    actor_index:int=0
    used_forage:dict[str,int]=field(default_factory=dict)
    scouted:set[tuple[str,str]]=field(default_factory=set)
    contacts:dict[str,str]=field(default_factory=dict)
    history:list=field(default_factory=list)
    ownership:dict[str,str]=field(default_factory=dict)
    settlements:dict[str,str]=field(default_factory=dict)
    pending_battle:dict|None=None
    battle_results:dict=field(default_factory=dict)
    permanent_losses:dict[str,int]=field(default_factory=dict)
    temporary_removals:dict[str,int]=field(default_factory=dict)
    siege_contacts:dict[str,str]=field(default_factory=dict)
    skirmished:set=field(default_factory=set)
    sieges:dict=field(default_factory=dict)
    economy:dict=field(default_factory=dict)
    treasury:dict[str,int]=field(default_factory=dict)
    manpower:dict[str,int]=field(default_factory=dict)
    stockpiles:dict[str,int]=field(default_factory=dict)
    recruited_sp:int=0
    winter_funded:set=field(default_factory=set)
    physical_supply:dict=field(default_factory=dict)
    fiscal:dict=field(default_factory=dict)
    service:dict=field(default_factory=dict)

    @property
    def actor(self): return self.order[self.actor_index] if self.order else None
    def owned(self): return {k:b for k,b in self.banners.items() if self.controllers[b.faction]==self.actor and b.strength>0}

def make_state(map_data,setup):
    if setup['classification']!='GAMEPLAY_ASSUMPTION': raise ValueError('Setup classification required')
    control={t['id']:t['initial_occupation'] for t in map_data['tiles']}
    controllers=deepcopy(setup['controllers'])
    forage=deepcopy(setup['forage'])
    if set(forage)!=set(control) or any(not integer(v) for v in forage.values()): raise ValueError('Invalid forage capacities')
    if not controllers or any(not isinstance(v,str) or not v for v in controllers.values()): raise ValueError('Invalid controllers')
    banners={}
    units=set()
    for row in setup['banners']:
        b=Banner(**deepcopy(row))
        if b.id in banners or b.faction not in controllers or b.tile not in control or not integer(b.baggage,0,6): raise ValueError('Invalid banner')
        if not b.units or any(not isinstance(k,str) or not k or k in units or not integer(v,1) for k,v in b.units.items()): raise ValueError('Invalid or duplicate unit')
        units.update(b.units);banners[b.id]=b
    routes={edge(e['a'],e['b']):e['mode'] for e in map_data['routes']}
    if any(len(e)!=2 or not e<=set(control) for e in routes): raise ValueError('Invalid route')
    return State(Calendar(map_data['year']),controllers,control,routes,forage,banners,
                 ownership={t['id']:t['owner'] for t in map_data['tiles']},
                 settlements={t['id']:t['settlement'] for t in map_data['tiles']})

def start_month(s,rolls):
    if s.calendar.season!='campaign' or s.calendar.phase!='subsistence' or s.order: raise ValueError('Not awaiting initiative')
    if s.fiscal and s.fiscal['year']!=s.calendar.year: raise ValueError('Annual renewal required before initiative')
    if set(rolls)!=set(s.controllers.values()) or any(not integer(v,1,6) for v in rolls.values()): raise ValueError('Invalid initiative rolls')
    if len(set(rolls.values()))!=len(rolls): raise ValueError('Initiative tie: reroll (draft convention)')
    n=deepcopy(s);n.order=tuple(sorted(rolls,key=rolls.get,reverse=True))
    n.history.append((n.calendar.year,n.calendar.month,'initiative',dict(rolls)))
    return n

def require(s,actor,phase):
    if s.calendar.season!='campaign' or s.actor!=actor or s.calendar.phase!=phase: raise ValueError('Wrong player or phase')

def advance(n,event):
    n.history.append((n.calendar.year,n.calendar.month,n.actor,n.calendar.phase,event))
    if n.calendar.phase!='reorganisation':
        n.calendar=n.calendar.advance()
    else:
        n.scouted.clear();n.skirmished.clear()
        if n.actor_index+1<len(n.order):
            n.actor_index+=1
            n.calendar=Calendar(n.calendar.year,'campaign',n.calendar.month)
        else:
            n.calendar=n.calendar.advance();n.order=();n.actor_index=0;n.used_forage.clear()
    return n

def invested(s,k):
    return any(k in x['besiegers'] for x in s.sieges.values())
def restricted(s,k):
    return invested(s,k) or s.banners[k].tile in s.sieges
def reconcile_sieges(s):
    # A defeated, destroyed or displaced besieger ceases investment.
    for dest,x in list(s.sieges.items()):
        x['besiegers']={k:p for k,p in x['besiegers'].items() if s.banners[k].strength>0 and s.banners[k].tile==p}
        if not x['besiegers']:
            del s.sieges[dest]
            s.history.append((s.calendar.year,s.calendar.month,'siege_lifted',dest))

def subsist(s,actor,choices,shortfalls=None):
    require(s,actor,'subsistence')
    if s.physical_supply: raise ValueError('Use physical subsistence')
    if set(choices)!=set(s.owned()): raise ValueError('Every controlled banner must subsist')
    shortfalls={} if shortfalls is None else shortfalls
    if set(shortfalls)!={k for k,v in choices.items() if v=='shortfall'}: raise ValueError('Exact shortfall outcomes required')
    n=deepcopy(s)
    for k,choice in sorted(choices.items()):
        b=n.banners[k]
        if choice=='forage':
            if restricted(n,k): raise ValueError('Siege requires carried baggage')
            if n.control[b.tile]!=b.faction and (b.faction,b.tile) not in n.supply: raise ValueError('No forage authorization')
            used=n.used_forage.get(b.tile,0)
            if used>=n.forage[b.tile]: raise ValueError('Forage exhausted')
            n.used_forage[b.tile]=used+1
        elif choice=='baggage':
            if b.baggage<1: raise ValueError('No baggage')
            b.baggage-=1
        elif choice=='shortfall':
            allowed=(not restricted(n,k) and (n.control[b.tile]==b.faction or (b.faction,b.tile) in n.supply)
                     and n.used_forage.get(b.tile,0)<n.forage[b.tile])
            if b.baggage or allowed: raise ValueError('Available subsistence must be used')
            losses=shortfalls[k]
            if set(losses)!={u for u,v in b.units.items() if v>0} or any(not integer(v,0,b.units[u]) for u,v in losses.items()): raise ValueError('Invalid shortfall outcome')
            for u,v in losses.items():
                b.units[u]-=v;n.permanent_losses[u]=n.permanent_losses.get(u,0)+v
        else: raise ValueError('Unknown subsistence choice')
    reconcile_sieges(n)
    return advance(n,{'choices':dict(choices),'shortfalls':deepcopy(shortfalls)})

def scout(s,actor,choices):
    require(s,actor,'scouting')
    if not set(choices)<=set(s.owned()): raise ValueError('Unknown or uncontrolled scout')
    if len(set(choices.values()))!=len(choices): raise ValueError('Destination already scouted this turn')
    n=deepcopy(s)
    for k,dest in choices.items():
        b=n.banners[k]
        if restricted(n,k) or dest in n.sieges: raise ValueError('Siege movement restricted')
        if edge(b.tile,dest) not in n.routes: raise ValueError('No scouted route')
        n.scouted.add((b.tile,dest))
    return advance(n,dict(choices))

def move(s,actor,orders,route_results=None):
    require(s,actor,'movement')
    if s.physical_supply: raise ValueError('Use multi-edge march for physical supply mode')
    if not set(orders)<=set(s.owned()): raise ValueError('Unknown or uncontrolled banner')
    route_results=route_results or {}
    mountain={k for k,d in orders.items() if d!=s.banners[k].tile and s.routes.get(edge(s.banners[k].tile,d))=='mountain_corridor'}
    if set(route_results)!=mountain or any(v not in ('safe','blocked') for v in route_results.values()): raise ValueError('Explicit safe/blocked mountain outcome required')
    n=deepcopy(s);events={}
    for k,dest in sorted(orders.items()):
        b=s.banners[k];mode=s.routes.get(edge(b.tile,dest))
        if dest==b.tile: events[k]='hold';continue
        if restricted(s,k) or dest in s.sieges: raise ValueError('Siege movement restricted')
        if mode is None or (b.tile,dest) not in s.scouted: raise ValueError('Move requires scouted adjacent route')
        if k in mountain and route_results[k]=='blocked': events[k]='blocked';continue
        owner=s.control[dest]
        others=[x for x in s.banners.values() if x.tile==dest and x.faction!=b.faction and x.strength>0]
        # This draft treats any differently controlled occupied tile as contested;
        # diplomacy/hostility distinctions and friendly allied stacking are deferred.
        if others or (owner!=b.faction and (b.faction,dest) not in s.passage):
            if owner=='Independent' and not others: raise ValueError('Independent entry needs passage or future attack mechanism')
            n.contacts[k]=dest;events[k]='contact_pending';continue
        # A passage treaty alone never authorizes use of a foreign fortified gateway.
        if mode=='fortified_gateway' and owner!=b.faction: raise ValueError('Foreign fortified gateway not authorized')
        n.banners[k].tile=dest;events[k]='moved'
    return advance(n,events)

def cancel_contacts(s,actor,ids):
    require(s,actor,'battle')
    if s.pending_battle: raise ValueError('Battle reserved')
    if set(ids)!=set(s.contacts) or len(ids)!=len(set(ids)): raise ValueError('All pending contacts must be explicitly withdrawn')
    n=deepcopy(s);n.contacts.clear()
    return advance(n,{'withdrawn':sorted(ids)})

def skip_unimplemented(s,actor):
    phase=s.calendar.phase
    require(s,actor,phase)
    if phase not in ('battle','siege','raze','reorganisation') or s.contacts or s.pending_battle or s.siege_contacts or (phase=='siege' and any(s.controllers[x['attacker']]==actor for x in s.sieges.values())): raise ValueError('Cannot skip action or pending contact')
    return advance(deepcopy(s),{'deferred':'mechanic not implemented; no action taken'})
