# S.A. 3429 — The War in Gondor: opening alpha playtest packet (draft)

Classification: GAMEPLAY_ASSUMPTION unless individually source-linked. This is a referee-led annual scenario, not a finished published ruleset or a reconstruction of actual troop deployments. It uses the original 1990 Mighty Empires phase structure audited in 04_ME1990_RULES_AUDIT.md. The older fan-fiction campaign is excluded.

## Prepare the board and example replays
From repository root with Python 3 and Pillow:
```
python scripts/me1990_3429_alpha.py --out generated/3429-alpha
```
The generated board is `board/map/lower_anduin_map_GAMEPLAY.json` relative to the output directory. The board generator supplies map overlays, route review and resource ledgers under `board/`. Use only its 301 cells and 674 exercise links; do not infer routes from geometric contacts. All exercise control and route permissions are provisional. The 47-cell replay remains available as a separate regression. The generated capture.json and hold.json are examples of complete chronological event logs, not scripts the players must follow.

## Setup
Two strategic players, Gondor (Good) and Mordor (Evil), plus an optional neutral referee. Central/core/1000 scenario conversion. Assign the four initial banners:
| Banner | Faction | Site | SP |
|---|---|---|---:|
| G1 | Gondor | Minas Anor C119-R086 | 12 |
| G2 | Gondor | Minas Ithil C126-R084 | 10 |
| M1 | Mordor | C129-R084, western Mordor approach | 4 |
| M2 | Mordor | Barad-dur C136-R080 | 2 |

Use full IDs prefixed I2026-. Unit IDs are G1-u, G2-u, M1-u, M2-u. These abstract units are not actual historical formations, headcounts, or tabletop points. Initial ownership/occupation comes from the generated board. The existing Roman fiscal policy appropriates 1247/417 tokens and the 1% access stock assumption assigns 11,448,668 kg across reserves and depots. Keep grain and fiscal tokens separate. No inferred new manpower pool. Decide levy homes before initiative; the two existing replays choose different G2 homes, not an identical controlled comparison. Do not assign reserve troops twice.

## Player month
Six monthly turns; roll distinct D6 initiative (ties rerolled), then each player completes all seven phases in order.
| Phase | Player/referee procedure |
|---|---|
| Subsistence | Declare levy changes where permitted, deliver from named friendly stocks via authorized connected routes, prepay each active SP for the period. |
| Scouting | Declare first route edge per moving banner. Record safe/blocked referee outcome per attempted edge. |
| Movement | Use 30 ticks per month, land 2, river 4, mountain 6, fortified gateway 4. Stop on contact or restriction. |
| Battle | Resolve field contacts or explicit withdrawal; use the persistent transaction, not direct edits to strength. |
| Siege | Resolve all investments, hold/battery/assault/withdrawal decisions. Fortified occupation is not automatic. |
| Raze | Deferred in this exercise; explicitly record no action. |
| Reorganisation | Deferred in this exercise; explicitly record no action. |

The physical policy uses 850 kg/SP/day and 30-day campaigning periods, 600,000 kg shared edge and 1,000,000 kg faction-entry capacity per period. These are trial parameters, not measured transport or actual rations. Do not charge legacy baggage/forage as extra physical-mode upkeep. Grain demand follows current active SP; fiscal costs follow cumulative SP-days. If a delivery or payment is rejected, do not silently skip it; amend orders or explicitly adjudicate a genuine shortfall through the service adapter. No inferred attrition formula.

Record every movement route, scout result, delivery source/path/kg, strength change, battle ID, defender retreat, siege decision and change of occupation. For a field battle the referee records an outcome for each committed unit with survivors + permanent losses + temporary removals = committed SP; do not reset a banner from its opening budget. A successful attack at a fortified site produces a siege contact rather than immediate capture. A siege blocks external grain delivery; preposition garrison stock while the path is open. Use manual referee adjudication until WotR/SBG point/formation conversions exist. No hero death is imposed automatically.

## Winter and conclusion
After month six, perform twelve administrative steps in engine order: autumn magic (deferred), winter quarters, events (deferred), revenue, diplomacy (deferred), recruitment, recovery, construction (deferred), baggage, deployment, espionage (deferred), spring magic (deferred). In winter quarters declare eligible demobilisation and pay 185 days of upkeep for remaining active SP. Annual revenue already appropriated must not be credited again. Recovery returns only recorded temporary removals; recruitment is limited by explicit pool and treasury. The historical source does not prescribe these example levy allocations.

Score at S.A. 3430 opening using occupation, not underlying ownership:
- Mordor controls Osgiliath: Mordor breakthrough (untested alternative).
- Otherwise Mordor controls Minas Ithil: Mordor limited victory.
- Otherwise both Gondorian and Minas Ithil siege unresolved: contested (untested alternative).
- Otherwise both Gondorian: Gondor defensive victory.

These are provisional scenario objectives, not a measure of balance or a forced historical outcome. Two scripted examples have been verified; the other two objective branches have not been exercised in a complete game. No early victory, automatic historical outcome, full player-input interface, naval rules or tabletop conversion yet. If continuing into 3430, use the separate annual renewal transaction with an explicit policy; never reset casualties or stock.

## Verified reference
Exact code commit 17d9c52457942fa9eb709b3773622e7eae9ec89c; push CI 46995956186 and PR CI 46995983936. Both full annual examples reach 3430, all 28 SP and 11,448,668 kg conserve, original 47-cell examples pass, 7 fiscal + 6 physical + 4 seasonal tests pass, northern planning checker 162 cases passes. The artifact from push CI is 15666238309. The generated histories are the reference for replay, not a finished arbitrary-order scenario runner. Next: reusable player orders, record sheets and alternative strategy tests, then a tabletop/referee playtest.
