#!/usr/bin/env python3
"""Validate a scenario province graph. Edges are GAMEPLAY_ASSUMPTION unless independently sourced."""
def validate_graph(raw):
    if not isinstance(raw, dict) or not raw:
        raise ValueError('Nonempty graph object required')
    if any(not isinstance(k,str) or not k.strip() for k in raw):
        raise ValueError('Province IDs must be nonempty strings')
    graph={}
    for node, neighbours in raw.items():
        if not isinstance(neighbours,list) or any(not isinstance(n,str) for n in neighbours):
            raise ValueError('Neighbour lists must contain strings')
        if len(neighbours)!=len(set(neighbours)):
            raise ValueError('Duplicate route')
        if node in neighbours:
            raise ValueError('Self-loop')
        graph[node]=set(neighbours)
    for node,neighbours in graph.items():
        for other in neighbours:
            if other not in graph or node not in graph[other]:
                raise ValueError('Unknown or non-reciprocal adjacency')
    return graph

def validate_provenance(graph, route_records):
    """For real-geography scenarios require explicit classification per undirected edge."""
    allowed={'SOURCE_OBSERVATION','HISTORICAL_TRANSFER','CONDITIONAL_CASE','GAMEPLAY_ASSUMPTION','UNKNOWN'}
    seen=set()
    for route in route_records:
        if not isinstance(route,dict):
            raise ValueError('Route must be an object')
        a,b=route.get('from'),route.get('to')
        if not isinstance(a,str) or not isinstance(b,str) or a not in graph or b not in graph[a]:
            raise ValueError('Route not in graph')
        edge=frozenset((a,b))
        if edge in seen: raise ValueError('Duplicate route provenance')
        seen.add(edge)
        if route.get('classification') not in allowed:
            raise ValueError('Unclassified route')
        if route['classification']=='SOURCE_OBSERVATION' and not route.get('source'):
            raise ValueError('Sourced route requires source')
    expected={frozenset((a,b)) for a,ns in graph.items() for b in ns}
    if seen!=expected: raise ValueError('Every route needs provenance')
    return True
