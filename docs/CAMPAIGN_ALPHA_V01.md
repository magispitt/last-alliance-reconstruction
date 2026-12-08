# Campaign alpha v0.1 — 2026-12-08
Implementation commit 432c3b562878b3e6a3f529e3e87109ab298b7730, script scripts/campaign_alpha.py; verified Git blob ad4583317aba9dd1942abf9680bbb960e71106e2 matches locally tested bytes. Python 3.10+ standard library, JSON state/orders, no GUI or dedicated server. Setting-independent referee-controlled prototype; not complete EVS engine.

## Owner decisions superseding earlier proposals
No emergency defence/mobilisation or extra free police/guard roster; existing army must allocate active garrisons. No separate workforce constraint: SP buys labour/materials; construction still requires suitable site, control/permission, cost and elapsed time. External tabletop battle resolution; Python engine tracks strategic movement and supply. Keep setting data separate; browser interface later. No public publication/licensing decision.

## Run
From this research branch checkout:
```sh
python scripts/campaign_alpha.py selftest
python scripts/campaign_alpha.py geometry --out geometry.json
python scripts/campaign_alpha.py catalog --out roster_catalog.json
python scripts/campaign_alpha.py demo --out demo.json
python scripts/campaign_alpha.py step --state demo.json --out next.json
```
Optional --orders orders.json is a JSON array of action/args objects. Example [{"action":"dispatch","args":{"f":"A","src":"A0","dst":"A1","q":20000,"path":["a","b","c"]}},{"action":"order","args":{"k":"A1","path":["a","b","c","d","e"]}}]. Contact pauses at e, attacker at d; resume by action resolve with battle_id and outcomes mapping every participant/profile to killed/captured/fled counts. Exact positions and survivors remain in saved state; no battle simulation.

## Verified local results
Selftest passed on identical script: movement, winter, timed shipment, shared depot capacity, depot completion, food conservation, external battle validation, regrouping, retreat order and starvation. CLI replay: 1000 infantry attacker, 10 killed/20 fled, 970 available at end of turn, 20 regroup next turn; total provisions consumed 89,280 SP in synthetic three-army example. Geometry command using exact registration parameters reconstructed 22,347 cells and 66,426 geometric contacts; legal edges deliberately empty. Source-ledger extract has 35 EVS and 27 LA factions, 87 EVS candidate army groups, per-faction group counts reconcile exactly. Detailed catalog importer reads existing ledgers (not locally executed against full checkout, no container network). No CI runs observed for code commit; no main merge.

## Current implementation and limitations
Monthly annual-tax calendar, per-profile ration demand, explicit bounded procurement, subsidies, 100k depot storage/outbound and 15k/one-turn construction at locally controlled site, 15-day baggage, explicit shipments with transit and holds, local supply allocation up to four hexes, fractional MP and winter edge conditions, monthly starvation (deterministic fractional loss carry, next-turn movement penalty), mobilisation at home, external battle snapshot/results, JSON saves. Prototype assumes symmetric edge fees and travel times (directional river freight pending), immediate local issue during day, stable priority order, no auto-remote routing or forecasting. Contact conservatively pauses entire turn and stops participant movement for rest of month; regroup at next month trial. No DaW awareness/stance matrix, LB casualty adapter, wounds, hero/engine casualty or unknown crew accounting, occupation/siege/victory, automatic retreat, inactive army displacement, fortress building or ship interception. No assertion of legal complete scenario. Unknown profile rates reject active demand rather than treated as zero. Explicit edge and scenario data still needed; no unverified geometric adjacency promoted to passable route.

## Next
Choose/register actual EVS lattice (Idraluna I2026 IDs vs independent q:r staging lattice), northern legal ownership/terrain/edges, exact column profile allocations and opening depots/stocks/markets/active forces. Build route optimisation, forecast, direction-specific freight, reconnaissance/encounter adapters, then test Gundabad. Preserve prior historical ledgers and older prototypes. M0/M1/M2/M3/M4/M5/M6 maturity estimates 100/85/85/72/78/52/0 unchanged pending integrated gate tests.
