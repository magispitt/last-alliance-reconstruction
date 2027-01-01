"""Prisoners taken outside battle, sieges and yearly army positions in a war's first years, from its save: python3 balance_prisoners.py save.json out.json"""
import json, sys
events = json.load(open(sys.argv[1]))["events"]
out, parent, at, where, moved = [], {}, {}, {}, {}
turn = 0
for e in events:
    if e["turn"] > 180:
        break
    if e["turn"] != turn:
        turn = e["turn"]
        if turn % 6 == 0:
            where[turn] = dict(at)
    k = e["kind"]
    if k == "split":
        parent[e["newGroup"]] = e["group"]
        if e["group"] in at:
            at[e["newGroup"]] = at[e["group"]]
    elif k == "march" and e.get("traversed"):
        at[e["group"]] = e["traversed"][-1]
        moved.setdefault(e["turn"], {})[e["group"]] = e["traversed"][-1]
    elif k in ("retreat", "scatter") and e.get("to"):
        at[e["group"]] = e["to"]
    if k in ("overrun", "surrender-site", "capitulate", "siege", "lift", "lift-siege", "storm", "capture-site", "scatter", "join-ally"):
        out.append({"turn": e["turn"], "kind": k, "groups": e.get("groups") or [e.get("group")], "to": e.get("to"), "site": e.get("site"), "siege": e.get("siege"), "men": sum(m.get("quantity", 0) for m in e.get("moves", [])), "why": (e.get("evidence") or e.get("reason") or "")[:160]})
json.dump({"events": out, "parent": parent, "at": where, "moved": moved}, open(sys.argv[2], "w"), ensure_ascii=False)
