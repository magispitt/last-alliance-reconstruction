"""What a finished balance war's save says of talks between peoples and of where armies stood each March: python3 balance_extract.py save.json out.json.gz"""
import gzip, json, sys
events = json.load(open(sys.argv[1]))["events"]
talks, years, at, parent, turn = [], {}, {}, {}, 0
for e in events:
    k = e["kind"]
    if e["turn"] != turn:
        turn = e["turn"]
        if turn % 12 == 0:
            years[turn] = dict(at)
    if k == "diplomacy" and e.get("action") == "negotiate":
        r = e.get("result") or {}
        talks.append([e["turn"], e["a"], e["b"], e.get("request"), e.get("opponent"), r.get("outcome"), r.get("agreement"), r.get("total"), e.get("circumstances")])
    elif k == "march" and e.get("traversed"):
        at[e["group"]] = e["traversed"][-1]
    elif k in ("retreat", "scatter") and e.get("to"):
        at[e["group"]] = e["to"]
    elif k == "split":
        parent[e["newGroup"]] = e["group"]
        if e["group"] in at:
            at[e["newGroup"]] = at[e["group"]]
    elif k in ("merge", "capitulate"):
        at.pop(e["group"], None)
years["end"] = dict(at)
with gzip.open(sys.argv[2], "wt") as f:
    json.dump({"talks": talks, "at": years, "parent": parent}, f, ensure_ascii=False)
