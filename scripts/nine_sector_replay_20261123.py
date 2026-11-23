"""Deterministic nine-sector supply/siege alpha; GAMEPLAY_ASSUMPTION, not historical deployment.
Run: python scripts/nine_sector_replay_20261123.py
"""
from collections import deque
from dataclasses import dataclass, field

EDGES = {tuple(sorted(e)) for e in [
 ('IM01','NE03'),('NE03','NE05'),('NE05','NE13'),('NE13','MO02'),
 ('MO02','MO01'),('KD02','NE03'),('GW01','NE05'),('LO01','NE05')]}
OPTIONAL = {tuple(sorted(e)) for e in [
 ('KD02','NE03'),('GW01','NE05'),('LO01','NE05')]}
NEUTRALS = {'NE05','NE13'}

@dataclass
class State:
    control: dict = field(default_factory=lambda: {
      n: ('Independent' if n in NEUTRALS else
          'Good' if n in {'IM01','NE03','KD02','GW01','LO01'} else 'Evil')
      for e in EDGES for n in e})
    passage: set = field(default_factory=set)
    supply_rights: set = field(default_factory=set)
    position: str = 'NE03'
    siege: int = 0
    history: list = field(default_factory=list)

def neighbors(node, enabled_optional=frozenset()):
    return {b if a == node else a for a,b in EDGES
            if node in (a,b) and ((a,b) not in OPTIONAL or (a,b) in enabled_optional)}

def supplied(state, destination, enabled_optional=frozenset()):
    """Supply begins IM01. Neutral nodes need explicit supply rights, including endpoint."""
    permitted = {n for n,c in state.control.items() if c == 'Good'} | state.supply_rights
    seen, queue = {'IM01'}, deque(['IM01'])
    while queue:
        node = queue.popleft()
        for other in neighbors(node, enabled_optional):
            if other == destination and node in permitted and (
                    other in permitted or state.control[other] == 'Evil'):
                return True
            if other in permitted and other not in seen:
                seen.add(other)
                queue.append(other)
    return destination == 'IM01'

def move(state, destination, enabled_optional=frozenset()):
    if destination not in neighbors(state.position, enabled_optional):
        raise ValueError('nonadjacent movement')
    owner = state.control[destination]
    if owner == 'Evil':
        raise ValueError('enemy gateway requires siege')
    if owner == 'Independent' and destination not in state.passage:
        raise ValueError('no passage treaty')
    state.position = destination
    state.history.append(('move', destination, owner))

def besiege(state, defender_interrupts=False, enabled_optional=frozenset()):
    if state.position != 'NE13' or state.control['MO02'] != 'Evil':
        raise ValueError('siege requires NE13 staging and Evil-controlled MO02')
    if defender_interrupts or not supplied(state, 'NE13', enabled_optional):
        state.siege = 0
        state.history.append(('siege_interrupted', 0))
        return False
    state.siege += 1
    state.history.append(('siege_progress', state.siege))
    if state.siege >= 2:
        state.control['MO02'] = 'Good'
        state.history.append(('gateway_captured','MO02'))
        return True
    return False

def scenario_success():
    s = State()
    s.passage.update(NEUTRALS)
    s.supply_rights.update(NEUTRALS)
    move(s,'NE05'); move(s,'NE13')
    assert s.control['NE05'] == s.control['NE13'] == 'Independent'
    assert supplied(s,'NE13')
    assert not besiege(s)
    assert besiege(s) and s.control['MO02'] == 'Good'
    return s

def scenario_interruption():
    s = State()
    s.passage.update(NEUTRALS)
    move(s,'NE05'); move(s,'NE13')
    assert not supplied(s,'NE13')
    assert not besiege(s) and s.siege == 0
    s.supply_rights.update(NEUTRALS)
    assert not besiege(s) and s.siege == 1
    assert not besiege(s,defender_interrupts=True) and s.siege == 0
    assert not besiege(s) and s.siege == 1
    assert besiege(s) and s.siege == 2
    return s

def test_negative_cases():
    s = State()
    for target in ('NE05','MO02'):
        try: move(s,target)
        except ValueError: pass
        else: raise AssertionError('illegal movement accepted')
    s.passage.add('NE05')
    move(s,'NE05')
    assert not supplied(s,'NE13')
    s.supply_rights.add('NE13')
    assert not supplied(s,'NE13'), 'disconnected treaty accepted'
    s.supply_rights.add('NE05')
    assert supplied(s,'NE13')
    assert len(EDGES) == 8 and len({n for e in EDGES for n in e}) == 9
    assert OPTIONAL <= EDGES

if __name__ == '__main__':
    test_negative_cases()
    a = scenario_success()
    b = scenario_interruption()
    print('PASS: topology, movement, supply treaty continuity, peaceful neutrality')
    print('PASS: supplied siege', a.history)
    print('PASS: interrupted siege', b.history)
