#!/usr/bin/env python3
"""Executable checks for the DRAFT alpha tutorial, not historical validation."""
from collections import deque

def connected(graph, controlled, depot, node):
    if node not in controlled or depot not in controlled:
        return False
    seen = {depot}
    q = deque([depot])
    while q:
        v = q.popleft()
        for w in graph[v]:
            if w in controlled and w not in seen:
                seen.add(w)
                q.append(w)
    return node in seen

def battle(a_sp, d_sp, a_roll, d_roll):
    assert a_sp > 0 and d_sp > 0
    assert 1 <= a_roll <= 6 and 1 <= d_roll <= 6
    a, d = a_sp + a_roll, d_sp + d_roll
    if a == d:
        return ("tie", a_sp, d_sp)
    if a > d:
        return ("attacker", a_sp, max(0, d_sp-1))
    return ("defender", max(0, a_sp-1), d_sp)

def main():
    graph = {"A":{"B"}, "B":{"A","C"}, "C":{"B","D"}, "D":{"C"}}
    assert all(a in graph[b] for b, ns in graph.items() for a in ns)
    good, evil = {"A","B"}, {"C","D"}
    assert all(connected(graph,good,"A",x) for x in good)
    assert all(connected(graph,evil,"D",x) for x in evil)
    assert battle(3,2,4,3) == ("attacker",3,1)
    assert battle(3,2,1,2) == ("tie",3,2)
    assert battle(2,3,1,6) == ("defender",1,3)
    good.add("C"); evil.remove("C")
    assert connected(graph,good,"A","C")
    assert not connected(graph,evil,"D","C")
    assert not connected(graph,good,"A","D")
    print("PASS: alpha tutorial supply, control, and battle checks")

if __name__ == "__main__":
    main()
